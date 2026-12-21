# DevErrorCode

> Error codes for the Development connectors.

Source: https://docs.tabsdata.com/api/category/errors/error/deverrorcode

class

```python
class DevErrorCode(
    DEV_1 = ErrorDef(ConnInitException, 'DataGenSrcConn validation failed'),
    DEV_2 = ErrorDef(ConnInitException, 'DataGenSrc validation failed'),
    DEV_3 = ErrorDef(ConnInitException, 'TrashDestConn validation failed'),
    DEV_4 = ErrorDef(ConnInitException, 'TrashDest validation failed'),
    DEV_5 = ErrorDef(DevValidateException, 'Data expects a polars or pandas DataFrame (got {type})'),
    DEV_6 = ErrorDef(DevValidateException, 'Data.chunk_size must be a positive integer (got {value})'),
    DEV_7 = ErrorDef(DevValidateException, 'DataGenSrc data is {size} bytes as base64 parquet, over the {limit} byte budget'),
    DEV_8 = ErrorDef(DevRuntimeException, 'DataGenSrc read failed (slot={slot})'),
    DEV_9 = ErrorDef(ConnInitException, 'DevFrameDestConn validation failed'),
    DEV_10 = ErrorDef(ConnInitException, 'DevFrameDest validation failed'),
    DEV_11 = ErrorDef(DevValidateException, 'DevFrameDest.outputs must be a positive integer (got {value})'),
    DEV_12 = ErrorDef(DevRuntimeException, 'DevFrameDest could not write its report to {path}'),
    DEV_13 = ErrorDef(ConnInitException, 'DevFrameSrcConn validation failed'),
    DEV_14 = ErrorDef(ConnInitException, 'DevFrameSrc validation failed'),
    DEV_15 = ErrorDef(DevValidateException, 'DevFrameSrc data is {size} bytes as base64 parquet, over the {limit} byte budget'),
    DEV_16 = ErrorDef(DevRuntimeException, 'DevFrameSrc read failed (slot={slot})'),
    DEV_17 = ErrorDef(ConnInitException, 'DevStreamSrcConn validation failed'),
    DEV_18 = ErrorDef(ConnInitException, 'DevStreamSrc validation failed'),
    DEV_19 = ErrorDef(DevValidateException, 'DevStreamSrc needs at least one row and a positive interval (got rows={rows}, interval_secs={interval_secs})'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the Development connectors.

One variant per validation / runtime site. Raise via `DevErrorCode.DEV_N.exception`.

## Parameters

parameter

`DEV_1`

parameter

`DEV_2`

parameter

`DEV_3`

parameter

`DEV_4`

parameter

`DEV_5`

parameter

`DEV_6`

parameter

`DEV_7`

parameter

`DEV_8`

parameter

`DEV_9`

parameter

`DEV_10`

parameter

`DEV_11`

parameter

`DEV_12`

parameter

`DEV_13`

parameter

`DEV_14`

parameter

`DEV_15`

parameter

`DEV_16`

parameter

`DEV_17`

parameter

`DEV_18`

parameter

`DEV_19`
