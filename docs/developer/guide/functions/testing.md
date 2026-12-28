# Testing Functions

> How to run a publisher, stream publisher, transformer or subscriber on your own machine, with no server, on polars or pandas dataframes.

Source: https://docs.tabsdata.com/developer/guide/functions/testing

The `tabsdatak.test` module runs a Tabsdata function on your own machine, with no server. The call gives the function dataframes in place of its input tables or source data. It returns the tables the function produced, as polars dataframes.

The function goes through the same runner a worker of the server uses. Its inputs are bound, its results checked, its data quality applied and its state kept as they are on the server. The source or destination of the function is not run. A publisher takes its source data from the call. A subscriber's result holds the tables its destination would be given.

## Example

test\_orders.py

```python
import polars as pl
from tabsdatak.api import TableFrameSpec, transformer
from tabsdatak.tableframe.functions import col
from tabsdatak.test import td_tfr_run


@transformer(input_tables=["orders"], output_tables=["big_orders"])
def big_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders.filter(col("amount") > 100)


def test_big_orders():
    orders = pl.DataFrame({"order_id": [1, 2, 3], "amount": [50, 150, 300]})
    run = td_tfr_run(None, big_orders, orders)
    assert run.outputs["big_orders"]["order_id"].to_list() == [2, 3]
```

`td_tfr_run` runs the `big_orders` transformer on one dataframe, which stands in for the `orders` table. Any Python test runner can run the test, such as `pytest test_orders.py`. The function does not have to be registered.

## Run functions

Each kind of function has a run function of its own:

| Function kind | Call |
| --- | --- |
| Publisher | `td_pub_run(conn, ctx, fn, *source_data)` |
| Stream publisher | `td_spub_run(conn, ctx, fn, *batches)` |
| Transformer | `td_tfr_run(ctx, fn, *inputs)` |
| Subscriber | `td_sub_run(conn, ctx, fn, *inputs)` |

-   `conn` is always `None`. Running the source or destination of a function is not supported.
-   `ctx` is a `RunCtx` with the function's state and secrets, or `None` for an empty one. See [State and secrets](#state-and-secrets).
-   `fn` is the decorated function. A function of another kind is refused.

### Inputs

`td_tfr_run` and `td_sub_run` take one input per entry in the decorator's `input_tables`, in the same order. `td_pub_run` takes one input per parameter of the function, in place of what the source would read.

Each input is a polars `DataFrame`, a polars `LazyFrame` or a pandas `DataFrame`. `None` stands for a table with no such version.

An input table that reads several versions, such as `orders@HEAD~1..HEAD`, takes a list of dataframes, one per version. Its parameter is a `TableFramesSpec`. A reference that names a fixed set of versions, such as `orders@HEAD,HEAD~1`, takes exactly that many. `takes_lists(fn)` returns, for each parameter that takes tables, whether it takes a list.

```python
import polars as pl
from tabsdatak.api import TableFrameSpec, TableFramesSpec, transformer
from tabsdatak.tableframe.functions import concat
from tabsdatak.test import td_tfr_run


@transformer(input_tables=["orders@HEAD~1..HEAD"], output_tables=["recent_orders"])
def recent_orders(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)


previous = pl.DataFrame({"order_id": [1, 2]})
latest = pl.DataFrame({"order_id": [3]})
run = td_tfr_run(None, recent_orders, [previous, latest])
assert run.outputs["recent_orders"].height == 3
```

`td_spub_run` runs a stream publisher once per batch. Each batch is a list with one list of dataframes per parameter of the function. The state one batch leaves is the state the next batch starts with.

```python
import polars as pl
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.postgres import PostgresCdcStreamSrc
from tabsdatak.tableframe.functions import concat
from tabsdatak.test import td_spub_run


@stream_publisher(
    source=PostgresCdcStreamSrc(
        tables=["public.orders"],
        replication_slot="tabsdata_orders",
        start_from="full",
    ),
    output_tables=["orders_changes"],
    batch_max_secs=300,
)
def stream_orders(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)


runs = td_spub_run(
    None,
    None,
    stream_orders,
    [[pl.DataFrame({"order_id": [1]}), pl.DataFrame({"order_id": [2]})]],
    [[pl.DataFrame({"order_id": [3]})]],
)
assert [run.outputs["orders_changes"].height for run in runs] == [2, 1]
```

### Results

`td_pub_run`, `td_tfr_run` and `td_sub_run` return a `Run`. `td_spub_run` returns a list of `Run`, one per batch. A `Run` has three fields:

| Field | Holds |
| --- | --- |
| `outputs` | For a publisher, stream publisher or transformer, a dict with the dataframe of each table in `output_tables`. For a subscriber, a list of the dataframes its destination would be given, in the order the function returns them. |
| `quality` | A dict with the tables the function's data quality added, such as a `Filter`'s `to_table` and the summary table. See [Data Quality](https://docs.tabsdata.com/developer/guide/data-quality). |
| `ctx` | The `RunCtx` after the run. Its `attrs` hold the state the function left. |

A table the function returned as `None` is `None` in `outputs`. The dataframes leave out the columns Tabsdata adds for its own use.

## State and secrets

A function that declares a trailing `ctx` parameter reads its state with `ctx.get_attr` and writes it with `ctx.set_attr`. It reads the secrets of its project with `ctx.secret`. A `RunCtx` gives the function these values in a test:

| Field | Holds |
| --- | --- |
| `attrs` | The state `get_attr` reads, as a dict. |
| `secrets` | The project's secrets, as a dict of keys by secret name: `{"api": {"token": "..."}}`. |
| `project` | The project name the function sees. Defaults to `"project"`. |
| `collection` | The collection name the function sees. Defaults to `"collection"`. |

```python
import polars as pl
from tabsdatak.api import FunctionCtx, TableFrameSpec, transformer
from tabsdatak.tableframe.functions import col
from tabsdatak.test import RunCtx, td_tfr_run


@transformer(input_tables=["orders"], output_tables=["new_orders"])
def new_orders(orders: TableFrameSpec, ctx: FunctionCtx) -> TableFrameSpec:
    last_id = ctx.get_attr("last_id") or 0
    ctx.set_attr("runs", (ctx.get_attr("runs") or 0) + 1)
    return orders.filter(col("order_id") > last_id)


run = td_tfr_run(
    RunCtx(attrs={"last_id": 2}),
    new_orders,
    pl.DataFrame({"order_id": [1, 2, 3]}),
)
assert run.outputs["new_orders"]["order_id"].to_list() == [3]
assert run.ctx.attrs == {"last_id": 2, "runs": 1}
```

To test a run that follows another, pass the first run's `ctx` to the second call.

## Errors

| Error | When |
| --- | --- |
| `LocalRunError` | The call does not fit the function. For example, the call gives the wrong number of inputs, one dataframe where the function takes a list, or a value that is not a dataframe. A `conn` other than `None` raises it too. |
| `RF_12` | The function raised an exception. The message carries the exception's message. |
| `RF_15` | The function returned something other than a `TableFrame` or `None` for an output. |
