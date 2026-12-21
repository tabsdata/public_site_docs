# BigQueryErrorCode

> Error codes for the BigQuery connector.

Source: https://docs.tabsdata.com/api/category/errors/error/bigqueryerrorcode

class

```python
class BigQueryErrorCode(
    BIGQUERY_1 = ErrorDef(ConnInitException, 'BigQueryDestConn validation failed'),
    BIGQUERY_2 = ErrorDef(BigQueryValidateException, "The connection's dataset={dataset!r} requires project to be set"),
    BIGQUERY_3 = ErrorDef(ConnInitException, 'BigQueryDest validation failed'),
    BIGQUERY_4 = ErrorDef(BigQueryRuntimeException, 'BigQueryDest tables/slot count mismatch (tables={tables}, slots={slots})'),
    BIGQUERY_5 = ErrorDef(BigQueryRuntimeException, 'BigQuery client creation failed (project={project})'),
    BIGQUERY_6 = ErrorDef(BigQueryRuntimeException, 'BigQuery staging upload to GCS failed (uri={uri})'),
    BIGQUERY_7 = ErrorDef(BigQueryRuntimeException, 'BigQuery load job failed (table={table})'),
    BIGQUERY_8 = ErrorDef(ConnInitException, 'Cannot create GCSLocation'),
    BIGQUERY_9 = ErrorDef(ConnInitException, 'not a valid BigQuery project id (6-30 chars, lowercase letters, digits and hyphens, starting with a letter and ending alphanumeric): {value!r}'),
    BIGQUERY_10 = ErrorDef(ConnInitException, 'not a valid BigQuery dataset id (1-1024 chars, ASCII letters, digits and underscores): {value!r}'),
    BIGQUERY_11 = ErrorDef(ConnInitException, 'MergeCfg validation failed'),
    BIGQUERY_12 = ErrorDef(BigQueryValidateException, 'BigQueryDest.if_table_exists="merge" requires merge_cfg to be set'),
    BIGQUERY_13 = ErrorDef(BigQueryValidateException, 'BigQueryDest.merge_cfg is set but if_table_exists={if_table_exists!r}; merge_cfg only applies to if_table_exists="merge"'),
    BIGQUERY_14 = ErrorDef(BigQueryValidateException, 'BigQueryDest.merge_cfg has {cfgs} entries but tables has {tables}; a list of merge configs must line up one-to-one with tables (pass a single MergeCfg to apply one config to every table)'),
    BIGQUERY_15 = ErrorDef(BigQueryRuntimeException, "MergeCfg.op_column={column!r} is not a column of the data written to table {table}, so the merge cannot read each row's i/u/d marker. Every incoming row has to carry it"),
    BIGQUERY_16 = ErrorDef(BigQueryRuntimeException, 'MergeCfg.on names {columns}, which the data written to table {table} does not carry, so incoming rows cannot be matched against it. Every key column has to be a column of the frame'),
    BIGQUERY_17 = ErrorDef(BigQueryRuntimeException, 'MergeCfg.on names {columns}, which table {table} does not have, so its rows cannot be matched against the incoming ones. Every key column has to be a column of the target too'),
    BIGQUERY_18 = ErrorDef(BigQueryRuntimeException, 'BigQuery merge onto table {table} failed'),
    BIGQUERY_19 = ErrorDef(BigQueryRuntimeException, 'MergeCfg column {column!r} matches {matches} of the data written to table {table}. BigQuery resolves column names case-insensitively and refuses a table two columns whose names differ only in case, so they cannot be told apart'),
    BIGQUERY_20 = ErrorDef(BigQueryRuntimeException, "Table {table} shares no column with the incoming data, so a merge onto it would write nothing. Check the target name and that the frame's columns match the table's"),
    BIGQUERY_23 = ErrorDef(BigQueryRuntimeException, 'BigQuery schema evolution of table {table} failed'),
    BIGQUERY_24 = ErrorDef(BigQueryValidateException, 'BigQueryDest.watermark_column is set but if_table_exists="replace"; a replace rewrites the target wholesale, so rerunning one already leaves the same rows behind and there is nothing for a watermark to make idempotent'),
    BIGQUERY_25 = ErrorDef(ConnInitException, 'not a valid BigQuery column name (up to 300 characters of letters, digits and underscores, starting with a letter or underscore, or a backtick-quoted name for a flexible column name): {value!r}'),
    BIGQUERY_26 = ErrorDef(ConnInitException, 'BigQuerySrcConn validation failed'),
    BIGQUERY_27 = ErrorDef(ConnInitException, 'BigQuerySrc validation failed'),
    BIGQUERY_28 = ErrorDef(BigQueryRuntimeException, 'BigQuery source connection failed (project={project})'),
    BIGQUERY_29 = ErrorDef(BigQueryRuntimeException, 'BigQuery could not export query {query_index} to the staging area'),
    BIGQUERY_30 = ErrorDef(BigQueryRuntimeException, "Failed to list or delete the staged parquet under {location}. Check the staging location's bucket, credentials and base_path"),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the BigQuery connector.

One variant per validation / runtime site. Raise via `BigQueryErrorCode.BIGQUERY_N.exception`.

## Parameters

parameter

`BIGQUERY_1`

parameter

`BIGQUERY_2`

parameter

`BIGQUERY_3`

parameter

`BIGQUERY_4`

parameter

`BIGQUERY_5`

parameter

`BIGQUERY_6`

parameter

`BIGQUERY_7`

parameter

`BIGQUERY_8`

parameter

`BIGQUERY_9`

parameter

`BIGQUERY_10`

parameter

`BIGQUERY_11`

parameter

`BIGQUERY_12`

parameter

`BIGQUERY_13`

parameter

`BIGQUERY_14`

parameter

`BIGQUERY_15`

parameter

`BIGQUERY_16`

parameter

`BIGQUERY_17`

parameter

`BIGQUERY_18`

parameter

`BIGQUERY_19`

parameter

`BIGQUERY_20`

parameter

`BIGQUERY_23`

parameter

`BIGQUERY_24`

parameter

`BIGQUERY_25`

parameter

`BIGQUERY_26`

parameter

`BIGQUERY_27`

parameter

`BIGQUERY_28`

parameter

`BIGQUERY_29`

parameter

`BIGQUERY_30`
