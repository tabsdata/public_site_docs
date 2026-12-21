# OracleErrorCode

> Error codes for the Oracle connector.

Source: https://docs.tabsdata.com/api/category/errors/error/oracleerrorcode

class

```python
class OracleErrorCode(
    ORACLE_1 = ErrorDef(ConnInitException, 'Oracle connection validation failed'),
    ORACLE_2 = ErrorDef(ConnInitException, 'OracleSrc validation failed'),
    ORACLE_3 = ErrorDef(OracleValidateException, 'OracleSrc.schema_overrides length {overrides} must equal queries length {queries}'),
    ORACLE_4 = ErrorDef(ConnInitException, 'OracleDest validation failed'),
    ORACLE_5 = ErrorDef(OracleRuntimeException, 'Oracle source connection failed (uri={uri})'),
    ORACLE_6 = ErrorDef(OracleRuntimeException, 'Oracle query failed (query_index={query_index})'),
    ORACLE_7 = ErrorDef(OracleRuntimeException, 'OracleDest tables/slot count mismatch (tables={tables}, slots={slots})'),
    ORACLE_8 = ErrorDef(OracleRuntimeException, 'Oracle destination connection failed (uri={uri})'),
    ORACLE_9 = ErrorDef(OracleRuntimeException, 'Oracle write failed (table={table})'),
    ORACLE_10 = ErrorDef(ConnInitException, 'Oracle URI must start with oracle:// (optionally with a +driver suffix): {value!r}'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the Oracle connector.

One variant per validation / runtime site. Raise via `OracleErrorCode.ORACLE_N.exception`.

## Parameters

parameter

`ORACLE_1`

parameter

`ORACLE_2`

parameter

`ORACLE_3`

parameter

`ORACLE_4`

parameter

`ORACLE_5`

parameter

`ORACLE_6`

parameter

`ORACLE_7`

parameter

`ORACLE_8`

parameter

`ORACLE_9`

parameter

`ORACLE_10`
