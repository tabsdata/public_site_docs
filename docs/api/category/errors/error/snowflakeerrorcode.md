# SnowflakeErrorCode

> Error codes for the Snowflake connector.

Source: https://docs.tabsdata.com/api/category/errors/error/snowflakeerrorcode

class

```python
class SnowflakeErrorCode(
    SNOWFLAKE_1 = ErrorDef(ConnInitException, 'SnowflakeDestConn validation failed'),
    SNOWFLAKE_2 = ErrorDef(SnowflakeValidateException, "The connection's schema={schema!r} requires database to be set"),
    SNOWFLAKE_3 = ErrorDef(ConnInitException, 'SnowflakeDest validation failed'),
    SNOWFLAKE_4 = ErrorDef(SnowflakeRuntimeException, 'SnowflakeDest tables/slot count mismatch (tables={tables}, slots={slots})'),
    SNOWFLAKE_5 = ErrorDef(SnowflakeRuntimeException, 'Snowflake connection failed (account={account})'),
    SNOWFLAKE_6 = ErrorDef(SnowflakeRuntimeException, 'Snowflake write failed (table={table})'),
    SNOWFLAKE_7 = ErrorDef(SnowflakeRuntimeException, 'Snowflake session could not adopt database={database!r} schema={schema!r}'),
    SNOWFLAKE_9 = ErrorDef(ConnInitException, 'not a valid Snowflake account identifier (alphanumerics with dots, hyphens and underscores, starting and ending alphanumeric): {value!r}'),
    SNOWFLAKE_10 = ErrorDef(ConnInitException, 'not a valid Snowflake identifier (unquoted: a letter or underscore followed by letters, digits, underscores or dollar signs; or double-quoted for a case-sensitive / special-char name): {value!r}'),
    SNOWFLAKE_11 = ErrorDef(ConnInitException, 'MergeCfg validation failed'),
    SNOWFLAKE_12 = ErrorDef(SnowflakeValidateException, 'SnowflakeDest.if_table_exists="merge" requires merge_cfg to be set'),
    SNOWFLAKE_13 = ErrorDef(SnowflakeValidateException, 'SnowflakeDest.merge_cfg is set but if_table_exists={if_table_exists!r}; merge_cfg only applies to if_table_exists="merge"'),
    SNOWFLAKE_14 = ErrorDef(SnowflakeValidateException, 'SnowflakeDest.merge_cfg has {cfgs} entries but tables has {tables}; a list of merge configs must line up one-to-one with tables (pass a single MergeCfg to apply one config to every table)'),
    SNOWFLAKE_16 = ErrorDef(SnowflakeRuntimeException, "Table {table} shares no column with the incoming data, so a merge onto it would write nothing. Check the target name and that the frame's columns match the table's"),
    SNOWFLAKE_18 = ErrorDef(SnowflakeRuntimeException, "MergeCfg.op_column={column!r} is not a column of the data written to table {table}, so the merge cannot read each row's i/u/d marker. Every incoming row has to carry it"),
    SNOWFLAKE_19 = ErrorDef(SnowflakeRuntimeException, 'MergeCfg.on names {columns}, which the data written to table {table} does not carry, so incoming rows cannot be matched against it. Every key column has to be a column of the frame'),
    SNOWFLAKE_20 = ErrorDef(SnowflakeRuntimeException, 'MergeCfg column {column!r} matches {matches} of the data written to table {table}. The Snowflake load matches columns case-insensitively, so columns whose names differ only in case cannot be told apart'),
    SNOWFLAKE_23 = ErrorDef(SnowflakeValidateException, 'SnowflakeDest.watermark_column is set but if_table_exists="replace"; a replace truncates the target and reloads it, so rerunning one already leaves the same rows behind and there is nothing for a watermark to make idempotent'),
    SNOWFLAKE_24 = ErrorDef(ConnInitException, 'SnowflakeSrcConn validation failed'),
    SNOWFLAKE_25 = ErrorDef(ConnInitException, 'SnowflakeSrc validation failed'),
    SNOWFLAKE_26 = ErrorDef(SnowflakeRuntimeException, 'Snowflake could not export query {query_index} to the stage'),
    SNOWFLAKE_28 = ErrorDef(SnowflakeValidateException, "src_cfg 'snowflake.max_file_size' is {value!r}; it takes a whole number of bytes greater than 0"),
    SNOWFLAKE_29 = ErrorDef(ConnInitException, 'Cannot create S3Location'),
    SNOWFLAKE_30 = ErrorDef(ConnInitException, 'Cannot create AzBlobLocation'),
    SNOWFLAKE_31 = ErrorDef(ConnInitException, 'Cannot create GCSLocation'),
    SNOWFLAKE_32 = ErrorDef(SnowflakeValidateException, "{cls}.cfg cannot set {key!r}: Snowflake reads the staging location at the cloud's own endpoint, so a custom endpoint would write the parquet where Snowflake cannot read it"),
    SNOWFLAKE_33 = ErrorDef(SnowflakeValidateException, 'stage and staging are mutually exclusive: the parquet is staged on an internal stage or in a cloud location'),
    SNOWFLAKE_34 = ErrorDef(SnowflakeRuntimeException, 'Snowflake could not create the external stage over {url}: {reason}'),
    SNOWFLAKE_35 = ErrorDef(SnowflakeRuntimeException, 'Snowflake staging in {url} failed'),
    SNOWFLAKE_36 = ErrorDef(SnowflakeValidateException, '{conn}.conn_cfg key {key!r} names no library the connector forwards configuration to; a key starts with {prefix!r}'),
    SNOWFLAKE_37 = ErrorDef(SnowflakeValidateException, '{conn}.conn_cfg key {key!r} cannot be set: the connector sets it itself'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the Snowflake connector.

One variant per validation / runtime site. Raise via `SnowflakeErrorCode.SNOWFLAKE_N.exception`.

## Parameters

parameter

`SNOWFLAKE_1`

parameter

`SNOWFLAKE_2`

parameter

`SNOWFLAKE_3`

parameter

`SNOWFLAKE_4`

parameter

`SNOWFLAKE_5`

parameter

`SNOWFLAKE_6`

parameter

`SNOWFLAKE_7`

parameter

`SNOWFLAKE_9`

parameter

`SNOWFLAKE_10`

parameter

`SNOWFLAKE_11`

parameter

`SNOWFLAKE_12`

parameter

`SNOWFLAKE_13`

parameter

`SNOWFLAKE_14`

parameter

`SNOWFLAKE_16`

parameter

`SNOWFLAKE_18`

parameter

`SNOWFLAKE_19`

parameter

`SNOWFLAKE_20`

parameter

`SNOWFLAKE_23`

parameter

`SNOWFLAKE_24`

parameter

`SNOWFLAKE_25`

parameter

`SNOWFLAKE_26`

parameter

`SNOWFLAKE_28`

parameter

`SNOWFLAKE_29`

parameter

`SNOWFLAKE_30`

parameter

`SNOWFLAKE_31`

parameter

`SNOWFLAKE_32`

parameter

`SNOWFLAKE_33`

parameter

`SNOWFLAKE_34`

parameter

`SNOWFLAKE_35`

parameter

`SNOWFLAKE_36`

parameter

`SNOWFLAKE_37`
