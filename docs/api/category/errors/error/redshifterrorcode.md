# RedshiftErrorCode

> Error codes for the Redshift connector.

Source: https://docs.tabsdata.com/api/category/errors/error/redshifterrorcode

class

```python
class RedshiftErrorCode(
    REDSHIFT_1 = ErrorDef(ConnInitException, 'RedshiftDestConn validation failed'),
    REDSHIFT_2 = ErrorDef(ConnInitException, 'RedshiftDest validation failed'),
    REDSHIFT_3 = ErrorDef(RedshiftValidateException, 'RedshiftDest.tables must be non-empty'),
    REDSHIFT_4 = ErrorDef(RedshiftRuntimeException, 'RedshiftDest tables/slot count mismatch (tables={tables}, slots={slots})'),
    REDSHIFT_5 = ErrorDef(RedshiftRuntimeException, 'Redshift connection failed (host={host})'),
    REDSHIFT_6 = ErrorDef(RedshiftRuntimeException, 'Redshift write failed (table={table})'),
    REDSHIFT_7 = ErrorDef(ConnInitException, 'Cannot create S3Location'),
    REDSHIFT_8 = ErrorDef(ConnInitException, 'MergeCfg validation failed'),
    REDSHIFT_9 = ErrorDef(ConnInitException, 'not a valid Redshift identifier (unquoted: a letter or underscore followed by letters, digits, underscores or dollar signs; or double-quoted for a special-char name): {value!r}'),
    REDSHIFT_10 = ErrorDef(ConnInitException, "not a valid IAM role (the ARN of an IAM role, arn:aws:iam::<account>:role/<name>, or 'default' for the default role of the cluster or namespace): {value!r}"),
    REDSHIFT_11 = ErrorDef(RedshiftRuntimeException, '{conn}.{fields} must be set to log in to a provisioned cluster (host={host}); only a serverless workgroup takes neither'),
    REDSHIFT_13 = ErrorDef(RedshiftValidateException, '{conn}.conn_cfg key {key!r} names no library the connector forwards configuration to; a key starts with one of {prefixes}'),
    REDSHIFT_14 = ErrorDef(RedshiftValidateException, '{conn}.conn_cfg key {key!r} cannot be set: the connector sets it itself'),
    REDSHIFT_15 = ErrorDef(RedshiftValidateException, 'RedshiftDest.if_table_exists="merge" requires merge_cfg to be set'),
    REDSHIFT_16 = ErrorDef(RedshiftValidateException, 'RedshiftDest.merge_cfg is set but if_table_exists={if_table_exists!r}; merge_cfg only applies to if_table_exists="merge"'),
    REDSHIFT_17 = ErrorDef(RedshiftValidateException, 'RedshiftDest.merge_cfg has {cfgs} entries but tables has {tables}; the merge configs line up one-to-one with tables'),
    REDSHIFT_18 = ErrorDef(RedshiftValidateException, 'RedshiftDest.watermark_column is set but if_table_exists="replace"; a replace empties the target and reloads it, so rerunning one already leaves the same rows behind and there is nothing for a watermark to make idempotent'),
    REDSHIFT_19 = ErrorDef(RedshiftValidateException, 'RedshiftDest.dest_cfg[{key!r}] must be a whole number of megabytes from 1 to {limit}, got {value!r}'),
    REDSHIFT_29 = ErrorDef(RedshiftValidateException, 'RedshiftDest.dest_cfg[{key!r}] must be true or false, got {value!r}'),
    REDSHIFT_30 = ErrorDef(RedshiftValidateException, "RedshiftDest.tables names {value!r} and {first!r}, which are one table to Redshift: it ignores the case of a name unless dest_cfg['redshift.case_sensitive_identifiers'] is true"),
    REDSHIFT_31 = ErrorDef(RedshiftValidateException, 'RedshiftDest.dest_cfg[{key!r}] must be one of {allowed}, got {value!r}'),
    REDSHIFT_20 = ErrorDef(RedshiftRuntimeException, "The staging bucket {bucket!r} is in region {actual!r}, not in {region!r}: Redshift loads and unloads parquet only through a bucket in its own region, which is the one the connection's staging names"),
    REDSHIFT_21 = ErrorDef(RedshiftRuntimeException, "The Redshift endpoint {host!r} is in region {actual!r}, not in {region!r}: Redshift loads and unloads parquet only through a bucket in its own region, which is the one the connection's staging names"),
    REDSHIFT_22 = ErrorDef(RedshiftRuntimeException, 'Could not stage the data for table {table} in s3://{bucket}/{prefix}'),
    REDSHIFT_23 = ErrorDef(RedshiftRuntimeException, 'Column {column!r} of the data written to table {table} has the type {type}, which has no Redshift type to land in'),
    REDSHIFT_24 = ErrorDef(RedshiftRuntimeException, "The data written to table {table} has the columns {columns}, which are one column to Redshift: it ignores the case of a column name unless dest_cfg['redshift.case_sensitive_identifiers'] is true"),
    REDSHIFT_25 = ErrorDef(RedshiftRuntimeException, "Table {table} shares no column with the incoming data, so a merge onto it would write nothing. Check the target name and that the frame's columns match the table's"),
    REDSHIFT_26 = ErrorDef(RedshiftRuntimeException, "MergeCfg.op_column={column!r} is not a column of the data written to table {table}, so the merge cannot read each row's i/u/d marker. Every incoming row has to carry it"),
    REDSHIFT_27 = ErrorDef(RedshiftRuntimeException, 'MergeCfg.on names {columns}, which the data written to table {table} does not carry, so incoming rows cannot be matched against it. Every key column has to be a column of the frame'),
    REDSHIFT_28 = ErrorDef(RedshiftRuntimeException, 'MergeCfg column {column!r} matches {matches} of the data written to table {table}. Redshift ignores the case of a column name, so columns whose names differ only in case cannot be told apart'),
    REDSHIFT_32 = ErrorDef(ConnInitException, 'RedshiftSrcConn validation failed'),
    REDSHIFT_33 = ErrorDef(ConnInitException, 'RedshiftSrc validation failed'),
    REDSHIFT_34 = ErrorDef(RedshiftRuntimeException, 'Redshift could not export query {query_index} to the staging area'),
    REDSHIFT_35 = ErrorDef(RedshiftRuntimeException, 'Could not read the exports staged in s3://{bucket}/{prefix}'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the Redshift connector.

One variant per validation / runtime site. Raise via `RedshiftErrorCode.REDSHIFT_N.exception`.

## Parameters

parameter

`REDSHIFT_1`

parameter

`REDSHIFT_2`

parameter

`REDSHIFT_3`

parameter

`REDSHIFT_4`

parameter

`REDSHIFT_5`

parameter

`REDSHIFT_6`

parameter

`REDSHIFT_7`

parameter

`REDSHIFT_8`

parameter

`REDSHIFT_9`

parameter

`REDSHIFT_10`

parameter

`REDSHIFT_11`

parameter

`REDSHIFT_13`

parameter

`REDSHIFT_14`

parameter

`REDSHIFT_15`

parameter

`REDSHIFT_16`

parameter

`REDSHIFT_17`

parameter

`REDSHIFT_18`

parameter

`REDSHIFT_19`

parameter

`REDSHIFT_29`

parameter

`REDSHIFT_30`

parameter

`REDSHIFT_31`

parameter

`REDSHIFT_20`

parameter

`REDSHIFT_21`

parameter

`REDSHIFT_22`

parameter

`REDSHIFT_23`

parameter

`REDSHIFT_24`

parameter

`REDSHIFT_25`

parameter

`REDSHIFT_26`

parameter

`REDSHIFT_27`

parameter

`REDSHIFT_28`

parameter

`REDSHIFT_32`

parameter

`REDSHIFT_33`

parameter

`REDSHIFT_34`

parameter

`REDSHIFT_35`
