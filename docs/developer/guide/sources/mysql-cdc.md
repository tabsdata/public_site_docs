# MySQL CDC Source

> Reference for the Tabsdata MySQL CDC stream source: prerequisites, the full load, change rows, and the connection.

Source: https://docs.tabsdata.com/developer/guide/sources/mysql-cdc

The MySQL CDC connector lets Tabsdata capture the changes made to MySQL tables (inserts, updates, deletes and truncates) as they are committed and publish them into Tabsdata tables.

The `MySQLCdcStreamSrc` connector can be used by a [stream publisher](https://docs.tabsdata.com/developer/guide/functions/stream-publishers) function to follow the MySQL binary log (binlog) as a replica would. The stream publisher writes every captured change into a Tabsdata table.

stream\_orders\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.mysql import MySQLCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=MySQLCdcStreamSrc(
        tables=["sales.orders"],
        start_from="tail",
    ),
    batch_max_secs=60,
    output_tables=["orders_changes"],
)
def stream_orders_changes(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

Unlike `MySQLSrc`, which runs queries on a trigger, a CDC source runs continuously. Registering the stream publisher starts a long-lived worker that keeps reading the binlog until the function is disabled or deleted.

With `start_from="full"`, the stream starts with a full load. It takes a consistent snapshot of the tracked tables. It then switches to change capture from the exact point of that snapshot, with no gaps and no duplicates when the global read lock is taken. Where the server refuses the lock, the limits in [Full load without the global read lock](#full-load-without-the-global-read-lock) apply. The full load and the change capture are one stream publisher. There is nothing to reconcile between them.

## Prerequisites

-   The server's binlog is set up for row-based capture: `log_bin = ON`, `binlog_format = ROW`, `binlog_row_image = FULL` and `gtid_mode = ON`. The stream checks these at start and refuses a server that does not have them.
-   The connecting user holds the replication privileges a binlog reader needs (`REPLICATION SLAVE` and `REPLICATION CLIENT`).
-   When streaming from a replica, the replica runs with `log_replica_updates = ON`. It also runs with `replica_preserve_commit_order = ON` if it applies transactions in parallel.
-   For `start_from="full"`, the connecting user also holds `SELECT` on every tracked table, and `RELOAD` where the server grants it, for the global read lock. The tracked tables are InnoDB. Managed services such as Amazon RDS and Aurora refuse the global read lock. The full load still runs there with the same transactional consistency.

## Step 1: MySQL CDC Connection Setup

In order for a stream publisher to capture changes from MySQL, Tabsdata needs to know what database to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your MySQL database. Tabsdata functions within that collection use the connection to access your database at runtime.

A stream publisher uses a `MySQLCdcStreamSrcConn` connection.

conn-mysql-cdc.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.mysql:MySQLCdcStreamSrcConn
spec:
  uri: 'mysql://db.internal:3306/sales'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_cdc'
      password: 'secret:example-password'
```

-   required
    
-   required
    
-   optional
    
-   optional
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type mysql-cdc --file conn-mysql-cdc.yaml
    ```
    
2.  Edit the file with your MySQL connection details. Fill in the following fields:
    
    -   `uri`: SQLAlchemy-style URI, `mysql://host:port/database`
    -   `credentials`: `user` and `password` of the MySQL user
    -   `server_id`: the replica id the stream registers with. Optional, defaults to `512`.
    -   `entity_whitelist`: regular expressions that narrow which tables the connection contributes to discovery. Optional.
    -   `conn_cfg`: pymysql connection keywords. Optional. See [`conn_cfg` keywords](#conn_cfg-keywords).
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-mysql-cdc.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name sales_cdc --conn-file conn-mysql-cdc.yaml
    
    # update an existing collection
    tdk collection update --name sales_cdc --conn-file conn-mysql-cdc.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a password, run `tdk collection update --name sales_cdc --conn-file conn-mysql-cdc.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `MySQLCdcStreamSrc`, the connector of its `MySQLCdcStreamSrcConn` connection. Transformers go in a collection of their own.
-   A batch `MySQLSrc` publisher cannot share this collection, because it uses a different connection (`mysql-sql-in`).
-   Creating a source or destination collection requires permission to manage the project.

## Step 2: MySQL CDC Stream Publisher Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata stream publisher function. The stream publisher is where you specify the tables whose changes you want to capture and which Tabsdata tables you want to write them into.

stream\_sales\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.mysql import MySQLCdcStreamSrc
from tabsdatak.tableframe.functions import concat

@stream_publisher(
    source=MySQLCdcStreamSrc(
        tables=[
            "sales.orders",
            "sales.customers",
        ],
        start_from="full",
    ),
    batch_max_secs=120,
    output_tables=["orders_changes", "customers_changes"],
)
def stream_sales_changes(
    orders: TableFramesSpec,
    customers: TableFramesSpec,
) -> tuple[TableFrameSpec, TableFrameSpec]:
    return concat(orders), concat(customers)
```

-   required
    
-   required
    
-   optional
    
-   optional
    
-   optional
    

`stream_sales_changes` captures the changes to `sales.orders` and `sales.customers` and writes them into the `orders_changes` and `customers_changes` Tabsdata tables.

### Stream Publisher Setup Instructions

1.  Create a new Python file and write your stream publisher function code.
    
2.  Register the stream publisher in the collection that contains your MySQL CDC connection:
    
    ```bash
    tdk fn register --coll sales_cdc --path stream_sales_changes.py::stream_sales_changes
    ```
    
    Registering the stream publisher starts the stream worker. It runs until the function is disabled or deleted.
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration with MySQL as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems without having to hardcode secrets directly into functions.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to your MySQL database in Tabsdata.
2.  Build a Tabsdata stream publisher that uses the MySQL CDC connector and the connection created in the previous step to capture changes from your MySQL database.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### MySQL CDC Connection

conn-mysql-cdc.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.mysql:MySQLCdcStreamSrcConn
spec:
  uri: 'mysql://db.internal:3306/sales'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_cdc'
      password: 'secret:example-password'
```

### Connection parameters

parameter

`uri`strrequired

SQLAlchemy-style connection URI: `mysql://host:port/database`. Accepts a plain string or a `secret:` value.

parameter

UserPasswordrequired

The database user and password, spliced into the URI at connect time.

parameter

`credentials.spec.user`strrequired

MySQL user name.

parameter

`credentials.spec.password`strrequired

Password of the MySQL user.

parameter

`server_id`intoptionaldefault: 512

The replica id the stream registers with when it reads the binlog. MySQL admits one replica per `server_id`: a second stream connecting with the same id disconnects the first. Give every stream publisher reading the same MySQL server its own connection with a distinct `server_id`. Keep them clear of the ids your real replicas use.

parameter

`entity_whitelist`list\[str\]optional

A YAML list of regular expressions that narrows which tables the connection contributes to discovery. It does not limit which tables a stream can track.

parameter

`conn_cfg`dictoptional

pymysql connection keywords: TLS settings, `charset` and `connect_timeout`. See [`conn_cfg` keywords](#conn_cfg-keywords).

#### `conn_cfg` keywords

`conn_cfg` takes keyword arguments of `pymysql.connect`. They apply to every connection the stream opens: catalog reads, the binlog reader, the full load and the server checks. The host, port, user, password and database come from `uri` and `credentials`. Keep them out of `conn_cfg`. A `read_timeout` set here does not apply to the binlog reader. The binlog reader uses `tabsdata.cdc.poll.max_secs`.

| Keyword | Type | Default | Description |
| --- | --- | --- | --- |
| `ssl_ca` | `str` | Not set | Path to the PEM file of the CA certificate that signed the server's certificate. |
| `ssl_cert` | `str` | Not set | Path to the PEM file of the client certificate, for servers that require one. |
| `ssl_key` | `str` | Not set | Path to the PEM file of the private key of `ssl_cert`. |
| `ssl_verify_cert` | `bool` | `false` | When `true`, the server certificate must be signed by `ssl_ca`. Without `ssl_ca`, the system's trusted CAs are used. |
| `ssl_verify_identity` | `bool` | `false` | When `true`, the server certificate is verified as with `ssl_verify_cert`. With `ssl_ca` set, the certificate's host name must also match the host in `uri`. |
| `ssl_disabled` | `bool` | `false` | When `true`, TLS is never used. The other `ssl_*` keywords are ignored. |
| `charset` | `str` | `utf8mb4` | Character set of the connection. |
| `connect_timeout` | `int` | `10` | Seconds to wait for a connection to open, from `1` to `31536000`. |

Without any `ssl_*` keyword, the connection tries TLS. It falls back to an unencrypted connection when the server does not support TLS. Setting `ssl_ca`, `ssl_cert`, `ssl_key`, `ssl_verify_cert` or `ssl_verify_identity` makes TLS required. The server certificate is checked only when `ssl_verify_cert` or `ssl_verify_identity` is `true`.

The certificate and key files must exist where Tabsdata runs the stream.

### Stream publisher function

stream\_sales\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.mysql import MySQLCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=MySQLCdcStreamSrc(
        tables=[
            "sales.orders",
            "sales.customers",
        ],
        start_from="full",
        columns_format="columns",
        flatten_columns=True,
        src_cfg={
            "tabsdata.cdc.buffer.max_rows": 50000,
            "tabsdata.cdc.initial_load.max_window_changes": 200000,
        },
    ),
    batch_max_secs=120,
    output_tables=["orders_changes", "customers_changes"],
)
def stream_sales_changes(
    orders: TableFramesSpec,
    customers: TableFramesSpec,
) -> tuple[TableFrameSpec, TableFrameSpec]:
    return concat(orders), concat(customers)
```

### Stream publisher parameters

parameter

`tables`list\[str\]required

Qualified `database.table` names of the MySQL tables whose changes are captured. Each element represents one source slot. It maps by position to an argument of the stream publisher function and to an entry in `output_tables`. A table listed twice is refused with `CONN_37`.

parameter

`start_from`"full" | "head" | "tail" | GtidPosition | BinlogPosition | TimestampPositionrequired

Where the stream starts the first time it runs. See [`start_from` positions](#start_from-positions).

parameter

`columns_format`"columns" | "struct" | "map"optionaldefault: columns

How each change row lays out the column values. See [Change rows](#change-rows).

parameter

`flatten_columns`booloptionaldefault: True

When `True`, the new column values are written as ordinary top-level columns. Each change row then reads like a row of the source table. `columns_format` only shapes the old values. See [Change rows](#change-rows).

parameter

dictoptional

Additional source configuration. Only the keys below are accepted. The buffer settings control when captured changes are written to files inside the worker. When those files are handed to the function is controlled by the [batch parameters](https://docs.tabsdata.com/developer/guide/functions/stream-publishers#batch-parameters) of `@stream_publisher`.

parameter

`tabsdata.cdc.buffer.max_rows`intoptionaldefault: 10000

Rows buffered in the worker before they are written out to a file.

parameter

`tabsdata.cdc.buffer.max_bytes`intoptional

Bytes buffered before they are written out. Measuring bytes costs time on every change. Prefer bounding by rows.

parameter

`tabsdata.cdc.buffer.max_secs`intoptionaldefault: 60

Longest time, in seconds, a change waits in the buffer.

parameter

`tabsdata.cdc.poll.max_secs`intoptionaldefault: 1

Longest time, in seconds, one read of the binlog waits for changes.

parameter

`tabsdata.cdc.poll.idle_secs`intoptionaldefault: 1

Pause, in seconds, after a read that found no changes.

parameter

`tabsdata.cdc.max_large_text_length`intoptionaldefault: 1024

Longest value, in characters, accepted from an unbounded text column. A longer value fails the stream.

parameter

`tabsdata.cdc.initial_load.max_window_changes`intoptionaldefault: 100000

Most changes the full load can hold in its window when it runs without the global read lock. Above it, the load fails with `CDC_29`.

parameter

`tabsdata.cdc.fetch_size`intoptionaldefault: 100000

Rows fetched per round trip while reading the full load.

parameter

`tabsdata.cdc.chunk_size`intoptionaldefault: 100000

Rows per chunk while writing the full load.

parameter

`mysql.cdc.logging_level`intoptionaldefault: 40

Logging verbosity of the connector, as a Python logging level number: `10` debug, `20` info, `30` warning, `40` error.

#### `start_from` positions

`start_from` sets where the stream starts the first time it runs. Later runs resume from the last GTID the stream recorded. `start_from` applies again only after the function's stage is reset with `tdk fn update --reset-stage`.

`"full"` starts with a full load of every tracked table. The stream then captures the changes committed after that snapshot. See [Full load](#full-load).

`"tail"` starts at the server's current binlog position. The stream captures only the changes committed after it starts.

`"head"` starts at the oldest binlog file the server still retains. The stream replays every change from that file on. Changes in binlog files the server already purged cannot be read.

`GtidPosition(gtid="<uuid>:<n>")` starts after a global transaction id. Transactions `1` to `<n>` of server `<uuid>` count as already read. The stream starts with the next transaction. A range such as `"<uuid>:<m>-<n>"`, or a GTID set with several ranges, is taken as the set of transactions already read. Every transaction the server has purged must be in that set. Otherwise the stream fails with `MYSQL_22`. A set that names transactions the server never executed fails with `MYSQL_23`.

GtidPosition example

stream\_orders\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.mysql import GtidPosition, MySQLCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=MySQLCdcStreamSrc(
        tables=["sales.orders"],
        start_from=GtidPosition(gtid="3e11fa47-71ca-11e1-9e33-c80aa9429562:23"),
    ),
    batch_max_secs=60,
    output_tables=["orders_changes"],
)
def stream_orders_changes(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

`BinlogPosition(file="mysql-bin.000001", pos=4)` starts at a byte offset in a binlog file. `file` is a name as `SHOW BINARY LOGS` reports it. `pos` is an offset as `SHOW BINARY LOG STATUS` or `SHOW BINLOG EVENTS` report it. Position `4` is the start of a file.

BinlogPosition example

stream\_orders\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.mysql import BinlogPosition, MySQLCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=MySQLCdcStreamSrc(
        tables=["sales.orders"],
        start_from=BinlogPosition(file="mysql-bin.000042", pos=4),
    ),
    batch_max_secs=60,
    output_tables=["orders_changes"],
)
def stream_orders_changes(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

`TimestampPosition(ts=...)` starts at the first binlog event at or after `ts`. A `datetime` without a time zone is read as UTC. A `ts` earlier than the start of the oldest retained binlog file fails with `MYSQL_29`.

TimestampPosition example

stream\_orders\_changes.py

```python
from datetime import datetime, timezone

from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.mysql import TimestampPosition, MySQLCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=MySQLCdcStreamSrc(
        tables=["sales.orders"],
        start_from=TimestampPosition(ts=datetime(2026, 12, 1, tzinfo=timezone.utc)),
    ),
    batch_max_secs=60,
    output_tables=["orders_changes"],
)
def stream_orders_changes(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

### Stream Publisher Read Behavior

A stream publisher differs from a regular publisher in two ways:

-   It has no trigger. Registering it starts the stream worker, which runs until the function is disabled or deleted.
-   Each element of `tables` is one function parameter. Each parameter receives a list of frames: the changes captured for that table since the previous batch. Fold them with `concat`, which also returns `None` when the batch carried nothing for that table.

Multiple tables example

stream\_sales\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.mysql import MySQLCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=MySQLCdcStreamSrc(
        tables=[
            "sales.orders",
            "sales.customers",
        ],
        start_from="tail",
    ),
    batch_max_secs=60,
    output_tables=["orders_changes", "customers_changes"],
)
def stream_sales_changes(
    orders: TableFramesSpec,
    customers: TableFramesSpec,
) -> tuple[TableFrameSpec, TableFrameSpec]:
    return concat(orders), concat(customers)
```

The `batch_*` parameters of `@stream_publisher` decide when a batch of changes is handed to the function. They are the same for every stream source. See [Stream Publishers](https://docs.tabsdata.com/developer/guide/functions/stream-publishers#batch-parameters) for all of them.

Batch interval example

stream\_orders\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.mysql import MySQLCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=MySQLCdcStreamSrc(
        tables=["sales.orders"],
        start_from="tail",
    ),
    batch_max_secs=120,
    output_tables=["orders_changes"],
)
def stream_orders_changes(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

#### Full load

With `start_from="full"`, the stream first emits every row of each tracked table. It then captures the changes from the exact binlog position of that snapshot. The snapshot is consistent across all the tracked tables. When the global read lock is taken, no change is missed or repeated between the snapshot and the change capture.

-   Each table's snapshot is preceded by one `LOAD` row (`@td.cdc.meta.op = "l"`). Its rows arrive as inserts. A `LOAD` row tells the consumer to empty its copy of the table before applying the rows that follow.
-   The tables are read in one consistent-snapshot transaction. To pin that snapshot to a binlog position, the stream briefly takes the global read lock. The lock is held only while the position is read, not while the tables are scanned. On servers that refuse the lock, such as Amazon RDS and Aurora, the load runs without it. See [Full load without the global read lock](#full-load-without-the-global-read-lock).

Full load example

stream\_orders\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.mysql import MySQLCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=MySQLCdcStreamSrc(
        tables=["sales.orders"],
        start_from="full",
    ),
    batch_max_secs=60,
    output_tables=["orders_changes"],
)
def stream_orders_changes(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

To resynchronize a destination later, keep `start_from="full"` and reset the function's stage:

```bash
tdk fn update --reset-stage <other options>
```

The stream then starts again with a new full load and its `LOAD` rows. Resetting the stage with any other `start_from` restarts at that position and sends no `LOAD` row.

#### Full load without the global read lock

Without the lock, the snapshot is not pinned to one binlog position. The connector brackets the load with the binlog position before and after it. It deduplicates the changes that fall inside that window. The lockless load has these limits:

-   A table with a primary key is deduplicated by key. A keyless table cannot be matched row by row. Its changes inside the window arrive twice.
-   A key swap, a `TRUNCATE` or a schema change during the load fails the stream with `CDC_23` to `CDC_25`.
-   The `map` format fails the load with `CDC_26`.
-   A load with more changes in its window than `tabsdata.cdc.initial_load.max_window_changes` fails with `CDC_29`.

#### Change rows

Every row the stream emits is one change. Besides the column values, each row carries change metadata:

| Column | Type | Description |
| --- | --- | --- |
| `@td.cdc.meta.op` | `str` | The operation: `"i"` insert, `"u"` update, `"d"` delete, `"t"` truncate, `"l"` load (start of a full load). |
| `@td.cdc.meta.tx` | `str` | The transaction's GTID. Full load rows carry `initial-load`. |
| `@td.cdc.meta.sq` | `int` | The change's sequence within its transaction. |
| `@td.cdc.meta.ts` | `datetime` (UTC) | When the transaction committed. Full load rows carry the time the snapshot was taken. |
| `@td.cdc.meta.seg` | `decimal` | The transaction's number in its GTID. Full load rows carry `-1`. |
| `@td.cdc.meta.ord` | `decimal` | The position of the change within the transaction. Ordering by `seg` and then `ord` gives the order the changes were committed in. |
| `@td.cdc.meta.fmt` | `str` | The `columns_format` the row was produced with. |
| `@td.cdc.meta.flat` | `bool` | The `flatten_columns` setting the row was produced with. |
| `@td.cdc.meta.sch` | `str` | A hash of the source table's schema when the change was captured. It changes when the table's columns change. |

The column values are laid out according to `flatten_columns` and `columns_format`:

|  | New values | Old values |
| --- | --- | --- |
| `flatten_columns=True` (default) | One top-level column per source column, with the source column's name. | Depends on `columns_format`. |
| `columns_format="columns"` (default) | `@td.cdc.data.col.new.<column>` per column, when not flattened. | `@td.cdc.data.col.old.<column>` per column. |
| `columns_format="struct"` | `@td.cdc.data.row.new`, one struct, when not flattened. | `@td.cdc.data.row.old`, one struct. |
| `columns_format="map"` | `@td.cdc.data.map.new`, a JSON object as a string, when not flattened. | `@td.cdc.data.map.old`, a JSON object as a string. |

What each operation carries:

| Operation | New values | Old values |
| --- | --- | --- |
| Insert (`i`) | The inserted row. | Empty. |
| Update (`u`) | The row after the update. | The complete row before the update. |
| Delete (`d`) | The deleted row. | Empty. |
| Truncate (`t`), Load (`l`) | Empty. | Empty. |

Empty values are null columns with `"columns"`, a struct whose fields are all null with `"struct"`, and a JSON object whose values are all null with `"map"`.

A `LOAD` row tells the consumer to empty its copy of the table before applying the rows that follow. A `TRUNCATE` row reports that the source table was truncated.

`BLOB` columns are not captured: they always arrive as null.

`TIMESTAMP` columns are rewritten to the server time zone's wall clock. When that zone is unknown, the connector uses UTC and logs one warning.

Use `"columns"` with `flatten_columns=True` for changes that land in a table and get queried. Use `"struct"` or `"map"` when the source table's schema may change while the stream runs. Those formats carry the values opaquely instead of changing the output table's columns.

Struct format example

stream\_orders\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.mysql import MySQLCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=MySQLCdcStreamSrc(
        tables=["sales.orders"],
        start_from="tail",
        columns_format="struct",
        flatten_columns=False,
    ),
    batch_max_secs=60,
    output_tables=["orders_changes"],
)
def stream_orders_changes(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

### Operational notes

-   MariaDB is not supported. A `mariadb://` URI is accepted, but the server check fails with `MYSQL_27`, because MariaDB has no `gtid_mode`.
-   MySQL has no replication slot. A stopped stream holds nothing on the server. It resumes from its recorded GTID, provided the server still retains the binlogs from that point. If they were purged, the stream fails and needs a new full load: reset the stage with `start_from="full"`.
-   A stream follows one source server. Switching it to another server (for example after a failover) is not supported: the new server's changes would be dropped as already published. Start a new stream instead.
-   When a stream batch closes, it is staged for processing. Its binlog position is saved with it at that point. The staged batch may not start right away. A previous batch may still be processing. Its Table Versions are written when that processing ends. See [Delivery: when the data is in the Table](https://docs.tabsdata.com/developer/guide/functions/stream-publishers#delivery-when-the-data-is-in-the-table).
-   Every function in the collection uses the same connection. Use another collection when functions need another database or another set of credentials.
