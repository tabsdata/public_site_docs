# SnowflakeSrc

> Snowflake source for `@publisher` -- one output slot per query.

Source: https://docs.tabsdata.com/api/category/connectors/source/snowflakesrc

class

```python
class SnowflakeSrc(
    queries: QueriesSpec,
    initial_values: BasicDictSpec | None = None,
    src_cfg: SrcCfgSpec | None = None,
)
```

Bases: [Src](https://docs.tabsdata.com/api/category/connectors/source/src)

**Categories:** source

Snowflake source for `@publisher` -- one output slot per query.

Snowflake exports each query's result as parquet to the connection's `staging` location, with `COPY INTO @<stage>/... FROM (<query>)` onto a temporary external stage over it, and the source reads the files where they are, however many the export wrote. The rows never pass through a query result.

Every table this source publishes automatically carries two metadata columns: `@td.sql.query`, the text of the query that produced the row, and `@td.sql.initial_values`, the JSON serialization of the bind values that query ran with (an empty JSON object when it has no binds). Setting the `src_cfg` key `tabsdata.src_metadata.drop` to `True` leaves them off.

A query that returns no rows still gives a table, an empty one, with the columns of the query's result. `COPY INTO` writes no file for an empty result, so the source exports the query once more, joined to a single row, to read the types Snowflake writes for its columns.

## Examples

Read the orders added since the last run, and their customers, as of one time:

```python
@publisher(
    source=SnowflakeSrc(
        queries=[
            "SELECT * FROM orders"
            " AT(TIMESTAMP => :td_snapshot_time)"
            " WHERE id > :last_id",
            "SELECT * FROM customers"
            " AT(TIMESTAMP => :td_snapshot_time)",
        ],
        initial_values={"last_id": 0},
    ),
    output_tables=["orders", "customers"],
)
def orders(
    orders: TableFrameSpec,
    customers: TableFrameSpec,
    ctx: TransactionCtx,
) -> tuple[TableFrameSpec, TableFrameSpec]:
    last = orders.max_for("ID")
    if last is not None and last["ID"] is not None:
        ctx.set_attr("last_id", int(last["ID"]))
    return orders, customers
```

## Parameters

parameter

`queries`[QueriesSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-snowflake#tabsdatak.conn.snowflake.QueriesSpec) ([list](https://docs.python.org/3/library/stdtypes.html#list)\[[str](https://docs.python.org/3/library/stdtypes.html#str)\])

SQL `SELECT` statements, one output slot per entry. A query can start with `WITH`. A `TIMESTAMP_TZ` or `TIMESTAMP_LTZ` column cannot be exported as parquet: cast it to `TIMESTAMP_NTZ`, such as with `CONVERT_TIMEZONE('UTC', col)::TIMESTAMP_NTZ`.

parameter

`initial_values`[BasicDictSpec](https://docs.tabsdata.com/api/module/tabsdatak-api#tabsdatak.api.BasicDictSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict)\[[str](https://docs.python.org/3/library/stdtypes.html#str), [str](https://docs.python.org/3/library/stdtypes.html#str) | [int](https://docs.python.org/3/library/functions.html#int) | [float](https://docs.python.org/3/library/functions.html#float) | [bool](https://docs.python.org/3/library/functions.html#bool)\] | None)

Optional `{bind_name: value}` seed dict. It seeds the first run only, after which the plugin reads `ctx.get_attr(bind_name)` and the function persists new values with `ctx.set_attr(bind_name, ...)`. Every bind a query names, except `td_snapshot_time`, must have a value here, and `td_snapshot_time` cannot.

parameter

`src_cfg`[SrcCfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-snowflake#tabsdatak.conn.snowflake.SrcCfgSpec) | None (Mapping\[Literal\['snowflake.logging\_level', 'snowflake.max\_file\_size', 'tabsdata.src\_metadata.drop'\], [Any](https://docs.python.org/3/library/typing.html#typing.Any)\] | None)

Optional connector config; supported keys are `snowflake.logging_level`, `tabsdata.src_metadata.drop` and `snowflake.max_file_size`: the size in bytes Snowflake aims each exported file at (`MAX_FILE_SIZE`; Snowflake's default, 16 MB, when unset). A larger size gives a large result fewer files.

## Methods

method

`validate`

```python
def validate()
```

Every bind a query names has a value in `initial_values`, which does not name `td_snapshot_time`, and `snowflake.max_file_size` is a whole number of bytes.

Called by the framework; raises [`SqlCommonValidateException`](https://docs.tabsdata.com/api/category/errors/error/sqlcommonvalidateexception) or [`SnowflakeValidateException`](https://docs.tabsdata.com/api/category/errors/error/snowflakevalidateexception).
