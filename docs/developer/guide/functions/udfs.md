# User-Defined Functions

> How to compute new TableFrame columns with your own Python code, row by row or over batches of pyarrow arrays.

Source: https://docs.tabsdata.com/developer/guide/functions/udfs

A **user-defined function** (UDF) is Python code that computes new columns of a `TableFrame` from columns it already has. It declares the columns it adds, each with a name and a data type. `TableFrame.udf` applies it inside any Tabsdata function, such as a transformer. Its output columns are appended to the frame.

A UDF is for logic the TableFrame expressions do not cover, such as a call into a Python library. The classes and decorators are in `tabsdatak.tableframe.udf`. The data types are in `tabsdatak.tableframe.datatypes`.

## Example

enrich\_orders.py

```python
from tabsdatak.api import TableFrameSpec, transformer
from tabsdatak.tableframe.datatypes import String
from tabsdatak.tableframe.udf import on_element


@on_element(("initial", String))
def initial(customer: str | None) -> str | None:
    return customer.strip()[:1].upper() if customer else None


@transformer(input_tables=["orders"], output_tables=["orders_enriched"])
def enrich_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders.udf("customer", initial)
```

`initial` reads the `customer` column of each row and returns the first letter in uppercase. `orders_enriched` has every column of `orders`, plus an `initial` column of type `String`.

## Row by row or by batch

A UDF computes its output with `on_element`, `on_batch` or both:

-   `on_element` is called once per row. It receives one Python value per input column. A null arrives as `None`. It returns one value per output column.
-   `on_batch` is called once per batch of rows. It receives one pyarrow array per input column. It returns one pyarrow array per output column, with exactly one value per input row.

`on_batch` can use pyarrow compute functions, which work on a whole array at once. A UDF with only `on_element` gets an `on_batch` that calls it for each row. A UDF with both is run through its own `on_batch`.

Each input array has the pyarrow array class of its column's data type. An `Int64` column arrives as a `pa.Int64Array`, a `Float64` column as a `pa.DoubleArray` and a `String` column as a `pa.LargeStringArray`.

```python
import pyarrow as pa
import pyarrow.compute as pc
from tabsdatak.tableframe.datatypes import Float64
from tabsdatak.tableframe.udf import on_batch


@on_batch(("line_total", Float64))
def line_total(price: pa.DoubleArray, quantity: pa.Int64Array) -> pa.DoubleArray:
    return pc.multiply(price, pc.cast(quantity, pa.float64()))
```

A batch holds an arbitrary slice of the rows. The output for a row must depend only on that row.

## Writing a UDF

A UDF is a decorated function or a class.

### Decorators

The `on_element` and `on_batch` decorators turn a function into a UDF. They take the output columns: one `(name, data type)` tuple, or a list of them. By default, the function receives each input as its own argument. With `signature="packed"`, it receives all of them in one list.

With a single output column, the function can return the value or array alone. With several, it returns a list:

```python
from tabsdatak.tableframe.datatypes import Float64, String
from tabsdatak.tableframe.udf import on_element


@on_element([("ratio", Float64), ("label", String)])
def ratio(numerator: int, denominator: int) -> list[float | str]:
    return [numerator / denominator, f"{numerator}/{denominator}"]
```

Any callable works, including a lambda:

```python
from tabsdatak.tableframe.datatypes import String
from tabsdatak.tableframe.udf import on_element

upper = on_element(("upper", String))(lambda name: name.upper() if name else None)
```

### Classes

A class subclasses `UDF` and calls `super().__init__` with its output columns. It implements `on_element`, `on_batch` or both. By default, a `UDF` receives its inputs together, in one list. `UDFUnpacked` receives each input as its own argument. `UDFPacked` makes the default explicit.

```python
from tabsdatak.api import TableFrameSpec, transformer
from tabsdatak.tableframe.datatypes import Int64
from tabsdatak.tableframe.udf import UDF


class Bounds(UDF):
    def __init__(self):
        super().__init__([("low", Int64), ("high", Int64)])

    def on_element(self, values: list[int]) -> list[int]:
        return [min(values), max(values)]


@transformer(input_tables=["bids"], output_tables=["bid_bounds"])
def bid_bounds(bids: TableFrameSpec) -> TableFrameSpec:
    return bids.udf(["first_bid", "last_bid"], Bounds())
```

`bid_bounds` adds a `low` and a `high` column to the rows of `bids`.

A class can implement both methods: `on_batch` does the work, and `on_element` can be called by hand to check a single row.

## Applying a UDF

`TableFrame.udf(on, function)` takes the input columns and the UDF. `on` is a column name, an expression, or a list of them. The UDF reads only those columns. Its output columns are appended to the frame. An output column with the name of a column already in the frame replaces that column.

### Output names

Every UDF takes three keywords that rename all its output columns. `output_names` gives one new name per output column, in order. `output_prefix` and `output_suffix` are then added to every name. The data types stay as declared.

A class takes them when it is created, such as `Bounds(output_names=["smallest", "largest"])`. A decorated function takes them through `with_names`, which returns a renamed copy, such as `line_total.with_names("amount")`.

Renaming lets the same UDF run more than once on a frame:

```python
from tabsdatak.api import TableFrameSpec, transformer
from tabsdatak.tableframe.datatypes import Int64
from tabsdatak.tableframe.udf import UDF


class Bounds(UDF):
    def __init__(self):
        super().__init__([("low", Int64), ("high", Int64)])

    def on_element(self, values: list[int]) -> list[int]:
        return [min(values), max(values)]


@transformer(input_tables=["bids"], output_tables=["bid_bounds"])
def bid_bounds(bids: TableFrameSpec) -> TableFrameSpec:
    return bids.udf(["first_bid", "last_bid"], Bounds(output_prefix="bid_")).udf(
        ["first_ask", "last_ask"], Bounds(output_prefix="ask_")
    )
```

`bid_bounds` adds `bid_low`, `bid_high`, `ask_low` and `ask_high`. A class's own `__init__` cannot take parameters named `output_names`, `output_prefix` or `output_suffix`.

## Testing a UDF

A transformer that applies a UDF runs locally with `td_tfr_run`. See [Testing Functions](https://docs.tabsdata.com/developer/guide/functions/testing).

```python
import polars as pl
from tabsdatak.api import TableFrameSpec, transformer
from tabsdatak.tableframe.datatypes import String
from tabsdatak.tableframe.udf import on_element
from tabsdatak.test import td_tfr_run


@on_element(("initial", String))
def initial(customer: str | None) -> str | None:
    return customer.strip()[:1].upper() if customer else None


@transformer(input_tables=["orders"], output_tables=["orders_enriched"])
def enrich_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders.udf("customer", initial)


run = td_tfr_run(None, enrich_orders, pl.DataFrame({"customer": ["ana", None]}))
assert run.outputs["orders_enriched"]["initial"].to_list() == ["A", None]
```

## Errors

A UDF runs when the function's output is written. Most of its errors surface inside an `RF_16` error, whose message names the output table.

| Code | When |
| --- | --- |
| `UDF_0` | The UDF raised an exception. The message names the UDF and the exception. |
| `UDF_2` | A UDF class implements neither `on_batch` nor `on_element`. |
| `UDF_4` | A UDF class's `__init__` does not call `super().__init__(output_columns)`. |
| `UDF_7` | Two output columns have the same name. |
| `UDF_10` | `on_batch` or `on_element` returned a different number of values or arrays than there are output columns. |
| `UDF_11` | `on_batch` returned an array with a different length than the batch. |
| `UDF_12` | The UDF returned values that do not fit the data type of their output column. |
| `UDF_13` | An input column is listed twice in `on`. |
| `UDF_15` | `TableFrame.udf` was given a plain function. Turn it into a UDF with `on_element` or `on_batch`. |
| `UDF_16` | An input column is not in the frame. |
| `UDF_18` | A UDF class's `__init__` takes a parameter named `output_names`, `output_prefix` or `output_suffix`. |
