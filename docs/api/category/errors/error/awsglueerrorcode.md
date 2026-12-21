# AwsGlueErrorCode

> Error codes for the AWS Glue connector.

Source: https://docs.tabsdata.com/api/category/errors/error/awsglueerrorcode

class

```python
class AwsGlueErrorCode(
    AWSGLUE_1 = ErrorDef(ConnInitException, 'AwsGlueDestConn validation failed'),
    AWSGLUE_2 = ErrorDef(ConnInitException, 'AwsGlueDest validation failed'),
    AWSGLUE_3 = ErrorDef(ConnInitException, 'not a valid AWS Glue database name (1-255 chars, lowercase letters, digits and underscores): {value!r}'),
    AWSGLUE_4 = ErrorDef(ConnInitException, 'not a valid AWS Glue table name (`table` or `database.table`, each part 1-255 chars, lowercase letters, digits and underscores): {value!r}'),
    AWSGLUE_5 = ErrorDef(ConnInitException, 'not a valid AWS account id (12 digits): {value!r}'),
    AWSGLUE_6 = ErrorDef(AwsGlueRuntimeException, 'AwsGlueDest tables/slot count mismatch (tables={tables}, slots={slots})'),
    AWSGLUE_7 = ErrorDef(AwsGlueRuntimeException, 'AWS Glue credential resolution failed: {reason}'),
    AWSGLUE_8 = ErrorDef(AwsGlueRuntimeException, 'AwsGlueDest table {table!r} names no database and the connection has no default database'),
    AWSGLUE_9 = ErrorDef(AwsGlueRuntimeException, 'AWS Glue database {database!r} does not exist; AwsGlueDest creates tables, not databases'),
    AWSGLUE_10 = ErrorDef(AwsGlueRuntimeException, 'AWS Glue table {table} is not an Iceberg table'),
    AWSGLUE_11 = ErrorDef(AwsGlueRuntimeException, 'AWS Glue table {table} is partitioned; AwsGlueDest writes unpartitioned tables only'),
    AWSGLUE_12 = ErrorDef(AwsGlueRuntimeException, 'column {column!r} has type {dtype}, which an Iceberg table cannot hold; cast it in the function'),
    AWSGLUE_13 = ErrorDef(AwsGlueRuntimeException, 'AWS Glue table {table} requires columns the batch lacks: {columns}'),
    AWSGLUE_14 = ErrorDef(AwsGlueRuntimeException, 'AWS Glue table {table} is located at {location}, which is not in S3'),
    AWSGLUE_15 = ErrorDef(AwsGlueRuntimeException, 'AWS Glue write failed (table={table})'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the AWS Glue connector.

One variant per validation / runtime site. Raise via `AwsGlueErrorCode.AWSGLUE_N.exception`.

## Parameters

parameter

`AWSGLUE_1`

parameter

`AWSGLUE_2`

parameter

`AWSGLUE_3`

parameter

`AWSGLUE_4`

parameter

`AWSGLUE_5`

parameter

`AWSGLUE_6`

parameter

`AWSGLUE_7`

parameter

`AWSGLUE_8`

parameter

`AWSGLUE_9`

parameter

`AWSGLUE_10`

parameter

`AWSGLUE_11`

parameter

`AWSGLUE_12`

parameter

`AWSGLUE_13`

parameter

`AWSGLUE_14`

parameter

`AWSGLUE_15`
