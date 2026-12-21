# PostgresErrorCode

> Error codes for the Postgres connector.

Source: https://docs.tabsdata.com/api/category/errors/error/postgreserrorcode

class

```python
class PostgresErrorCode(
    POSTGRES_1 = ErrorDef(ConnInitException, 'Postgres connection validation failed'),
    POSTGRES_2 = ErrorDef(ConnInitException, 'PostgresSrc validation failed'),
    POSTGRES_3 = ErrorDef(PostgresValidateException, 'PostgresSrc.schema_overrides length {overrides} must equal queries length {queries}'),
    POSTGRES_4 = ErrorDef(ConnInitException, 'PostgresDest validation failed'),
    POSTGRES_5 = ErrorDef(PostgresRuntimeException, 'Postgres source connection failed (uri={uri})'),
    POSTGRES_6 = ErrorDef(PostgresRuntimeException, 'Postgres query failed (query_index={query_index})'),
    POSTGRES_7 = ErrorDef(PostgresRuntimeException, 'PostgresDest tables/slot count mismatch (tables={tables}, slots={slots})'),
    POSTGRES_8 = ErrorDef(PostgresRuntimeException, 'Postgres destination connection failed (uri={uri})'),
    POSTGRES_9 = ErrorDef(PostgresRuntimeException, 'Postgres write failed (table={table})'),
    POSTGRES_10 = ErrorDef(ConnInitException, 'PostgresCdcStreamSrcConn validation failed'),
    POSTGRES_11 = ErrorDef(ConnInitException, 'PostgresCdcStreamSrc validation failed'),
    POSTGRES_12 = ErrorDef(ConnInitException, 'Cannot create LsnPosition'),
    POSTGRES_13 = ErrorDef(PostgresRuntimeException, 'Postgres wal2json stream init failed (start_from={start_from!r})'),
    POSTGRES_14 = ErrorDef(PostgresRuntimeException, 'Postgres replication stream: cannot resolve {position!r} -- is wal_level=logical and a replication slot available?'),
    POSTGRES_15 = ErrorDef(PostgresRuntimeException, 'Postgres wal2json event: column without a name or type in {payload!r}'),
    POSTGRES_16 = ErrorDef(PostgresRuntimeException, 'Postgres wal2json offset type mismatch (got {actual!r})'),
    POSTGRES_17 = ErrorDef(PostgresRuntimeException, 'Postgres wal2json: unsupported format-version {version!r} (expected 1 or 2)'),
    POSTGRES_18 = ErrorDef(PostgresRuntimeException, 'Postgres wal2json: pending transaction never committed (xid={xid!r}); slot may be stuck'),
    POSTGRES_19 = ErrorDef(ConnInitException, 'Postgres URI must start with postgres:// or postgresql:// (optionally with a +driver suffix): {value!r}'),
    POSTGRES_20 = ErrorDef(PostgresRuntimeException, 'Table {schema}.{table} has large text columns {columns} but its REPLICA IDENTITY is not FULL, so an UPDATE that does not modify one of them delivers that column as null. Set REPLICA IDENTITY FULL on the table, or set postgres.cdc.unchanged_large_text_as_null to true to accept the nulls'),
    POSTGRES_22 = ErrorDef(PostgresRuntimeException, 'Replication slot {slot!r} does not exist. An initial load reusing a slot leaves it to whoever provisioned it, and it must exist before the load starts or the changes made during the load are not retained. Create the slot, or set replication_slot_behavior to create'),
    POSTGRES_23 = ErrorDef(PostgresRuntimeException, "Replication slot {slot!r} does not exist, so the WAL after the stream's position {lsn} was not retained for it and the changes in it are lost to this stream. Recreate the slot and run the initial load again"),
    POSTGRES_24 = ErrorDef(PostgresRuntimeException, "Replication slot {slot!r} is invalidated (wal_status lost): the server removed WAL it needed after the stream's position {lsn}, so the changes in it are lost to this stream. Recreate the slot and run the initial load again"),
    POSTGRES_25 = ErrorDef(PostgresRuntimeException, "Replication slot {slot!r} has confirmed LSN {confirmed}, past the stream's position {lsn}, so the server would resume after the WAL in between. This is almost never lost data: while a stream runs, the replication client moves the slot on by itself over WAL that holds nothing for the stream, and a stream that ends before recording how far that went (a killed process, a dropped connection) leaves this difference behind. It is lost data only if something else moved the slot while the stream was stopped: another consumer read from it, it was advanced by hand, or it was dropped and created again. If you are sure nothing did, set 'postgres.cdc.accept_gap' to {gap!r} in src_cfg and start the stream again: it resumes at {confirmed}, and the setting accepts this gap only. Otherwise, run the initial load again"),
    POSTGRES_26 = ErrorDef(PostgresRuntimeException, "The server's WAL ends at LSN {current}, before the stream's position {lsn}: the server was restored to an earlier point, and the changes the stream delivered after it no longer exist there. Run the initial load again"),
    POSTGRES_27 = ErrorDef(PostgresRuntimeException, "The stream's position was read from database cluster {recorded}, but the server is cluster {actual}, where that position means nothing. Run the initial load again"),
    POSTGRES_28 = ErrorDef(PostgresRuntimeException, "The stream's position {lsn} is on timeline {recorded}, which the server's timeline {actual} left {where}: the WAL the stream read past that point is not in the server's history. Run the initial load again"),
    POSTGRES_29 = ErrorDef(PostgresRuntimeException, 'The stream state holds an offset this connector cannot read (it needs lsn, system_identifier and timeline): {state!r}. Run the initial load again'),
    POSTGRES_30 = ErrorDef(PostgresRuntimeException, 'wal2json sent transaction {xid!r} without its commit position, which every row of the transaction is positioned by. The include-lsn option needs wal2json 2.0 or later'),
    POSTGRES_31 = ErrorDef(PostgresRuntimeException, 'Table {schema}.{table} has no replica identity to log its rows by, so wal2json would drop its updates and deletes with only a warning in the server log. Give it a primary key that is not DEFERRABLE, or set REPLICA IDENTITY FULL or USING INDEX on a unique index'),
    POSTGRES_32 = ErrorDef(PostgresRuntimeException, 'Replication slot {slot!r} is still held by another connection after {timeout:.0f}s ({reason}): another stream reads it, or a previous one has not let it go'),
    POSTGRES_33 = ErrorDef(PostgresValidateException, "postgres.cdc.accept_gap is {value!r}, but it takes the gap a POSTGRES_25 failure names, as '<stream position>-<slot position>' (for example '0/7173FE8-0/7175C90')"),
    POSTGRES_34 = ErrorDef(PostgresRuntimeException, "A {action!r} message arrived at WAL position {lsn} before its transaction's BEGIN; the stream cannot time it and stops"),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the Postgres connector.

One variant per validation / runtime site (batch and CDC). Raise via `PostgresErrorCode.POSTGRES_N.exception`.

## Parameters

parameter

`POSTGRES_1`

parameter

`POSTGRES_2`

parameter

`POSTGRES_3`

parameter

`POSTGRES_4`

parameter

`POSTGRES_5`

parameter

`POSTGRES_6`

parameter

`POSTGRES_7`

parameter

`POSTGRES_8`

parameter

`POSTGRES_9`

parameter

`POSTGRES_10`

parameter

`POSTGRES_11`

parameter

`POSTGRES_12`

parameter

`POSTGRES_13`

parameter

`POSTGRES_14`

parameter

`POSTGRES_15`

parameter

`POSTGRES_16`

parameter

`POSTGRES_17`

parameter

`POSTGRES_18`

parameter

`POSTGRES_19`

parameter

`POSTGRES_20`

parameter

`POSTGRES_22`

parameter

`POSTGRES_23`

parameter

`POSTGRES_24`

parameter

`POSTGRES_25`

parameter

`POSTGRES_26`

parameter

`POSTGRES_27`

parameter

`POSTGRES_28`

parameter

`POSTGRES_29`

parameter

`POSTGRES_30`

parameter

`POSTGRES_31`

parameter

`POSTGRES_32`

parameter

`POSTGRES_33`

parameter

`POSTGRES_34`
