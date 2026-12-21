# LocalFileErrorCode

> Error codes for the LocalFile connector.

Source: https://docs.tabsdata.com/api/category/errors/error/localfileerrorcode

class

```python
class LocalFileErrorCode(
    LOCALFILE_1 = ErrorDef(ConnInitException, 'LocalFile connection validation failed'),
    LOCALFILE_2 = ErrorDef(ConnInitException, 'LocalFileSrc validation failed'),
    LOCALFILE_3 = ErrorDef(LocalFileValidateException, 'LocalFileSrc.format_cfg cross-field validation failed'),
    LOCALFILE_4 = ErrorDef(ConnInitException, 'LocalFileDest validation failed'),
    LOCALFILE_5 = ErrorDef(LocalFileValidateException, 'LocalFileDest.format_cfg cross-field validation failed'),
    LOCALFILE_6 = ErrorDef(LocalFileRuntimeException, 'td_transporter binary not found in the runtime environment.'),
    LOCALFILE_7 = ErrorDef(LocalFileRuntimeException, 'LocalFile read failed (path={path})'),
    LOCALFILE_8 = ErrorDef(LocalFileRuntimeException, 'LocalFile write failed (target={target})'),
    LOCALFILE_9 = ErrorDef(LocalFileRuntimeException, 'LocalFile transporter report invalid (path={path})'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the LocalFile connector.

One variant per validation / runtime site. Raise via `LocalFileErrorCode.LOCALFILE_N.exception`.

## Parameters

parameter

`LOCALFILE_1`

parameter

`LOCALFILE_2`

parameter

`LOCALFILE_3`

parameter

`LOCALFILE_4`

parameter

`LOCALFILE_5`

parameter

`LOCALFILE_6`

parameter

`LOCALFILE_7`

parameter

`LOCALFILE_8`

parameter

`LOCALFILE_9`
