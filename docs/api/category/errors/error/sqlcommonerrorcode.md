# SqlCommonErrorCode

> Error codes for the shared SQL machinery.

Source: https://docs.tabsdata.com/api/category/errors/error/sqlcommonerrorcode

class

```python
class SqlCommonErrorCode(
    SQL_COMMON_1 = ErrorDef(SqlCommonRuntimeException, "Unknown SQL engine {engine!r}; the connector's defaults list it but the factory has no implementation for it"),
    SQL_COMMON_2 = ErrorDef(SqlCommonRuntimeException, 'Cannot create SQLEntity'),
    SQL_COMMON_3 = ErrorDef(SqlCommonRuntimeException, 'Cannot create SQLConnMetaModel'),
    SQL_COMMON_4 = ErrorDef(ConnInitException, 'MergeCfg validation failed'),
    SQL_COMMON_5 = ErrorDef(SqlCommonValidateException, 'MergeCfg.on must name at least one key column: it is what incoming rows are matched by'),
    SQL_COMMON_6 = ErrorDef(SqlCommonValidateException, "MergeCfg.op_column={column!r} is also named in on; a key is what rows are matched by, so it cannot double as the row's i/u/d marker"),
    SQL_COMMON_7 = ErrorDef(SqlCommonValidateException, "The destination's watermark_column={column!r} is also named in MergeCfg.on; a key is what rows are matched by, so it cannot double as the row's watermark"),
    SQL_COMMON_8 = ErrorDef(SqlCommonValidateException, "The destination's watermark_column={column!r} is also the MergeCfg.op_column; the marker says what to do with a row and is never written, so it cannot double as the watermark the target is stamped with"),
    SQL_COMMON_9 = ErrorDef(SqlCommonRuntimeException, "The batch merging onto {table} loads or truncates the table, which this destination cannot apply: its rows replace the target's, and merging them would keep rows the source no longer has"),
    SQL_COMMON_10 = ErrorDef(SqlCommonRuntimeException, 'The batch for {table} does not match it and schema_evolution={evolution!r} does not allow the change: {changes}'),
    SQL_COMMON_11 = ErrorDef(SqlCommonValidateException, '{destination} does not support {written}: {reason}'),
    SQL_COMMON_12 = ErrorDef(SqlCommonValidateException, 'initial_values cannot name {name!r}: the connector binds it to the snapshot time of the run'),
    SQL_COMMON_13 = ErrorDef(SqlCommonValidateException, 'Query {index} binds {names}, which initial_values does not give a value for'),
    SQL_COMMON_14 = ErrorDef(SqlCommonRuntimeException, 'The value of :{name} is {value!r}, which a query cannot bind: a bind value is a string, a finite number or a boolean'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the shared SQL machinery.

One variant per failure site. Raise via `SqlCommonErrorCode.SQL_COMMON_N.exception`.

## Parameters

parameter

`SQL_COMMON_1`

parameter

`SQL_COMMON_2`

parameter

`SQL_COMMON_3`

parameter

`SQL_COMMON_4`

parameter

`SQL_COMMON_5`

parameter

`SQL_COMMON_6`

parameter

`SQL_COMMON_7`

parameter

`SQL_COMMON_8`

parameter

`SQL_COMMON_9`

parameter

`SQL_COMMON_10`

parameter

`SQL_COMMON_11`

parameter

`SQL_COMMON_12`

parameter

`SQL_COMMON_13`

parameter

`SQL_COMMON_14`
