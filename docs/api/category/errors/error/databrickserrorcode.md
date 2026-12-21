# DatabricksErrorCode

> Error codes for the Databricks connector.

Source: https://docs.tabsdata.com/api/category/errors/error/databrickserrorcode

class

```python
class DatabricksErrorCode(
    DATABRICKS_1 = ErrorDef(ConnInitException, 'Databricks connection validation failed'),
    DATABRICKS_2 = ErrorDef(DatabricksValidateException, 'Databricks{cls}: {rule}'),
    DATABRICKS_3 = ErrorDef(ConnInitException, 'DatabricksSrc validation failed'),
    DATABRICKS_4 = ErrorDef(ConnInitException, 'DatabricksDest validation failed'),
    DATABRICKS_5 = ErrorDef(DatabricksRuntimeException, 'Databricks source connection failed (host={host})'),
    DATABRICKS_6 = ErrorDef(DatabricksRuntimeException, 'Databricks query failed (query_index={query_index})'),
    DATABRICKS_7 = ErrorDef(DatabricksRuntimeException, 'DatabricksDest tables/slot count mismatch (tables={tables}, slots={slots})'),
    DATABRICKS_8 = ErrorDef(DatabricksRuntimeException, 'Databricks destination connection failed (host={host})'),
    DATABRICKS_9 = ErrorDef(DatabricksRuntimeException, 'Databricks COPY INTO failed (table={table})'),
    DATABRICKS_10 = ErrorDef(DatabricksValidateException, "Databricks table name {value!r} must resolve to a fully-qualified 'catalog.schema.table' (set conn.catalog and/or conn.schema, or use a 3-part name)"),
    DATABRICKS_12 = ErrorDef(DatabricksRuntimeException, 'Databricks rejected the query: it binds {parameter}, which initial_values does not provide'),
    DATABRICKS_13 = ErrorDef(DatabricksRuntimeException, 'Databricks has no time-of-day type, so table {table!r} cannot take the column(s) {columns}. Cast them before writing -- for example to a timestamp or a string'),
    DATABRICKS_14 = ErrorDef(ConnInitException, 'not a valid Databricks identifier (up to 255 chars, letters, digits, underscore and hyphen, or a backtick-quoted name): {value!r}'),
    DATABRICKS_15 = ErrorDef(ConnInitException, 'not a valid Databricks warehouse name (1-100 chars, no leading or trailing whitespace, no control characters): {value!r}'),
    DATABRICKS_16 = ErrorDef(ConnInitException, 'not a valid Databricks warehouse id (16 lowercase hex chars): {value!r}'),
    DATABRICKS_17 = ErrorDef(ConnInitException, "not a valid Databricks qualified name (1 to 3 dot-separated identifier parts, e.g. 'catalog.schema.volume'): {value!r}"),
    DATABRICKS_18 = ErrorDef(ConnInitException, 'MergeCfg validation failed'),
    DATABRICKS_19 = ErrorDef(DatabricksRuntimeException, "MergeCfg.op_column={column!r} is not a column of the data written to table {table}, so the merge cannot read each row's i/u/d marker. Every incoming row has to carry it"),
    DATABRICKS_20 = ErrorDef(DatabricksRuntimeException, 'MergeCfg.on names {columns}, which the data written to table {table} does not carry, so incoming rows cannot be matched against it. Every key column has to be a column of the frame'),
    DATABRICKS_21 = ErrorDef(DatabricksRuntimeException, 'MergeCfg column {column!r} matches {matches} of the data written to table {table}. Databricks resolves column names case-insensitively, so columns whose names differ only in case cannot be told apart'),
    DATABRICKS_22 = ErrorDef(DatabricksRuntimeException, "Table {table} shares no column with the incoming data, so a merge onto it would write nothing. Check the target name and that the frame's columns match the table's"),
    DATABRICKS_23 = ErrorDef(DatabricksRuntimeException, 'Databricks could not read the snapshot time (host={host})'),
    DATABRICKS_24 = ErrorDef(ConnInitException, 'Cannot create S3Location'),
    DATABRICKS_25 = ErrorDef(ConnInitException, 'Cannot create AzBlobLocation'),
    DATABRICKS_26 = ErrorDef(ConnInitException, 'Cannot create GCSLocation'),
    DATABRICKS_27 = ErrorDef(DatabricksValidateException, "{cls}.cfg cannot set {key!r}: Databricks reads the staging location at the cloud's own endpoint, so a custom endpoint would write the parquet where Databricks cannot read it"),
    DATABRICKS_28 = ErrorDef(DatabricksRuntimeException, 'Databricks staging in {location} failed'),
    DATABRICKS_29 = ErrorDef(DatabricksRuntimeException, "The staging location {location} is not in the volume {volume}, which is at {volume_location}: staging must be the cloud location of the connection's external volume, or a folder of it"),
    DATABRICKS_30 = ErrorDef(DatabricksRuntimeException, "The volume {volume!r} of the connection must resolve to a fully-qualified 'catalog.schema.volume' for a source to export into it (set conn.catalog and conn.schema, or use a 3-part name)"),
    DATABRICKS_31 = ErrorDef(DatabricksValidateException, '{conn}.conn_cfg key {key!r} names no library the connector forwards configuration to; a key starts with one of {prefixes}'),
    DATABRICKS_32 = ErrorDef(DatabricksValidateException, '{conn}.conn_cfg key {key!r} cannot be set: the connector sets it itself'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the Databricks connector.

One variant per validation / runtime site. Raise via `DatabricksErrorCode.DATABRICKS_N.exception`.

## Parameters

parameter

`DATABRICKS_1`

parameter

`DATABRICKS_2`

parameter

`DATABRICKS_3`

parameter

`DATABRICKS_4`

parameter

`DATABRICKS_5`

parameter

`DATABRICKS_6`

parameter

`DATABRICKS_7`

parameter

`DATABRICKS_8`

parameter

`DATABRICKS_9`

parameter

`DATABRICKS_10`

parameter

`DATABRICKS_12`

parameter

`DATABRICKS_13`

parameter

`DATABRICKS_14`

parameter

`DATABRICKS_15`

parameter

`DATABRICKS_16`

parameter

`DATABRICKS_17`

parameter

`DATABRICKS_18`

parameter

`DATABRICKS_19`

parameter

`DATABRICKS_20`

parameter

`DATABRICKS_21`

parameter

`DATABRICKS_22`

parameter

`DATABRICKS_23`

parameter

`DATABRICKS_24`

parameter

`DATABRICKS_25`

parameter

`DATABRICKS_26`

parameter

`DATABRICKS_27`

parameter

`DATABRICKS_28`

parameter

`DATABRICKS_29`

parameter

`DATABRICKS_30`

parameter

`DATABRICKS_31`

parameter

`DATABRICKS_32`
