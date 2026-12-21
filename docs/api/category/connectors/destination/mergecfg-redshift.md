# MergeCfg

> How `if_table_exists='merge'` matches incoming rows onto a target table.

Source: https://docs.tabsdata.com/api/category/connectors/destination/mergecfg-redshift

class

```python
class MergeCfg(on: MergeColumnsSpec, op_column: MergeColumnSpec)
```

Bases: `DescriptorBase`

**Categories:** destination

How `if_table_exists="merge"` matches incoming rows onto a target table.

The Redshift spelling of the shared `MergeCfg`: the connector loads the incoming parquet into a session-scoped temporary table, then applies it to the target.

Columns are named the way the target stores them, lower-cased: Redshift ignores the case of a name, quoted or not, so `on=["Order_Id"]` hits `order_id`. With `dest_cfg["redshift.case_sensitive_identifiers"]` on, a double-quoted name keeps its case.

Every incoming row carries a marker in `op_column` saying what to do with it:

-   `'i'` -- insert the row, if it matches no key.
-   `'u'` -- update the row it matches.
-   `'d'` -- delete the row it matches.
-   `'l'` -- load: the table is reloaded from the rows that follow.
-   `'t'` -- truncate: the table is emptied.

That is what `dest_cfg={"redshift.merge_mode": "sql"}` does. Under the default, `"redshift"`, inserts and updates are one: a row marked `'i'` whose key the target already holds updates that row, and a row marked `'u'` whose key it does not hold is inserted.

A load or truncate row carries no data of its own -- its other columns are null -- and resets the table at its position: the changes ahead of it in the batch are void, and the target's rows are replaced by what the batch holds after it. A flow between a CDC stream and this destination has to pass these rows through.

The marker is lower-cased before it is compared, so a feed emitting `'I'` / `'U'` / `'D'` works as well as one emitting lower case. A row with any other marker is passed over.

An update writes every column both sides share except the keys, which are what the row matched on; an insert writes those and the keys. Columns the target has and the incoming data does not keep their value on an update and take a NULL on an insert.

The idempotency watermark is named on the destination rather than here -- see `RedshiftDest.watermark_column`.

## Examples

A CDC feed whose `op` column says what to do with each row:

```python
MergeCfg(on=["order_id", "customer_id"], op_column="op")
```

## Parameters

parameter

`on`[MergeColumnsSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.MergeColumnsSpec) ([list](https://docs.python.org/3/library/stdtypes.html#list)\[[str](https://docs.python.org/3/library/stdtypes.html#str)\])

The key columns rows are matched by, joined with `AND`. Must be present on both sides. Each is a Redshift column identifier -- unquoted, or double-quoted for a special-char name.

parameter

`op_column`[MergeColumnSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.MergeColumnSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str))

The column holding each row's `i` / `u` / `d` / `l` / `t` marker. Read to decide each row's fate and never written, so the target does not need the column and will not gain it.

## Methods

method

`validate`

```python
def validate()
```

Field validation, delegated to the shared config: `on` names at least one key and `op_column` does not collide with one of them as written. `RedshiftDest.validate` holds them to the case rule of the destination's session.

Called by the framework; raises [`SqlCommonValidateException`](https://docs.tabsdata.com/api/category/errors/error/sqlcommonvalidateexception).
