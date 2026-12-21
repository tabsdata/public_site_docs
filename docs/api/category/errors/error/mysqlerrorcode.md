# MysqlErrorCode

> Error codes for the MySQL connector.

Source: https://docs.tabsdata.com/api/category/errors/error/mysqlerrorcode

class

```python
class MysqlErrorCode(
    MYSQL_1 = ErrorDef(ConnInitException, 'MySQL connection validation failed'),
    MYSQL_2 = ErrorDef(ConnInitException, 'MySQLSrc validation failed'),
    MYSQL_3 = ErrorDef(MySQLValidateException, 'MySQLSrc.schema_overrides length {overrides} must equal queries length {queries}'),
    MYSQL_4 = ErrorDef(ConnInitException, 'MySQLDest validation failed'),
    MYSQL_5 = ErrorDef(MySQLRuntimeException, 'MySQL source connection failed (uri={uri})'),
    MYSQL_6 = ErrorDef(MySQLRuntimeException, 'MySQL query failed (query_index={query_index})'),
    MYSQL_7 = ErrorDef(MySQLRuntimeException, 'MySQLDest tables/slot count mismatch (tables={tables}, slots={slots})'),
    MYSQL_8 = ErrorDef(MySQLRuntimeException, 'MySQL destination connection failed (uri={uri})'),
    MYSQL_9 = ErrorDef(MySQLRuntimeException, 'MySQL write failed (table={table})'),
    MYSQL_10 = ErrorDef(ConnInitException, 'MySQLCdcStreamSrcConn validation failed'),
    MYSQL_11 = ErrorDef(ConnInitException, 'MySQLCdcStreamSrc validation failed'),
    MYSQL_12 = ErrorDef(ConnInitException, 'Cannot create GtidPosition'),
    MYSQL_13 = ErrorDef(ConnInitException, 'Cannot create BinlogPosition'),
    MYSQL_14 = ErrorDef(MySQLRuntimeException, 'MySQL binlog stream init failed (start_from={start_from!r})'),
    MYSQL_15 = ErrorDef(MySQLRuntimeException, 'MySQL binlog stream: no binary logs available for {position!r}'),
    MYSQL_16 = ErrorDef(MySQLRuntimeException, 'MySQL binlog event: column without a name in {table!r}'),
    MYSQL_17 = ErrorDef(MySQLRuntimeException, 'MySQL binlog offset type mismatch (got {actual!r})'),
    MYSQL_18 = ErrorDef(ConnInitException, 'Cannot create TimestampPosition'),
    MYSQL_19 = ErrorDef(ConnInitException, 'MySQL URI must start with mysql:// or mariadb:// (optionally with a +driver suffix): {value!r}'),
    MYSQL_20 = ErrorDef(MySQLRuntimeException, 'An initial load needs GTIDs to mark where change capture resumes, but the server reports gtid_mode={mode!r}. Enable GTIDs, or start from a position other than start_from="full"'),
    MYSQL_21 = ErrorDef(MySQLRuntimeException, 'An initial load could not take the global read lock that pins the snapshot to a binlog position: {reason}. A lock refused for want of privilege is not this failure (the load then reads the changes made while it runs and deduplicates them instead), so resolve the cause and run the load again'),
    MYSQL_22 = ErrorDef(MySQLRuntimeException, 'The server purged binary logs holding transactions the stream has not read, so the changes in them are lost to it (purged {purged!r}, consumed {consumed!r}). Run the initial load again'),
    MYSQL_23 = ErrorDef(MySQLRuntimeException, 'The stream has consumed transactions this server never executed (consumed {consumed!r}, executed {executed!r}): it is another server, or one restored to an earlier point. Run the initial load again'),
    MYSQL_24 = ErrorDef(MySQLRuntimeException, 'The stream state holds an offset this connector cannot read (it needs a gtid string and a source string or null): {state!r}. Run the initial load again'),
    MYSQL_25 = ErrorDef(MySQLRuntimeException, "Transaction {gtid!r} comes from source {actual!r}, but the stream reads source {recorded!r}. A stream follows one source server: switching to another (a failover) or being fed by several is not supported, since the new source's changes would be dropped as already published. Do not run the initial load again on this stream, which would drop them too: start the stream again as a new function"),
    MYSQL_26 = ErrorDef(MySQLRuntimeException, 'The server applies replicated transactions in parallel (replica_parallel_workers {workers}) without keeping their commit order (replica_preserve_commit_order {preserved}), so its binlog may hold a transaction before an earlier one of the same source, which would be dropped as already published. Set replica_preserve_commit_order to ON'),
    MYSQL_27 = ErrorDef(MySQLRuntimeException, "The server's binlog cannot be streamed as it is set up ({settings}): the stream needs log_bin ON, binlog_format ROW, binlog_row_image FULL and gtid_mode ON"),
    MYSQL_28 = ErrorDef(MySQLRuntimeException, 'The server is a replica that does not write what it replicates to its own binlog (log_replica_updates {logged}), so the stream would see none of the changes made on its source. Set log_replica_updates to ON, or stream from the source'),
    MYSQL_29 = ErrorDef(MySQLRuntimeException, 'The start timestamp {timestamp} is before the oldest retained binlog, which begins at {retained}; the changes in between were purged and cannot be streamed. Start from a later timestamp, from head, or with an initial load'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the MySQL connector.

One variant per validation / runtime site (batch and CDC). Raise via `MysqlErrorCode.MYSQL_N.exception`.

## Parameters

parameter

`MYSQL_1`

parameter

`MYSQL_2`

parameter

`MYSQL_3`

parameter

`MYSQL_4`

parameter

`MYSQL_5`

parameter

`MYSQL_6`

parameter

`MYSQL_7`

parameter

`MYSQL_8`

parameter

`MYSQL_9`

parameter

`MYSQL_10`

parameter

`MYSQL_11`

parameter

`MYSQL_12`

parameter

`MYSQL_13`

parameter

`MYSQL_14`

parameter

`MYSQL_15`

parameter

`MYSQL_16`

parameter

`MYSQL_17`

parameter

`MYSQL_18`

parameter

`MYSQL_19`

parameter

`MYSQL_20`

parameter

`MYSQL_21`

parameter

`MYSQL_22`

parameter

`MYSQL_23`

parameter

`MYSQL_24`

parameter

`MYSQL_25`

parameter

`MYSQL_26`

parameter

`MYSQL_27`

parameter

`MYSQL_28`

parameter

`MYSQL_29`
