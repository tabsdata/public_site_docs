# Postgres CDC Source

> Reference for the Tabsdata Postgres CDC stream source: prerequisites, the full load, change rows, and the connection.

Source: https://docs.tabsdata.com/developer/guide/sources/postgres-cdc

The Postgres CDC connector lets Tabsdata capture the changes made to Postgres tables (inserts, updates, deletes and truncates) as they are committed and publish them into Tabsdata tables.

The `PostgresCdcStreamSrc` connector can be used by a [stream publisher](https://docs.tabsdata.com/developer/guide/functions/stream-publishers) function to follow the Postgres write-ahead log (WAL) through a logical replication slot. The stream publisher writes every captured change into a Tabsdata table.

stream\_orders\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.postgres import PostgresCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=PostgresCdcStreamSrc(
        tables=["public.orders"],
        replication_slot="tabsdata_orders",
        start_from="tail",
    ),
    batch_max_secs=60,
    output_tables=["orders_changes"],
)
def stream_orders_changes(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

Unlike `PostgresSrc`, which runs queries on a trigger, a CDC source runs continuously. Registering the stream publisher starts a long-lived worker that keeps reading the WAL until the function is disabled or deleted.

With `start_from="full"`, the stream starts with a full load. It takes a consistent snapshot of the tracked tables. It then switches to change capture from the exact point of that snapshot, with no gaps and no duplicates. The full load and the change capture are one stream publisher. There is nothing to reconcile between them.

## Prerequisites

-   The server runs with `wal_level = logical`.
-   The [wal2json](https://github.com/eulerto/wal2json) logical decoding output plugin, version 2.0 or later, is installed on the server.
-   The connecting role has the `REPLICATION` attribute.
-   The replication slot named in `replication_slot` exists and uses the `wal2json` plugin. With `replication_slot_behavior="create"`, the stream creates the slot instead.
-   Every tracked table has a replica identity: a primary key that is not `DEFERRABLE`, `REPLICA IDENTITY FULL`, or `REPLICA IDENTITY USING INDEX` on a unique index. A table without one is refused with `POSTGRES_31`, because wal2json would drop its updates and deletes.
-   A tracked table with `text`, `json` or `jsonb` columns has `REPLICA IDENTITY FULL`. Without it, the table needs [`postgres.cdc.unchanged_large_text_as_null`](#unchanged_large_text_as_null) in `src_cfg`.
-   For `start_from="full"`, the connecting role can also `SELECT` every tracked table.

## Step 1: Postgres CDC Connection Setup

In order for a stream publisher to capture changes from Postgres, Tabsdata needs to know what database to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your Postgres database. Tabsdata functions within that collection use the connection to access your database at runtime.

A stream publisher uses a `PostgresCdcStreamSrcConn` connection.

conn-postgres-cdc.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.postgres:PostgresCdcStreamSrcConn
spec:
  uri: 'postgres://db.internal:5432/sales'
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
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type postgres-cdc --file conn-postgres-cdc.yaml
    ```
    
2.  Edit the file with your Postgres connection details. Fill in the following fields:
    
    -   `uri`: SQLAlchemy-style URI, `postgres://host:port/database`
    -   `credentials`: `user` and `password` of a Postgres role with the `REPLICATION` attribute
    -   `entity_whitelist`: regular expressions that narrow which tables the connection contributes to discovery. Optional.
    -   `conn_cfg`: libpq connection parameters. Optional. See [`conn_cfg` keywords](#conn_cfg-keywords).
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-postgres-cdc.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name sales_cdc --conn-file conn-postgres-cdc.yaml
    
    # update an existing collection
    tdk collection update --name sales_cdc --conn-file conn-postgres-cdc.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a password, run `tdk collection update --name sales_cdc --conn-file conn-postgres-cdc.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `PostgresCdcStreamSrc`, the connector of its `PostgresCdcStreamSrcConn` connection. Transformers go in a collection of their own.
-   A batch `PostgresSrc` publisher cannot share this collection, because it uses a different connection (`postgres-sql-in`).
-   Creating a source or destination collection requires permission to manage the project.

## Step 2: Postgres CDC Stream Publisher Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata stream publisher function. The stream publisher is where you specify the tables whose changes you want to capture and which Tabsdata tables you want to write them into.

stream\_sales\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.postgres import PostgresCdcStreamSrc
from tabsdatak.tableframe.functions import concat

@stream_publisher(
    source=PostgresCdcStreamSrc(
        tables=[
            "public.orders",
            "public.customers",
        ],
        replication_slot="tabsdata_sales",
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
    
-   required
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    

`stream_sales_changes` captures the changes to `public.orders` and `public.customers` through the `tabsdata_sales` replication slot. It writes them into the `orders_changes` and `customers_changes` Tabsdata tables.

### Stream Publisher Setup Instructions

1.  Create a new Python file and write your stream publisher function code.
    
2.  Register the stream publisher in the collection that contains your Postgres CDC connection:
    
    ```bash
    tdk fn register --coll sales_cdc --path stream_sales_changes.py::stream_sales_changes
    ```
    
    Registering the stream publisher starts the stream worker. It runs until the function is disabled or deleted.
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration with Postgres as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems without having to hardcode secrets directly into functions.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to your Postgres database in Tabsdata.
2.  Build a Tabsdata stream publisher that uses the Postgres CDC connector and the connection created in the previous step to capture changes from your Postgres database.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Postgres CDC Connection

conn-postgres-cdc.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.postgres:PostgresCdcStreamSrcConn
spec:
  uri: 'postgres://db.internal:5432/sales'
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

SQLAlchemy-style connection URI: `postgres://host:port/database`. `postgresql://` is accepted too, with an optional `+driver` suffix. Another scheme is refused with `POSTGRES_19`. Accepts a plain string or a `secret:` value.

parameter

UserPasswordrequired

The database user and password, spliced into the URI at connect time.

parameter

`credentials.spec.user`strrequired

Postgres role name. The role must have the `REPLICATION` attribute.

parameter

`credentials.spec.password`strrequired

Password of the Postgres role.

parameter

`entity_whitelist`list\[str\]optional

A YAML list of regular expressions that narrows which tables the connection contributes to discovery. It does not limit which tables a stream can track.

parameter

`conn_cfg`dictoptional

libpq connection parameters: TLS settings, timeouts, keepalives and session settings. See [`conn_cfg` keywords](#conn_cfg-keywords).

#### `conn_cfg` keywords

`conn_cfg` takes libpq connection parameters. They apply to every connection the stream opens: catalog reads, the full load and the replication connection. The host, port, database, user and password come from `uri` and `credentials`. Keep them out of `conn_cfg`.

| Keyword | Type | Default | Description |
| --- | --- | --- | --- |
| `sslmode` | `str` | `prefer` | TLS mode: `disable`, `allow`, `prefer`, `require`, `verify-ca` or `verify-full`. |
| `sslrootcert` | `str` | Not set | Path to the PEM file of the CA certificates that signed the server's certificate. |
| `sslcert` | `str` | Not set | Path to the client certificate, for servers that require one. |
| `sslkey` | `str` | Not set | Path to the private key of `sslcert`. |
| `connect_timeout` | `int` | Not set | Seconds to wait while opening a connection. Not set or `0` waits indefinitely. |
| `application_name` | `str` | Not set | Name the server shows for the session, for example in `pg_stat_activity`. |
| `options` | `str` | Not set | Server settings for the session, written as command-line options, for example `-c search_path=public`. |
| `keepalives` | `int` | `1` | `0` turns TCP keepalives off. |
| `keepalives_idle` | `int` | System default | Seconds of inactivity before the first keepalive is sent. |
| `keepalives_interval` | `int` | System default | Seconds between keepalives that get no answer. |
| `keepalives_count` | `int` | System default | Keepalives that can go unanswered before the connection is dropped. |

With the default `sslmode`, `prefer`, the connection tries TLS first. It falls back to an unencrypted connection when the server does not support TLS. The server certificate is checked only with `verify-ca` or `verify-full`. `verify-full` also checks that the certificate's host name matches the host in `uri`.

The certificate and key files must exist where Tabsdata runs the function.

A `statement_timeout` set through `options` also applies to the queries that read the full load.

### Stream publisher function

stream\_sales\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.postgres import PostgresCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=PostgresCdcStreamSrc(
        tables=[
            "public.orders",
            "public.customers",
        ],
        replication_slot="tabsdata_sales",
        start_from="full",
        replication_slot_behavior="create",
        columns_format="columns",
        flatten_columns=True,
        src_cfg={
            "tabsdata.cdc.buffer.max_rows": 50000,
            "postgres.cdc.unchanged_large_text_as_null": True,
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

`schema.table` names of the Postgres tables whose changes are captured. A name without a schema resolves against the connection's current schema. Unquoted parts are folded to lower case, as Postgres folds them. Double-quote a part to keep its case. Each element maps by position to an argument of the stream publisher function and to an entry in `output_tables`. A table listed twice is refused with `CONN-37`.

parameter

`replication_slot`strrequired

Name of the logical replication slot the stream reads the WAL through. Postgres keeps the WAL the slot has not yet confirmed. The stream resumes from it after a restart. A slot can be read by one connection at a time. Give each stream publisher its own slot. Several stream publishers can share one connection when each uses its own slot.

Tabsdata never drops the slot, not even when the function is deleted. A slot that is no longer read makes the server keep WAL indefinitely. Drop it with `SELECT pg_drop_replication_slot('<slot>');` once its stream is gone.

parameter

`start_from`"full" | "head" | "tail" | LsnPositionrequired

Where the stream starts the first time it runs. See [`start_from` positions](#start_from-positions).

parameter

`replication_slot_behavior`"reuse" | "create"optionaldefault: reuse

`"reuse"` requires the slot to exist already, for example when a DBA provisions it. With `"reuse"`, a missing slot fails the stream. `"create"` creates the slot with the `wal2json` plugin. It does nothing if the slot already exists. The setting also decides which snapshot a full load reads. See [Full load](#full-load).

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

Longest time, in seconds, one read of the WAL waits for changes.

parameter

`tabsdata.cdc.poll.idle_secs`intoptionaldefault: 1

Pause, in seconds, after a read that found no changes.

parameter

`tabsdata.cdc.max_large_text_length`intoptionaldefault: 1024

Longest value, in characters, accepted from an unbounded text column. A longer value fails the stream.

parameter

`tabsdata.cdc.fetch_size`intoptionaldefault: 100000

Rows fetched per round trip while reading the full load.

parameter

`tabsdata.cdc.chunk_size`intoptionaldefault: 100000

Rows per chunk while writing the full load.

parameter

`postgres.cdc.wal2json_format_version`intoptionaldefault: 2

wal2json output format, `1` or `2`. Truncates are captured only with `2`.

parameter

`postgres.cdc.unchanged_large_text_as_null`booloptionaldefault: False

When `True`, a table with `text`, `json` or `jsonb` columns can be tracked without `REPLICA IDENTITY FULL`. An update that does not change one of those columns then delivers it as null. When unset, such a table fails the stream with `POSTGRES_20`. Give a Python boolean. Any non-empty string counts as `True`.

parameter

`postgres.cdc.accept_gap`stroptional

Lets a stopped stream resume past one gap between its recorded position and the slot's confirmed position. Give the value exactly as the `POSTGRES_25` error prints it. It accepts that gap only. See [Operational notes](#operational-notes).

parameter

`postgres.cdc.logging_level`intoptionaldefault: 40

Logging verbosity of the connector, as a Python logging level number: `10` debug, `20` info, `30` warning, `40` error.

#### `start_from` positions

`start_from` sets where the stream starts the first time it runs. Later runs resume from the WAL position the stream recorded. `start_from` applies again only after the function's stage is reset with `tdk fn update --reset-stage`.

`"full"` starts with a full load of every tracked table. The stream then captures the changes committed after that snapshot. See [Full load](#full-load).

`"tail"` starts at the server's current WAL position, as `pg_current_wal_lsn()` reports it when the stream starts. The stream captures only the changes committed after it starts.

`"head"` starts at the replication slot's confirmed position. The stream reads every change committed after that position. For a slot the stream has just created, that position is the point the slot was created.

`LsnPosition(lsn=...)` starts at an explicit WAL position. `lsn` is the 64-bit integer that `SELECT pg_current_wal_lsn() - '0/0'::pg_lsn;` returns. The slot must exist. Its confirmed position must not be past `lsn`. A missing slot fails the stream with `POSTGRES_23`. A slot confirmed past `lsn` fails the stream with `POSTGRES_25`. An `lsn` past the end of the server's WAL fails the stream with `POSTGRES_26`. `LsnPosition(lsn=0)` starts where `"head"` does.

LsnPosition example

stream\_orders\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.postgres import LsnPosition, PostgresCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=PostgresCdcStreamSrc(
        tables=["public.orders"],
        replication_slot="tabsdata_orders",
        start_from=LsnPosition(lsn=118916392),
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
-   Each element of `tables` is one function parameter. Each parameter receives a list of frames: the changes captured for that table since the previous batch. Fold them with `concat`.

A table with no changes in the batch receives one empty frame, with the columns of the last batch that had data. Before any batch has had data for the table, it receives an empty list. `concat` of an empty list returns `None`.

Multiple tables example

stream\_sales\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.postgres import PostgresCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=PostgresCdcStreamSrc(
        tables=[
            "public.orders",
            "public.customers",
        ],
        replication_slot="tabsdata_sales",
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
from tabsdatak.conn.postgres import PostgresCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=PostgresCdcStreamSrc(
        tables=["public.orders"],
        replication_slot="tabsdata_orders",
        start_from="tail",
    ),
    batch_max_secs=120,
    output_tables=["orders_changes"],
)
def stream_orders_changes(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

#### Full load

With `start_from="full"`, the stream first emits every row of each tracked table. It then captures the changes from the exact WAL position of that snapshot. The snapshot is consistent across all the tracked tables. No change is missed or repeated between the snapshot and the change capture.

-   Each table's snapshot is preceded by one `LOAD` row (`@td.cdc.meta.op = "l"`). Its rows arrive as inserts. A `LOAD` row tells the consumer to empty its copy of the table before applying the rows that follow.
-   No table is locked. The tables are read in one `REPEATABLE READ` transaction, from the snapshot Postgres exports when it creates a replication slot.
-   With `replication_slot_behavior="create"`, the snapshot comes from the stream's own slot as the stream creates it. With `"reuse"`, or when the stream's slot already exists, it comes from a temporary slot named `<replication_slot>_snapshot`. The server drops the temporary slot when the load has been read. While it exists, it counts against `max_replication_slots`.
-   With `"reuse"`, the stream's slot must exist before the load starts. A missing slot fails the load with `POSTGRES_22`.

Full load example

stream\_orders\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.postgres import PostgresCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=PostgresCdcStreamSrc(
        tables=["public.orders"],
        replication_slot="tabsdata_orders",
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

#### Change rows

Every row the stream emits is one change. Besides the column values, each row carries change metadata:

| Column | Type | Description |
| --- | --- | --- |
| `@td.cdc.meta.op` | `str` | The operation: `"i"` insert, `"u"` update, `"d"` delete, `"t"` truncate, `"l"` load (start of a full load). |
| `@td.cdc.meta.tx` | `str` | The source transaction id. Full load rows carry `initial-load`. |
| `@td.cdc.meta.sq` | `int` | The change's sequence within its transaction. |
| `@td.cdc.meta.ts` | `datetime` (UTC) | When the transaction committed. Full load rows carry the time the snapshot was taken. |
| `@td.cdc.meta.seg` | `decimal` | The position of the transaction's commit in the WAL. Full load rows carry `-1`. |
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
| Update (`u`) | The row after the update. | The row before the update. Postgres logs the complete previous row only for tables with `REPLICA IDENTITY FULL`. Otherwise only the replica identity columns are present. |
| Delete (`d`) | The deleted row. Without `REPLICA IDENTITY FULL`, only the replica identity columns are present. | Empty. |
| Truncate (`t`), Load (`l`) | Empty. | Empty. |

Empty values are null columns with `"columns"`, a struct whose fields are all null with `"struct"`, and a JSON object whose values are all null with `"map"`.

A `LOAD` row tells the consumer to empty its copy of the table before applying the rows that follow. A `TRUNCATE` row reports that the source table was truncated.

`bytea` and `oid` columns are not captured: they always arrive as null.

Use `"columns"` with `flatten_columns=True` for changes that land in a table and get queried. Use `"struct"` or `"map"` when the source table's schema may change while the stream runs. Those formats carry the values opaquely instead of changing the output table's columns.

Struct format example

stream\_orders\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.postgres import PostgresCdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=PostgresCdcStreamSrc(
        tables=["public.orders"],
        replication_slot="tabsdata_orders",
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

-   Stopping a stream does not lose changes. The slot keeps the WAL. The stream resumes from its recorded position. The server keeps that WAL until the stream confirms it or until the slot is dropped.
-   A slot can be read by one connection at a time. A stream whose slot is still held by another connection retries for 30 seconds. It then fails with `POSTGRES_32`.
-   When a stream batch closes, it is staged for processing. Its WAL position is saved with it at that point and confirmed on the replication slot. The database can then release the WAL before that position. The staged batch may not start right away. A previous batch may still be processing. Its Table Versions are written when that processing ends. A slot's confirmed position means staged, not loaded. See [Delivery: when the data is in the Table](https://docs.tabsdata.com/developer/guide/functions/stream-publishers#delivery-when-the-data-is-in-the-table).
-   Every function in the collection uses the same connection. Use another collection when functions need another database or another set of credentials.

#### Resuming a stream

When a stream starts again, it checks that the server still holds every change after its recorded position. If the server does not, the stream fails with one of these errors:

| Error | Cause |
| --- | --- |
| `POSTGRES_23` | The replication slot was dropped. |
| `POSTGRES_24` | The replication slot was invalidated: the server removed WAL the stream had not read. |
| `POSTGRES_26` | The server was restored to a point before the stream's position. |
| `POSTGRES_27` | The server is a different database cluster from the one the stream read. |
| `POSTGRES_28` | The server switched timelines, after a failover or a point-in-time restore, before the stream's position. |

The fix for each is a new full load: reset the stage with `start_from="full"`.

A slot confirmed past the stream's recorded position fails the stream with `POSTGRES_25`. This usually means the stream was stopped before it recorded how far the slot had moved, for example by a killed process or a dropped connection. No change is lost in that case. If nothing else read from the slot or advanced it while the stream was stopped, set [`postgres.cdc.accept_gap`](#accept_gap) to the gap the error prints. Then start the stream again. Otherwise, run a new full load.
