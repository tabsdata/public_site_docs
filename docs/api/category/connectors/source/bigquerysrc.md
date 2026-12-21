# BigQuerySrc

> BigQuery source for `@publisher` -- one output slot per query.

Source: https://docs.tabsdata.com/api/category/connectors/source/bigquerysrc

class

```python
class BigQuerySrc(
    queries: QueriesSpec,
    initial_values: BasicDictSpec | None = None,
    src_cfg: SrcCfgSpec | None = None,
)
```

Bases: [Src](https://docs.tabsdata.com/api/category/connectors/source/src)

**Categories:** source

BigQuery source for `@publisher` -- one output slot per query.

BigQuery exports each query's result as parquet into the connection's `staging` bucket, with `EXPORT DATA`, and the source reads the staged files. The rows never pass through the BigQuery API. Each query runs as one BigQuery job, one after another.

Every table this source publishes automatically carries two metadata columns: `@td.sql.query`, the text of the query that produced the row, and `@td.sql.initial_values`, the JSON serialization of the bind values that query ran with (an empty JSON object when it has no binds). Setting the `src_cfg` key `tabsdata.src_metadata.drop` to `True` leaves them off.

A query that returns no rows still gives a table, an empty one, with the columns of the query's result: BigQuery writes their types into the file it exports for an empty result too.

## Examples

Read the orders added since the last run, and their customers, as of one time:

```python
@publisher(
    source=BigQuerySrc(
        queries=[
            "SELECT * FROM sales.orders"
            " FOR SYSTEM_TIME AS OF :td_snapshot_time"
            " WHERE id > :last_id",
            "SELECT * FROM sales.customers"
            " FOR SYSTEM_TIME AS OF :td_snapshot_time",
        ],
        initial_values={"last_id": 0},
    ),
    output_tables=["orders", "customers"],
)
def orders(
    rows: TableFrameSpec, customers: TableFrameSpec, ctx: TransactionCtx
) -> tuple[TableFrameSpec, TableFrameSpec]:
    last = rows.max_for("id")
    if last is not None and last["id"] is not None:
        ctx.set_attr("last_id", int(last["id"]))
    return rows, customers
```

## Parameters

parameter

`queries`[QueriesSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-bigquery#tabsdatak.conn.bigquery.QueriesSpec) ([list](https://docs.python.org/3/library/stdtypes.html#list)\[[str](https://docs.python.org/3/library/stdtypes.html#str)\])

GoogleSQL `SELECT` statements, one output slot per entry. A `JSON` column cannot be exported as parquet (use `TO_JSON_STRING`), and a `BIGNUMERIC` column is exported in a form the source cannot read (cast it to `NUMERIC` or `STRING`).

parameter

`initial_values`[BasicDictSpec](https://docs.tabsdata.com/api/module/tabsdatak-api#tabsdatak.api.BasicDictSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict)\[[str](https://docs.python.org/3/library/stdtypes.html#str), [str](https://docs.python.org/3/library/stdtypes.html#str) | [int](https://docs.python.org/3/library/functions.html#int) | [float](https://docs.python.org/3/library/functions.html#float) | [bool](https://docs.python.org/3/library/functions.html#bool)\] | None)

Optional `{bind_name: value}` seed dict. It seeds the first run only, after which the plugin reads `ctx.get_attr(bind_name)` and the function persists new values with `ctx.set_attr(bind_name, ...)`. Every bind a query names, except `td_snapshot_time`, must have a value here, and `td_snapshot_time` cannot.

parameter

`src_cfg`[SrcCfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-bigquery#tabsdatak.conn.bigquery.SrcCfgSpec) | None (Mapping\[Literal\['bigquery.logging\_level', 'tabsdata.src\_metadata.drop'\], [Any](https://docs.python.org/3/library/typing.html#typing.Any)\] | None)

Optional connector config; supported keys are `bigquery.logging_level` and `tabsdata.src_metadata.drop`.

## Methods

method

`validate`

```python
def validate()
```

Every bind a query names has a value in `initial_values`, which does not name `td_snapshot_time`.

Called by the framework; raises [`SqlCommonValidateException`](https://docs.tabsdata.com/api/category/errors/error/sqlcommonvalidateexception).
