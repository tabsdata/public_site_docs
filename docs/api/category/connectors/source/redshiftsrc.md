# RedshiftSrc

> Redshift source for `@publisher` -- one output slot per query.

Source: https://docs.tabsdata.com/api/category/connectors/source/redshiftsrc

class

```python
class RedshiftSrc(
    queries: QueriesSpec,
    transactional_read: bool = False,
    initial_values: BasicDictSpec | None = None,
    src_cfg: SrcCfgSpec | None = None,
)
```

Bases: [Src](https://docs.tabsdata.com/api/category/connectors/source/src)

**Categories:** source

Redshift source for `@publisher` -- one output slot per query.

Redshift exports each query's result as parquet into the connection's `staging` bucket, with `UNLOAD`, and the source reads the staged files. The rows never pass through the database connection.

Every table this source publishes automatically carries two metadata columns: `@td.sql.query`, the text of the query that produced the row, and `@td.sql.initial_values`, the JSON serialization of the bind values that query ran with (an empty JSON object when it has no binds). Setting the `src_cfg` key `tabsdata.src_metadata.drop` to `True` leaves them off.

A query that returns no rows still gives a table, an empty one, with the columns of the query's result. `UNLOAD` writes no file for an empty result, so the source exports the query once more, joined to a single row, to read the types Redshift writes for its columns.

## Examples

Read the orders added since the last run, and their lines, from one snapshot:

```python
@publisher(
    source=RedshiftSrc(
        queries=[
            "SELECT * FROM sales.orders WHERE id > :last_id",
            "SELECT l.* FROM sales.order_lines l"
            " JOIN sales.orders o ON o.id = l.order_id"
            " WHERE o.id > :last_id",
        ],
        transactional_read=True,
        initial_values={"last_id": 0},
    ),
    output_tables=["orders", "order_lines"],
)
def orders(
    orders: TableFrameSpec,
    lines: TableFrameSpec,
    ctx: TransactionCtx,
) -> tuple[TableFrameSpec, TableFrameSpec]:
    last = orders.max_for("id")
    if last is not None and last["id"] is not None:
        ctx.set_attr("last_id", int(last["id"]))
    return orders, lines
```

## Parameters

parameter

`queries`[QueriesSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.QueriesSpec) ([list](https://docs.python.org/3/library/stdtypes.html#list)\[[str](https://docs.python.org/3/library/stdtypes.html#str)\])

SQL `SELECT` statements, one output slot per entry. A query can start with `WITH`, and can end with `LIMIT`. A `TIME`, `TIMETZ`, `VARBYTE` or `GEOMETRY` column cannot be exported as parquet: cast it, such as to `VARCHAR`.

parameter

`transactional_read`[bool](https://docs.python.org/3/builtins/functions.html#bool)

Whether every query runs in one transaction, so all of them read the same snapshot of the database. Off by default: each query then reads the database as it is when it runs.

parameter

`initial_values`[BasicDictSpec](https://docs.tabsdata.com/api/module/tabsdatak-api#tabsdatak.api.BasicDictSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict)\[[str](https://docs.python.org/3/library/stdtypes.html#str), [str](https://docs.python.org/3/library/stdtypes.html#str) | [int](https://docs.python.org/3/library/functions.html#int) | [float](https://docs.python.org/3/library/functions.html#float) | [bool](https://docs.python.org/3/library/functions.html#bool)\] | None)

Optional `{bind_name: value}` seed dict. It seeds the first run only, after which the plugin reads `ctx.get_attr(bind_name)` and the function persists new values with `ctx.set_attr(bind_name, ...)`. Every bind a query names, except `td_snapshot_time`, must have a value here, and `td_snapshot_time` cannot.

parameter

`src_cfg`[SrcCfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.SrcCfgSpec) | None (Mapping\[Literal\['redshift.logging\_level', 'tabsdata.src\_metadata.drop'\], [Any](https://docs.python.org/3/library/typing.html#typing.Any)\] | None)

Optional connector config; supported keys are `redshift.logging_level` and `tabsdata.src_metadata.drop`.

## Methods

method

`validate`

```python
def validate()
```

Every bind a query names has a value in `initial_values`, which does not name `td_snapshot_time`.

Called by the framework; raises [`SqlCommonValidateException`](https://docs.tabsdata.com/api/category/errors/error/sqlcommonvalidateexception).
