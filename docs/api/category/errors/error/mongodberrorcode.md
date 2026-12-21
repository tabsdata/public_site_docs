# MongoDBErrorCode

> Error codes for the MongoDB connector.

Source: https://docs.tabsdata.com/api/category/errors/error/mongodberrorcode

class

```python
class MongoDBErrorCode(
    MONGODB_1 = ErrorDef(ConnInitException, 'MongoDBDestConn validation failed'),
    MONGODB_2 = ErrorDef(ConnInitException, 'MongoDBDest validation failed'),
    MONGODB_4 = ErrorDef(ConnInitException, 'MongoDB collection name must be non-empty'),
    MONGODB_5 = ErrorDef(ConnInitException, 'MongoDB field name must be non-empty'),
    MONGODB_6 = ErrorDef(ConnInitException, 'MongoDB URI must start with mongodb:// or mongodb+srv://: {value!r}'),
    MONGODB_10 = ErrorDef(ConnInitException, 'MongoDB collection name exceeds {max} bytes: {value!r}'),
    MONGODB_11 = ErrorDef(ConnInitException, 'MongoDB collection name may not contain null: {value!r}'),
    MONGODB_12 = ErrorDef(ConnInitException, "MongoDB collection name may not contain '$': {value!r}"),
    MONGODB_13 = ErrorDef(ConnInitException, "MongoDB collection name may not start with 'system.': {value!r}"),
    MONGODB_14 = ErrorDef(ConnInitException, 'MongoDB field name may not contain null: {value!r}'),
    MONGODB_15 = ErrorDef(ConnInitException, "MongoDB field name may not contain '.': {value!r}"),
    MONGODB_16 = ErrorDef(ConnInitException, "MongoDB field name may not start with '$': {value!r}"),
    MONGODB_17 = ErrorDef(MongoDBValidateException, 'MongoDBDest.docs_per_trx must be > 0, got {docs_per_trx}'),
    MONGODB_18 = ErrorDef(MongoDBRuntimeException, 'MongoDBDest collections/slot count mismatch (collections={collections}, slots={slots})'),
    MONGODB_19 = ErrorDef(MongoDBRuntimeException, 'MongoDB destination connection failed'),
    MONGODB_20 = ErrorDef(MongoDBRuntimeException, 'MongoDB write failed (collection={collection!r})'),
    MONGODB_21 = ErrorDef(MongoDBRuntimeException, 'MongoDBDest id_field {id_field!r} is missing from a document in collection {collection!r}'),
    MONGODB_22 = ErrorDef(MongoDBRuntimeException, 'MongoDBDest collection name {value!r} must be a fully-qualified <database>.<collection> when used as a write target'),
    MONGODB_23 = ErrorDef(MongoDBRuntimeException, 'Cannot Create MongoIndex'),
    MONGODB_24 = ErrorDef(MongoDBRuntimeException, 'Cannot Create MongoValidator'),
    MONGODB_25 = ErrorDef(MongoDBRuntimeException, 'Cannot Create MongoDBEntity'),
    MONGODB_26 = ErrorDef(MongoDBRuntimeException, 'Cannot Create MongoDBConnMetaModel'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the MongoDB connector.

One variant per validation / runtime site. Raise via `MongoDBErrorCode.MONGODB_N.exception`.

## Parameters

parameter

`MONGODB_1`

parameter

`MONGODB_2`

parameter

`MONGODB_4`

parameter

`MONGODB_5`

parameter

`MONGODB_6`

parameter

`MONGODB_10`

parameter

`MONGODB_11`

parameter

`MONGODB_12`

parameter

`MONGODB_13`

parameter

`MONGODB_14`

parameter

`MONGODB_15`

parameter

`MONGODB_16`

parameter

`MONGODB_17`

parameter

`MONGODB_18`

parameter

`MONGODB_19`

parameter

`MONGODB_20`

parameter

`MONGODB_21`

parameter

`MONGODB_22`

parameter

`MONGODB_23`

parameter

`MONGODB_24`

parameter

`MONGODB_25`

parameter

`MONGODB_26`
