# DruidErrorCode

> Error codes for the Druid connector.

Source: https://docs.tabsdata.com/api/category/errors/error/druiderrorcode

class

```python
class DruidErrorCode(
    DRUID_1 = ErrorDef(ConnInitException, 'DruidDestConn validation failed'),
    DRUID_2 = ErrorDef(ConnInitException, 'DruidDest validation failed'),
    DRUID_3 = ErrorDef(ConnInitException, 'Druid datasource must be 1-128 chars (got {length}): {value!r}'),
    DRUID_4 = ErrorDef(ConnInitException, "Druid datasource may not start with '.' or '_': {value!r}"),
    DRUID_5 = ErrorDef(ConnInitException, "Druid datasource may not contain '/', '\\\\' or null: {value!r}"),
    DRUID_6 = ErrorDef(DruidRuntimeException, 'DruidDest tables/slot count mismatch (tables={tables}, slots={slots})'),
    DRUID_7 = ErrorDef(DruidRuntimeException, 'Druid staging upload failed (datasource={datasource})'),
    DRUID_8 = ErrorDef(DruidRuntimeException, 'Druid ingestion task submission failed (datasource={datasource}, url={url})'),
    DRUID_9 = ErrorDef(DruidRuntimeException, 'Druid ingestion task failed (datasource={datasource}, task_id={task_id}): {reason}'),
    DRUID_10 = ErrorDef(DruidRuntimeException, 'Druid Overlord response malformed (url={url}): {reason}'),
    DRUID_11 = ErrorDef(DruidRuntimeException, 'Druid staging location {kind!r} not supported by this connector'),
    DRUID_12 = ErrorDef(ConnInitException, 'Cannot create S3Location'),
    DRUID_13 = ErrorDef(ConnInitException, 'Cannot create AzBlobLocation'),
    DRUID_14 = ErrorDef(ConnInitException, 'Cannot create GCSLocation'),
    DRUID_15 = ErrorDef(ConnInitException, 'Druid URL must be an http:// or https:// URL: {value!r}'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the Druid connector.

One variant per validation / runtime site. Raise via `DruidErrorCode.DRUID_N.exception`.

## Parameters

parameter

`DRUID_1`

parameter

`DRUID_2`

parameter

`DRUID_3`

parameter

`DRUID_4`

parameter

`DRUID_5`

parameter

`DRUID_6`

parameter

`DRUID_7`

parameter

`DRUID_8`

parameter

`DRUID_9`

parameter

`DRUID_10`

parameter

`DRUID_11`

parameter

`DRUID_12`

parameter

`DRUID_13`

parameter

`DRUID_14`

parameter

`DRUID_15`
