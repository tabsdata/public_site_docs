# OracleSrc

> Oracle source for `@publisher` -- one output slot per query.

Source: https://docs.tabsdata.com/api/category/connectors/source/oraclesrc

class

```python
class OracleSrc(
    queries: QueriesSpec,
    transactional: bool = True,
    schema_overrides: SchemaOverrideSpec | None = None,
    initial_values: BasicDictSpec | None = None,
    src_cfg: SrcCfgSpec | None = None,
)
```

Bases: [Src](https://docs.tabsdata.com/api/category/connectors/source/src)

**Categories:** source

Oracle source for `@publisher` -- one output slot per query.

Every table this source publishes automatically carries two metadata columns: `@td.sql.query`, the text of the query that produced the row, and `@td.sql.initial_values`, the JSON serialization of the bind values that query ran with (an empty JSON object when it has no binds). Setting the `src_cfg` key `tabsdata.src_metadata.drop` to `True` leaves them off.

A query that returns no rows still gives a table, an empty one. It has the columns the query's result types or, when the result leaves any column untyped, those of the last run that typed them all; when no run did, the function gets `None` for it.

## Examples

Publish multiple Oracle tables, one output slot per query in order:

```python
@publisher(
    source=OracleSrc(
        queries=[
            "SELECT * FROM wld_country",
            "SELECT * FROM wld_city",
        ],
    ),
    output_tables=["or_country", "or_city"],
)
def ingest(country: TableFrameSpec, city: TableFrameSpec):
    return country, city
```

Incremental read: an `initial_values` bind seeds the `:wm` watermark, `FETCH FIRST n ROWS ONLY` pages the scan, and `ctx` advances it each run. Oracle folds unquoted identifiers to uppercase, so the watermark column is read as `ID`:

```python
@publisher(
    source=OracleSrc(
        queries=[
            "SELECT * FROM wld_city WHERE id > :wm "
            "ORDER BY id FETCH FIRST 10 ROWS ONLY"
        ],
        initial_values={"wm": 0},
    ),
    output_tables=["or_city_inc"],
)
def ingest_inc(city: TableFrameSpec, ctx: TransactionCtx):
    if city is not None:
        row = city.max_for("ID")
        if row is not None and row["ID"] is not None:
            ctx.set_attr("wm", int(row["ID"]))
    return city
```

## Parameters

parameter

`queries`[QueriesSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-oracle#tabsdatak.conn.oracle.QueriesSpec) ([list](https://docs.python.org/3/library/stdtypes.html#list)\[[str](https://docs.python.org/3/library/stdtypes.html#str)\])

SELECT statements; one output slot per query, in order.

parameter

`transactional`[bool](https://docs.python.org/3/builtins/functions.html#bool)

When `True` (default), run all queries inside one transactional session. The connector sets no isolation level, so the database's default decides whether the queries see one snapshot.

parameter

`schema_overrides`SchemaOverrideSpec | None ([list](https://docs.python.org/3/library/stdtypes.html#list)\[[dict](https://docs.python.org/3/library/stdtypes.html#dict)\[[str](https://docs.python.org/3/library/stdtypes.html#str), DataType\] | None\] | None)

Optional per-query column dtype hints. When given it must have exactly one entry per query (same length and order as `queries`); each entry is a `{column: DataType}` map or `None`.

parameter

`initial_values`[BasicDictSpec](https://docs.tabsdata.com/api/module/tabsdatak-api#tabsdatak.api.BasicDictSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict)\[[str](https://docs.python.org/3/library/stdtypes.html#str), [str](https://docs.python.org/3/library/stdtypes.html#str) | [int](https://docs.python.org/3/library/functions.html#int) | [float](https://docs.python.org/3/library/functions.html#float) | [bool](https://docs.python.org/3/library/functions.html#bool)\] | None)

Optional `{bind_name: value}` seed dict. Each name is bound into the query as a SQLAlchemy `:var` parameter at execute time, and acts as the first-run seed: the plugin reads `ctx.get_attr(bind_name)` per bind and falls back to this value when the ctx store has no entry. Persist the next value with `ctx.set_attr(bind_name, v)`.

parameter

`src_cfg`[SrcCfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-oracle#tabsdatak.conn.oracle.SrcCfgSpec) | None (Mapping\[Literal\['oracle.logging\_level', 'tabsdata.sql.read\_engine', 'tabsdata.sql.chunk\_size', 'tabsdata.src\_metadata.drop'\], [Any](https://docs.python.org/3/library/typing.html#typing.Any)\] | None)

Optional config mapping over the allowed keys only (`oracle.logging_level`, `tabsdata.sql.read_engine`, `tabsdata.sql.chunk_size`, `tabsdata.src_metadata.drop`).

## Methods

method

`validate`

```python
def validate()
```

Check `schema_overrides` has one entry per query.

Called by the framework; raises [`OracleValidateException`](https://docs.tabsdata.com/api/category/errors/error/oraclevalidateexception) when the lengths differ.
