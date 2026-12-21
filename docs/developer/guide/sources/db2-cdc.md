# Db2 CDC Source

> Reference for the Tabsdata Db2 CDC stream source: SQL Replication prerequisites, the full load, change rows, and the connection.

Source: https://docs.tabsdata.com/developer/guide/sources/db2-cdc

The Db2 CDC connector lets Tabsdata capture the changes made to Db2 tables (inserts, updates and deletes) and publish them into Tabsdata tables.

The `Db2CdcStreamSrc` connector can be used by a [stream publisher](https://docs.tabsdata.com/developer/guide/functions/stream-publishers) function to read the change-data (CD) tables that Db2 SQL Replication fills. The stream publisher writes every captured change into a Tabsdata table.

stream\_orders\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.db2 import Db2CdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=Db2CdcStreamSrc(
        tables=["ASN.CD_ORDERS"],
        start_from="tail",
    ),
    batch_max_secs=60,
    output_tables=["orders_changes"],
)
def stream_orders_changes(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

Unlike `Db2Src`, which runs queries on a trigger, a CDC source runs continuously. Registering the stream publisher starts a long-lived worker that keeps reading the CD tables until the function is disabled or deleted.

With `start_from="full"`, the stream starts with a full load of the tracked tables. It then switches to change capture with no gaps. Duplicates are removed under the rules in [Full load limits](#full-load-limits).

## Prerequisites

Db2 CDC builds on Db2 SQL Replication. The ASN Capture program (`asncap`) reads the Db2 log and copies each change of a registered table into that table's CD table. Tabsdata reads the CD tables.

-   SQL Replication is set up in the source database: the `ASN` capture control tables exist, and `asncap` is running.
-   Each tracked source table is registered for capture (a row in `ASN.IBMSNAP_REGISTER`), with an active registration and its own CD table. Every column is registered with its before-image. A registration without before-images is refused.
-   The connecting user can `SELECT` the CD tables and `ASN.IBMSNAP_REGISTER`, `ASN.IBMSNAP_PRUNCNTL` and `ASN.IBMSNAP_RESTART`. Starting from `"tail"` or a timestamp also needs `SELECT` on `ASN.IBMSNAP_UOW`.
-   For `start_from="full"`, the connecting user can also `SELECT` every tracked source table and `EXECUTE` the `SYSPROC.MON_GET_TRANSACTION_LOG` table function, for example through the `SYSMON` authority. No tracked table is registered to capture updates as a delete plus an insert (`CHG_UPD_TO_DEL_INS = 'Y'`).

## Step 1: Db2 CDC Connection Setup

In order for a stream publisher to capture changes from Db2, Tabsdata needs to know what database to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your Db2 database. Tabsdata functions within that collection use the connection to access your database at runtime.

A stream publisher uses a `Db2CdcStreamSrcConn` connection.

conn-db2-cdc.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.db2:Db2CdcStreamSrcConn
spec:
  uri: 'db2://db.internal:50000/SALES'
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
    tdk connection template --type db2-cdc --file conn-db2-cdc.yaml
    ```
    
2.  Edit the file with your Db2 connection details. Fill in the following fields:
    
    -   `uri`: SQLAlchemy-style URI, `db2://host:port/database`
    -   `credentials`: `user` and `password` of the Db2 user
    -   `entity_whitelist`: has no effect yet. Optional.
    -   `conn_cfg`: ibm\_db connection keywords forwarded to SQLAlchemy as `connect_args`. Optional. See [`conn_cfg`](#conn_cfg).
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-db2-cdc.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name sales_cdc --conn-file conn-db2-cdc.yaml
    
    # update an existing collection
    tdk collection update --name sales_cdc --conn-file conn-db2-cdc.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a password, run `tdk collection update --name sales_cdc --conn-file conn-db2-cdc.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `Db2CdcStreamSrc`, the connector of its `Db2CdcStreamSrcConn` connection. Transformers go in a collection of their own.
-   A batch `Db2Src` publisher cannot share this collection, because it uses a different connection (`db2-sql-in`).
-   Creating a source or destination collection requires permission to manage the project.

## Step 2: Db2 CDC Stream Publisher Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata stream publisher function. The stream publisher is where you specify the CD tables whose changes you want to capture and which Tabsdata tables you want to write them into.

stream\_sales\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.db2 import Db2CdcStreamSrc
from tabsdatak.tableframe.functions import concat

@stream_publisher(
    source=Db2CdcStreamSrc(
        tables=[
            "ASN.CD_ORDERS",
            "ASN.CD_CUSTOMERS",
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
    

`stream_sales_changes` captures the changes in the `ASN.CD_ORDERS` and `ASN.CD_CUSTOMERS` CD tables and writes them into the `orders_changes` and `customers_changes` Tabsdata tables.

### Stream Publisher Setup Instructions

1.  Create a new Python file and write your stream publisher function code.
    
2.  Register the stream publisher in the collection that contains your Db2 CDC connection:
    
    ```bash
    tdk fn register --coll sales_cdc --path stream_sales_changes.py::stream_sales_changes
    ```
    
    Registering the stream publisher starts the stream worker. It runs until the function is disabled or deleted.
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration with Db2 as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems without having to hardcode secrets directly into functions.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to your Db2 database in Tabsdata.
2.  Build a Tabsdata stream publisher that uses the Db2 CDC connector and the connection created in the previous step to capture changes from your Db2 database.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Db2 CDC Connection

conn-db2-cdc.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.db2:Db2CdcStreamSrcConn
spec:
  uri: 'db2://db.internal:50000/SALES'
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

SQLAlchemy-style connection URI: `db2://host:port/database` or `ibm_db_sa://host:port/database`. Accepts a plain string or a `secret:` value.

parameter

UserPasswordrequired

The database user and password, spliced into the URI at connect time.

parameter

`credentials.spec.user`strrequired

Db2 user name.

parameter

`credentials.spec.password`strrequired

Password of the Db2 user.

parameter

`entity_whitelist`list\[str\]optional

A YAML list of regular expressions, not a comma-separated string. It is checked to be a list of valid regular expressions, but it has no effect yet. It does not limit which tables a stream can track. Leave it out.

parameter

`conn_cfg`dictoptional

ibm\_db connection keywords, forwarded as SQLAlchemy `connect_args` to every connection the stream opens. The full load's connections are included.

### Stream publisher function

stream\_sales\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.db2 import Db2CdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=Db2CdcStreamSrc(
        tables=[
            "ASN.CD_ORDERS",
            "ASN.CD_CUSTOMERS",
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

Qualified `cd_schema.cd_table` names of the CD tables to read. These are the change-data tables, not the source tables. The connector finds each CD table's source table through `ASN.IBMSNAP_REGISTER`. Db2 folds unquoted names to uppercase, so write them in uppercase.

Each element represents one source slot. It maps by position to an argument of the stream publisher function and to an entry in `output_tables`. A table listed twice is refused with `CONN_37`.

parameter

`start_from`"full" | "head" | "tail" | CommitSeqPosition | TableCommitSeqPosition | TimestampPositionrequired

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

Longest time, in seconds, one read of the CD tables waits for changes.

parameter

`tabsdata.cdc.poll.idle_secs`intoptionaldefault: 1

Pause, in seconds, after a read that found no changes.

parameter

`tabsdata.cdc.fetch_size`intoptionaldefault: 100000

Rows fetched per round trip.

parameter

`tabsdata.cdc.chunk_size`intoptionaldefault: 100000

Rows per chunk while writing the full load.

parameter

`tabsdata.cdc.initial_load.max_window_changes`intoptionaldefault: 100000

Most changes that may be committed to the tracked tables while the full load reads them. Above it, the load fails with `CDC_29`. Run it again at a quieter time or raise the limit.

parameter

`tabsdata.cdc.max_large_text_length`intoptionaldefault: 1024

Longest value, in characters, accepted from an unbounded text column. A longer value fails the stream.

parameter

`db2.cdc.logging_level`intoptionaldefault: 40

Logging verbosity of the connector, as a Python logging level number: `10` debug, `20` info, `30` warning, `40` error.

#### `start_from` positions

`start_from` sets where the stream starts the first time it runs. Later runs resume from the position the stream recorded. The stream keeps that position for each CD table separately. `start_from` applies again only after the function's stage is reset with `tdk fn update --reset-stage`.

`"full"` starts with a full load of every tracked source table. The stream then reads the changes captured after the load. See [Full load](#full-load).

`"tail"` starts at the newest change already in each CD table. The stream reads only the changes captured after it starts.

`"head"` starts at the oldest change still in each CD table. The stream reads every change Capture has not pruned.

`CommitSeqPosition(seq="<hex>")` starts after one commit sequence in every tracked CD table. `seq` is the hex form of the 16-byte `IBMSNAP_COMMITSEQ` value. The stream reads the changes with a higher commit sequence.

CommitSeqPosition example

stream\_orders\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.db2 import CommitSeqPosition, Db2CdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=Db2CdcStreamSrc(
        tables=["ASN.CD_ORDERS"],
        start_from=CommitSeqPosition(seq="0000000000000000000000000004a3f1"),
    ),
    batch_max_secs=60,
    output_tables=["orders_changes"],
)
def stream_orders_changes(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

`TableCommitSeqPosition(seqs={...})` starts after a separate commit sequence in each CD table, for example after re-snapshotting some tables. The keys of `seqs` are qualified CD table names. Every CD table in `tables` must be listed. A table left out fails the stream with `DB2_33`.

TableCommitSeqPosition example

stream\_orders\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.db2 import TableCommitSeqPosition, Db2CdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=Db2CdcStreamSrc(
        tables=["ASN.CD_ORDERS"],
        start_from=TableCommitSeqPosition(seqs={"ASN.CD_ORDERS": "0000000000000000000000000004a3f1"}),
    ),
    batch_max_secs=60,
    output_tables=["orders_changes"],
)
def stream_orders_changes(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

`TimestampPosition(ts=...)` starts with the first commit after `ts`. The stream looks up the last commit at or before `ts` in `ASN.IBMSNAP_UOW`. It reads the changes after that commit. A `datetime` without a time zone is read in the Db2 server's time zone.

TimestampPosition example

stream\_orders\_changes.py

```python
from datetime import datetime

from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.db2 import TimestampPosition, Db2CdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=Db2CdcStreamSrc(
        tables=["ASN.CD_ORDERS"],
        start_from=TimestampPosition(ts=datetime(2026, 12, 1, 9, 0)),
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

Multiple CD tables example

stream\_sales\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.db2 import Db2CdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=Db2CdcStreamSrc(
        tables=[
            "ASN.CD_ORDERS",
            "ASN.CD_CUSTOMERS",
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
from tabsdatak.conn.db2 import Db2CdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=Db2CdcStreamSrc(
        tables=["ASN.CD_ORDERS"],
        start_from="tail",
    ),
    batch_max_secs=120,
    output_tables=["orders_changes"],
)
def stream_orders_changes(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

#### Full load

With `start_from="full"`, the stream first emits every row of each tracked source table. It then captures the changes from the CD tables. No change is missed between the load and the change capture. Duplicates are removed under the rules in [Full load limits](#full-load-limits).

-   Each table's snapshot is preceded by one `LOAD` row (`@td.cdc.meta.op = "l"`). Its rows arrive as inserts. A `LOAD` row tells the consumer to empty its copy of the table before applying the rows that follow.
-   The full load reads the source tables rather than the CD tables. It locks nothing. The changes committed while the tables are read are taken from the CD tables and reconciled with the rows read.
-   `asncap` must be running. The load waits for Capture to reach the end of the load before handing over to the change stream.

Full load example

stream\_orders\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.db2 import Db2CdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=Db2CdcStreamSrc(
        tables=["ASN.CD_ORDERS"],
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

#### Full load limits

The load holds no snapshot. A change committed while the tables are read is loaded and replayed, then deduplicated under the rules of the MySQL lockless load. The limits are:

-   A keyless table cannot be matched row by row. Its changes inside the window arrive twice.
-   The `map` format fails the load with `CDC_26`.
-   A DDL change or a `TRUNCATE` during the load fails the stream with `CDC_23` to `CDC_25`.
-   A change that Db2 records as `CHG_UPD_TO_DEL_INS` fails the stream with `DB2_35`.
-   A load with more changes than `tabsdata.cdc.initial_load.max_window_changes` fails with `CDC_29`.

#### Change rows

Every row the stream emits is one change. Besides the column values, each row carries change metadata:

| Column | Type | Description |
| --- | --- | --- |
| `@td.cdc.meta.op` | `str` | The operation: `"i"` insert, `"u"` update, `"d"` delete, `"l"` load (start of a full load). |
| `@td.cdc.meta.tx` | `str` | The commit sequence of the transaction, in hex. Full load rows carry `initial-load`. |
| `@td.cdc.meta.sq` | `int` | The change's sequence (`IBMSNAP_INTENTSEQ`). |
| `@td.cdc.meta.ts` | `datetime` (UTC) | When the transaction committed. Full load rows carry the time the snapshot was taken. |
| `@td.cdc.meta.seg` | `decimal` | The transaction's commit sequence (`IBMSNAP_COMMITSEQ`). Full load rows carry `-1`. |
| `@td.cdc.meta.ord` | `decimal` | The change's sequence (`IBMSNAP_INTENTSEQ`). Ordering by `seg` and then `ord` gives the order the changes were committed in. |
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
| Update (`u`) | The row after the update. | The row before the update. |
| Delete (`d`) | The deleted row. | Empty. |
| Load (`l`) | Empty. | Empty. |

Empty values are null columns with `"columns"`, a struct whose fields are all null with `"struct"`, and a JSON object whose values are all null with `"map"`.

SQL Replication does not copy LOB or XML values into the CD tables. Those columns always arrive as null.

`TRUNCATE` is not captured. To pick up a truncated table, reset the stage with `start_from="full"`.

Use `"columns"` with `flatten_columns=True` for changes that land in a table and get queried. Use `"struct"` or `"map"` when the source table's schema may change while the stream runs. Those formats carry the values opaquely instead of changing the output table's columns.

Struct format example

stream\_orders\_changes.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.db2 import Db2CdcStreamSrc
from tabsdatak.tableframe.functions import concat


@stream_publisher(
    source=Db2CdcStreamSrc(
        tables=["ASN.CD_ORDERS"],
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

-   The stream reads only what `asncap` has captured. If Capture stops, the stream sees no new changes until it is running again.
-   If a tracked table is deregistered, its registration is deactivated, Capture cold-starts, or pruning removes CD rows the stream has not read yet, the stream fails with an error explaining what happened. The fix is to restore the registration if needed and run a new full load: reset the stage with `start_from="full"`.
-   A CD table added to `tables` after the stream started has no recorded position. The stream fails until a new full load runs.
-   When a stream batch closes, it is staged for processing. Its commit-sequence position is saved with it at that point. The staged batch may not start right away. A previous batch may still be processing. Its Table Versions are written when that processing ends. See [Delivery: when the data is in the Table](https://docs.tabsdata.com/developer/guide/functions/stream-publishers#delivery-when-the-data-is-in-the-table).
-   Every function in the collection uses the same connection. Use another collection when functions need another database or another set of credentials.
