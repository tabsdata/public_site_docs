# GCSErrorCode

> Error codes for the GCS connector.

Source: https://docs.tabsdata.com/api/category/errors/error/gcserrorcode

class

```python
class GCSErrorCode(
    GCS_1 = ErrorDef(ConnInitException, 'GCS connection validation failed'),
    GCS_2 = ErrorDef(ConnInitException, 'GCSSrc validation failed'),
    GCS_3 = ErrorDef(GCSValidateException, 'GCSSrc.format_cfg ({side}-side) cross-field validation failed'),
    GCS_4 = ErrorDef(ConnInitException, 'GCSDest validation failed'),
    GCS_5 = ErrorDef(GCSValidateException, 'GCSDest.format_cfg ({side}-side) cross-field validation failed'),
    GCS_6 = ErrorDef(GCSRuntimeException, 'td_transporter binary not found in the runtime environment.'),
    GCS_7 = ErrorDef(GCSRuntimeException, 'GCS read failed (path={path})'),
    GCS_8 = ErrorDef(GCSRuntimeException, 'GCS write failed (target={target})'),
    GCS_9 = ErrorDef(GCSRuntimeException, 'GCS transporter report invalid (path={path})'),
    GCS_10 = ErrorDef(GCSRuntimeException, 'GCS credential resolution failed: {reason}'),
    GCS_11 = ErrorDef(ConnInitException, 'GCS project must be non-empty'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the GCS connector.

One variant per validation / runtime site. Raise via `GCSErrorCode.GCS_N.exception`.

## Parameters

parameter

`GCS_1`

parameter

`GCS_2`

parameter

`GCS_3`

parameter

`GCS_4`

parameter

`GCS_5`

parameter

`GCS_6`

parameter

`GCS_7`

parameter

`GCS_8`

parameter

`GCS_9`

parameter

`GCS_10`

parameter

`GCS_11`
