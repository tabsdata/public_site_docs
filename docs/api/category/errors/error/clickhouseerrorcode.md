# ClickHouseErrorCode

> Error codes for the ClickHouse connector.

Source: https://docs.tabsdata.com/api/category/errors/error/clickhouseerrorcode

class

```python
class ClickHouseErrorCode(
    CLICKHOUSE_1 = ErrorDef(ConnInitException, 'ClickHouseDestConn validation failed'),
    CLICKHOUSE_2 = ErrorDef(ConnInitException, 'ClickHouseDest validation failed'),
    CLICKHOUSE_3 = ErrorDef(ClickHouseValidateException, 'ClickHouseDest.tables must be non-empty'),
    CLICKHOUSE_4 = ErrorDef(ClickHouseRuntimeException, 'ClickHouseDest tables/slot count mismatch (tables={tables}, slots={slots})'),
    CLICKHOUSE_5 = ErrorDef(ClickHouseRuntimeException, 'ClickHouse destination connection failed (host={host})'),
    CLICKHOUSE_6 = ErrorDef(ClickHouseRuntimeException, 'ClickHouse bulk load failed (table={table})'),
    CLICKHOUSE_7 = ErrorDef(ClickHouseRuntimeException, 'Unsupported ClickHouse staging type: {staging}'),
    CLICKHOUSE_8 = ErrorDef(ConnInitException, 'Cannot create S3Location'),
    CLICKHOUSE_9 = ErrorDef(ConnInitException, 'Cannot create AzBlobLocation'),
    CLICKHOUSE_10 = ErrorDef(ConnInitException, 'Cannot create GCSLocation'),
    CLICKHOUSE_11 = ErrorDef(ConnInitException, 'not a valid ClickHouse database name (letters, digits and underscores, not starting with a digit): {value!r}'),
    CLICKHOUSE_12 = ErrorDef(ClickHouseValidateException, "GCSLocation.cfg cannot set {key!r}: ClickHouse reads GCS staging through Google's own S3-compatible endpoint, so a custom endpoint would write the parquet where ClickHouse cannot read it"),
    CLICKHOUSE_13 = ErrorDef(ClickHouseRuntimeException, "if_table_exists='replace' needs a database with the Atomic, Shared or Replicated engine, to exchange tables; database {database!r} uses {engine!r}"),
    CLICKHOUSE_14 = ErrorDef(ConnInitException, 'ClickHouseSrcConn validation failed'),
    CLICKHOUSE_15 = ErrorDef(ConnInitException, 'ClickHouseSrc validation failed'),
    CLICKHOUSE_16 = ErrorDef(ClickHouseRuntimeException, 'ClickHouse source connection failed (host={host})'),
    CLICKHOUSE_17 = ErrorDef(ClickHouseRuntimeException, 'ClickHouse could not export query {query_index} to the staging area'),
    CLICKHOUSE_18 = ErrorDef(ClickHouseValidateException, '{conn}.conn_cfg key {key!r} names no library the connector forwards configuration to; a key starts with {prefix!r}'),
    CLICKHOUSE_19 = ErrorDef(ClickHouseValidateException, '{conn}.conn_cfg key {key!r} cannot be set: the connector sets it itself'),
    CLICKHOUSE_20 = ErrorDef(ClickHouseRuntimeException, "Failed to list or delete the staged parquet under {location}. Check the staging location's bucket or container, credentials and base_path"),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the ClickHouse connector.

One variant per validation / runtime site. Raise via `ClickHouseErrorCode.CLICKHOUSE_N.exception`.

## Parameters

parameter

`CLICKHOUSE_1`

parameter

`CLICKHOUSE_2`

parameter

`CLICKHOUSE_3`

parameter

`CLICKHOUSE_4`

parameter

`CLICKHOUSE_5`

parameter

`CLICKHOUSE_6`

parameter

`CLICKHOUSE_7`

parameter

`CLICKHOUSE_8`

parameter

`CLICKHOUSE_9`

parameter

`CLICKHOUSE_10`

parameter

`CLICKHOUSE_11`

parameter

`CLICKHOUSE_12`

parameter

`CLICKHOUSE_13`

parameter

`CLICKHOUSE_14`

parameter

`CLICKHOUSE_15`

parameter

`CLICKHOUSE_16`

parameter

`CLICKHOUSE_17`

parameter

`CLICKHOUSE_18`

parameter

`CLICKHOUSE_19`

parameter

`CLICKHOUSE_20`
