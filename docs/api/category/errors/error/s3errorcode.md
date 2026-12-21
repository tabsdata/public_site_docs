# S3ErrorCode

> Error codes for the S3 connector.

Source: https://docs.tabsdata.com/api/category/errors/error/s3errorcode

class

```python
class S3ErrorCode(
    S3_1 = ErrorDef(ConnInitException, 'S3 connection validation failed'),
    S3_2 = ErrorDef(ConnInitException, 'S3Src validation failed'),
    S3_3 = ErrorDef(S3ValidateException, 'S3Src.format_cfg ({side}-side) cross-field validation failed'),
    S3_4 = ErrorDef(ConnInitException, 'S3Dest validation failed'),
    S3_5 = ErrorDef(S3ValidateException, 'S3Dest.format_cfg ({side}-side) cross-field validation failed'),
    S3_6 = ErrorDef(S3RuntimeException, 'td_transporter binary not found in the runtime environment.'),
    S3_7 = ErrorDef(S3RuntimeException, 'S3 read failed (path={path})'),
    S3_8 = ErrorDef(S3RuntimeException, 'S3 write failed (target={target})'),
    S3_9 = ErrorDef(S3RuntimeException, 'S3 transporter report invalid (path={path})'),
    S3_10 = ErrorDef(S3RuntimeException, 'S3 credential resolution failed: {reason}'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the S3 connector.

One variant per validation / runtime site. Raise via `S3ErrorCode.S3_N.exception`.

## Parameters

parameter

`S3_1`

parameter

`S3_2`

parameter

`S3_3`

parameter

`S3_4`

parameter

`S3_5`

parameter

`S3_6`

parameter

`S3_7`

parameter

`S3_8`

parameter

`S3_9`

parameter

`S3_10`
