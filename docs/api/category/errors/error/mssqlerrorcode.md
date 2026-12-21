# MssqlErrorCode

> Error codes for the MSSQL connector.

Source: https://docs.tabsdata.com/api/category/errors/error/mssqlerrorcode

class

```python
class MssqlErrorCode(
    MSSQL_1 = ErrorDef(ConnInitException, 'MSSQL connection validation failed'),
    MSSQL_2 = ErrorDef(ConnInitException, 'MSSQLSrc validation failed'),
    MSSQL_3 = ErrorDef(MSSQLValidateException, 'MSSQLSrc.schema_overrides length {overrides} must equal queries length {queries}'),
    MSSQL_4 = ErrorDef(ConnInitException, 'MSSQLDest validation failed'),
    MSSQL_5 = ErrorDef(MSSQLRuntimeException, 'MSSQL source connection failed (uri={uri})'),
    MSSQL_6 = ErrorDef(MSSQLRuntimeException, 'MSSQL query failed (query_index={query_index})'),
    MSSQL_7 = ErrorDef(MSSQLRuntimeException, 'MSSQLDest tables/slot count mismatch (tables={tables}, slots={slots})'),
    MSSQL_8 = ErrorDef(MSSQLRuntimeException, 'MSSQL destination connection failed (uri={uri})'),
    MSSQL_9 = ErrorDef(MSSQLRuntimeException, 'MSSQL write failed (table={table})'),
    MSSQL_10 = ErrorDef(ConnInitException, "MSSQL URI must start with mssql:// (optionally with a +driver suffix) or be a 'key=value' ODBC connection string: {value!r}"),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the MSSQL connector.

One variant per validation / runtime site. Raise via `MssqlErrorCode.MSSQL_N.exception`.

## Parameters

parameter

`MSSQL_1`

parameter

`MSSQL_2`

parameter

`MSSQL_3`

parameter

`MSSQL_4`

parameter

`MSSQL_5`

parameter

`MSSQL_6`

parameter

`MSSQL_7`

parameter

`MSSQL_8`

parameter

`MSSQL_9`

parameter

`MSSQL_10`
