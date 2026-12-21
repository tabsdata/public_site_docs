# StarRocksErrorCode

> Error codes for the StarRocks connector.

Source: https://docs.tabsdata.com/api/category/errors/error/starrockserrorcode

class

```python
class StarRocksErrorCode(
    STARROCKS_1 = ErrorDef(ConnInitException, 'StarRocksDestConn validation failed'),
    STARROCKS_2 = ErrorDef(ConnInitException, 'StarRocksDest validation failed'),
    STARROCKS_3 = ErrorDef(StarRocksRuntimeException, 'StarRocksDest tables/slot count mismatch (tables={tables}, slots={slots})'),
    STARROCKS_4 = ErrorDef(StarRocksRuntimeException, 'StarRocks destination connection failed (host={host}, port={port})'),
    STARROCKS_5 = ErrorDef(StarRocksRuntimeException, 'StarRocks write failed (table={table})'),
    STARROCKS_7 = ErrorDef(StarRocksRuntimeException, 'StarRocks staging location type is not supported: {kind}'),
    STARROCKS_8 = ErrorDef(ConnInitException, 'Cannot create S3Location'),
    STARROCKS_9 = ErrorDef(ConnInitException, 'Cannot create AzBlobLocation'),
    STARROCKS_10 = ErrorDef(ConnInitException, 'Cannot create GCSLocation'),
    STARROCKS_11 = ErrorDef(ConnInitException, 'not a valid StarRocks database name (letters, digits and underscores, not starting with a digit): {value!r}'),
    STARROCKS_12 = ErrorDef(StarRocksRuntimeException, 'StarRocks did not finish changing a column type of {table} (state={state}): {msg}'),
    STARROCKS_13 = ErrorDef(ConnInitException, 'StarRocksSrcConn validation failed'),
    STARROCKS_14 = ErrorDef(ConnInitException, 'StarRocksSrc validation failed'),
    STARROCKS_15 = ErrorDef(StarRocksRuntimeException, 'StarRocks source connection failed (host={host}, port={port})'),
    STARROCKS_16 = ErrorDef(StarRocksRuntimeException, 'StarRocks could not export query {query_index} to the staging area'),
    STARROCKS_17 = ErrorDef(StarRocksRuntimeException, "Failed to list or delete the staged parquet under {location}. Check the staging location's bucket or container, credentials and base_path"),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the StarRocks connector.

One variant per validation / runtime site. Raise via `StarRocksErrorCode.STARROCKS_N.exception`.

## Parameters

parameter

`STARROCKS_1`

parameter

`STARROCKS_2`

parameter

`STARROCKS_3`

parameter

`STARROCKS_4`

parameter

`STARROCKS_5`

parameter

`STARROCKS_7`

parameter

`STARROCKS_8`

parameter

`STARROCKS_9`

parameter

`STARROCKS_10`

parameter

`STARROCKS_11`

parameter

`STARROCKS_12`

parameter

`STARROCKS_13`

parameter

`STARROCKS_14`

parameter

`STARROCKS_15`

parameter

`STARROCKS_16`

parameter

`STARROCKS_17`
