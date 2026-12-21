# RedshiftDest

> Amazon Redshift destination for `@subscriber` -- one output slot per table.

Source: https://docs.tabsdata.com/api/category/connectors/destination/redshiftdest

class

```python
class RedshiftDest(
    tables: RedshiftTableNamesSpec,
    if_table_exists: IfTableExistsSpec = 'append',
    schema_evolution: SchemaEvolutionSpec = 'strict',
    merge_cfg: MergeCfgSpec | None = None,
    watermark_column: RedshiftColumnSpec | None = None,
    transactional: bool = True,
    dest_cfg: DestCfgSpec | None = None,
)
```

Bases: [Dest](https://docs.tabsdata.com/api/category/connectors/destination/dest)

**Categories:** destination

Amazon Redshift destination for `@subscriber` -- one output slot per table.

A missing table is created on the first write, with no distribution or sort key, every column nullable and every text column a `VARCHAR(65535)`. To get keys, encodings, narrower columns or constraints, create the table before the first run: the connector writes an existing table by column name and never recreates it. `if_table_exists` applies to every table in `tables`; to replace some tables and append to others, use two subscribers.

## Examples

Append rows to a table -- the default disposition, which accumulates across runs:

```python
@subscriber(
    destination=RedshiftDest(tables=["cap_append"]),
    input_tables=["caps_input/cap_rows@NEW"],
)
def load_append(rows: TableFramesSpec) -> TableFrameSpec:
    return concat(rows)
```

Replace a table with each run's rows:

```python
@subscriber(
    destination=RedshiftDest(
        tables=["cap_replace"],
        if_table_exists="replace",
    ),
    input_tables=["caps_input/cap_rows"],
)
def out_replace(rows: TableFrameSpec) -> TableFrameSpec:
    return rows
```

Apply a CDC feed by key, adding the columns the feed gains:

```python
@subscriber(
    destination=RedshiftDest(
        tables=["cap_merge"],
        if_table_exists="merge",
        merge_cfg=[MergeCfg(on=["cap_id"], op_column="op")],
        schema_evolution="update",
    ),
    input_tables=["caps_input/cap_changes@NEW"],
)
def load_merge(changes: TableFramesSpec) -> TableFrameSpec:
    return concat(changes)
```

Two tables written by one subscriber, in one transaction, so readers never see one replaced and the other not:

```python
@subscriber(
    destination=RedshiftDest(
        tables=["sales.orders", "sales.order_lines"],
        if_table_exists="replace",
    ),
    input_tables=["shop/orders", "shop/order_lines"],
)
def out_orders(orders: TableFrameSpec, lines: TableFrameSpec):
    return orders, lines
```

A large replace that trades the transaction for a `TRUNCATE`, with smaller staged files:

```python
@subscriber(
    destination=RedshiftDest(
        tables=["events"],
        if_table_exists="replace",
        transactional=False,
        dest_cfg={"redshift.staging_file_mb": 32},
    ),
    input_tables=["logs/events"],
)
def out_events(events: TableFrameSpec) -> TableFrameSpec:
    return events
```

## Parameters

parameter

`tables`[RedshiftTableNamesSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.RedshiftTableNamesSpec) ([list](https://docs.python.org/3/library/stdtypes.html#list)\[[str](https://docs.python.org/3/library/stdtypes.html#str)\])

Target table names (non-empty), one write slot per entry. Each is a 1- or 2-part name (`table` or `schema.table`); double-quote a part for special characters. Redshift lower-cases every name, unless `redshift.case_sensitive_identifiers` is on.

parameter

`if_table_exists`[IfTableExistsSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.IfTableExistsSpec) (Literal\['append', 'replace', 'merge'\])

`"append"` (the default) adds rows; `"replace"` deletes the table's rows and loads the batch in their place, keeping the table, its definition, its grants and the views over it; `"merge"` applies the batch to the target by the keys in `merge_cfg`, updating, deleting or inserting each row. A slot returned as `None` leaves its table as it is.

parameter

`schema_evolution`[SchemaEvolutionSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.SchemaEvolutionSpec) (Literal\['strict', 'update'\])

What a write does when the batch's columns differ from the table's. `"strict"` (the default) refuses a batch with a column the table lacks or a wider type; `"update"` adds the column and lengthens a `VARCHAR` the batch has outgrown, and refuses a change Redshift cannot make, which is every other change of type. Under either, a column whose type differs from the batch's is left as it is when every value of the batch fits it. A column the batch lacks is written NULL either way, and a merge keeps its stored value in the rows it updates.

parameter

`merge_cfg`[MergeCfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.MergeCfgSpec) | None ([list](https://docs.python.org/3/library/stdtypes.html#list)\[MergeCfg\] | None)

Required by -- and only valid with -- `if_table_exists="merge"`: how incoming rows are matched onto existing ones. A list, one entry per table in `tables` and in the same order -- a single table takes a one-entry list.

parameter

`watermark_column`[RedshiftColumnSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.RedshiftColumnSpec) | None ([str](https://docs.python.org/3/library/stdtypes.html#str) | None)

An optional column stamped with the id of the trx the write belongs to, making the write idempotent: a rerun that finds the target already carrying this trx's id writes nothing rather than applying the same batch twice. Every table in `tables` is stamped in the same column. The target gains the column under either `schema_evolution` setting, and rows written before it existed keep a NULL there. A replace is refused it, having nothing to make idempotent.

parameter

`transactional`[bool](https://docs.python.org/3/builtins/functions.html#bool)

`True` (the default) writes every table of the subscriber in one transaction: readers see the tables as they were until all of them are written, and a write that fails leaves every one as it was, a table or a column it created included. `False` commits each statement as it runs, so a failure leaves the tables written so far written, and a replace empties its table with a `TRUNCATE`, which is faster than deleting the rows and frees their space at once, but shows readers the empty table until the batch is loaded and leaves it empty if the load fails.

parameter

`dest_cfg`[DestCfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.DestCfgSpec) | None (Mapping\[Literal\['redshift.logging\_level', 'redshift.staging\_file\_mb', 'redshift.case\_sensitive\_identifiers', 'redshift.merge\_mode'\], [Any](https://docs.python.org/3/library/typing.html#typing.Any)\] | None)

Optional connector config. Supported keys: `redshift.logging_level`, and `redshift.staging_file_mb`, the size a staged parquet file is closed at, in megabytes (100 by default, 1024 at most). Redshift loads the files of a table in parallel, so several files load faster than one, and it takes a parquet file under 128 MB whole. And `redshift.case_sensitive_identifiers`, `False` by default, which the write sets the session's `enable_case_sensitive_identifier` to, whatever the user's or the database's own default is. With `False` every table and column name is lower-cased, so names that differ only in case are one. With `True` a column of the batch keeps the case it has, and so does a double-quoted table, schema, merge column or watermark column; a name written without quotes is lower-cased either way. And `redshift.merge_mode`, how a merge writes the rows marked `'i'` and `'u'`. `"redshift"` (the default) runs one `MERGE`, as AWS recommends, in which the two markers are one: a row is updated when its key is in the table and inserted when it is not, whichever marker it carries. `"sql"` runs an `UPDATE` and an `INSERT` instead, so an `'i'` whose key is already in the table and a `'u'` whose key is not are passed over, as on the other destinations. Either way the rows marked `'d'` are deleted by a statement of their own.

## Methods

method

`validate`

```python
def validate()
```

Cross-field validation: `tables` is non-empty, `merge_cfg` and `if_table_exists="merge"` require each other, a list of configs lines up with `tables`, `watermark_column` is not a replace's to name, the `dest_cfg` values are ones the destination takes, and the disposition and policy form a combination the destination offers.

Called by the framework; raises [`RedshiftValidateException`](https://docs.tabsdata.com/api/category/errors/error/redshiftvalidateexception).
