# StarRocks Source

> Reference for the Tabsdata StarRocks connector.

Source: https://docs.tabsdata.com/developer/guide/sources/starrocks

The `StarRocksSrc` connector can be used by a publisher function to read data from StarRocks into a Tabsdata table.

StarRocks runs each query and writes its result as Parquet files into the connection's staging location, with `INSERT INTO FILES()`. Tabsdata then reads the staged files.

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.starrocks import StarRocksSrc


@publisher(
    source=StarRocksSrc(
        queries=[
            "SELECT * FROM sales.orders",
        ],
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

## Prerequisites

-   StarRocks 3.2 or later.
-   A staging bucket or container in Amazon S3, Azure Blob Storage or Google Cloud Storage.

## Step 1: Complete StarRocks and Storage Configuration

Before building in Tabsdata, several configuration steps need to be completed within StarRocks and your cloud storage. This includes the following steps:

1.  **StarRocks user:** the StarRocks user for the connection requires `SELECT` permissions on the tables the queries read
2.  **Staging credentials:** the credentials for the staging location require permissions to list, read, write and delete objects

Please use the following instructions below to do so.

StarRocks Setup Instructions

### Step 1: Create the StarRocks user

The StarRocks user runs the queries and exports their results. Create a user with the following privileges:

-   `SELECT` on every table and view the queries read. Exporting with `INSERT INTO FILES()` needs no privilege at system level.
-   At least one privilege in the connection's `database`. Without any, StarRocks drops the connection.

A privilege given through a role counts only when the role is one of the user's default roles.

Note the user name and password for now. They go into your connection's `credentials` field.

### Step 2: Create the staging credentials

The staging credentials list, read, write and delete objects under the staging `base_path`. StarRocks writes the staged files with the same credentials. Create credentials for your staging location:

-   Amazon S3: an AWS access key (`AwsAccessSecretKey`)
-   Azure Blob Storage: an account key (`AzureAccountKey`)
-   Google Cloud Storage: a service-account JSON key (`GCPJson`) for Tabsdata's reads and deletes, and HMAC keys (`GCPHmac`) for StarRocks's writes

Note the credentials for now. They go into your connection's `staging` `credentials` field. For GCS, the HMAC keys go into `hmac_credentials`.

## Step 2: StarRocks Connection Setup

StarRocks publishers use `StarRocksSrcConn` to define the frontend address, the credentials, and the cloud storage the query results are staged in. Its fields are the same as `StarRocksDestConn`'s. The two are different types. A source collection and a destination collection each need their own connection file.

conn-starrocks-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.starrocks:StarRocksSrcConn
spec:
  host: 'starrocks-fe.internal'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_reader'
      password: 'secret:example-password'
  staging:
    kind: starRocksS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.starrocks:S3Location
    spec:
      bucket: 'acme-staging'
      region: 'us-east-1'
      credentials:
        kind: awsAccessSecretKeyCredentials
        apiVersion: '1.0'
        type: tabsdatak.conn.common.types:AwsAccessSecretKey
        spec:
          access_key_id: 'secret:example-access-key'
          secret_access_key: 'secret:example-secret-key'
      base_path: '/starrocks-in'
```

-   required
    
-   optional
    
-   optional
    
-   required
    
-   required
    
-   optional
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type starrocks-bulk-in --file conn-starrocks-in.yaml
    ```
    
2.  Edit the file with your connection details and credentials. Fill in the following fields:
    
    -   `host`: address of the StarRocks frontend
    -   `credentials`: `user` and `password` from [StarRocks Setup Instructions](#starrocks-setup-instructions)
    -   `staging`:
        -   `bucket` and `region` of the S3 staging bucket
        -   `credentials`: `access_key_id` and `secret_access_key` from [StarRocks Setup Instructions](#starrocks-setup-instructions)
    -   `database`, if table names in the queries are not prefixed with a database
    
    For Azure Blob or GCS staging, see `staging` in [Connection parameters](#connection-parameters).
    
    The other fields are optional. See [Connection parameters](#connection-parameters) for their defaults.
    
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-starrocks-in.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name starrocks_in --conn-file conn-starrocks-in.yaml
    
    # update an existing collection
    tdk collection update --name starrocks_in --conn-file conn-starrocks-in.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name starrocks_in --conn-file conn-starrocks-in.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use the connector of its connection. Transformers go in a collection of their own.
-   Creating a source or destination collection requires permission to manage the project.
-   `tdk connection validate` checks the file only. Connection errors appear when the publisher runs.

## Step 3: StarRocks Publisher Setup

Once your Connection is registered in Tabsdata, the next step is to make a Tabsdata publisher function. The publisher is where you specify the queries you want to run against StarRocks and which Tabsdata Tables you want to write the results into.

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.starrocks import StarRocksSrc


@publisher(
    source=StarRocksSrc(
        queries=[
            "SELECT * FROM sales.orders",
        ],
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

-   required
    
-   optional
    
-   optional
    

### Publisher Setup Instructions

1.  Create a new Python file and write your publisher function code.
    
2.  Register the publisher in the collection that contains your StarRocks Connection:
    
    ```bash
    tdk fn register --coll starrocks_in --path publish_orders.py::publish_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into StarRocks as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function, like a subscriber or a publisher, to read or write data in external systems. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems during execution.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to StarRocks in Tabsdata.
2.  Build a Tabsdata publisher that uses the StarRocks connector and the connection created in the previous step to read from StarRocks.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### StarRocks Connection

conn-starrocks-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.starrocks:StarRocksSrcConn
spec:
  host: 'starrocks-fe.internal'
  database: 'sales'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_reader'
      password: 'secret:example-password'
  staging:
    kind: starRocksS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.starrocks:S3Location
    spec:
      bucket: 'acme-staging'
      region: 'us-east-1'
      credentials:
        kind: awsAccessSecretKeyCredentials
        apiVersion: '1.0'
        type: tabsdatak.conn.common.types:AwsAccessSecretKey
        spec:
          access_key_id: 'secret:example-access-key'
          secret_access_key: 'secret:example-secret-key'
      base_path: '/starrocks-in'
```

### Connection parameters

parameter

`host`strrequired

DNS hostname or IPv4 address of the StarRocks frontend.

It accepts a string or a secret reference.

parameter

`port`stroptionaldefault: 9030

MySQL-protocol port.

From 1 to 65535. It accepts a string or a secret reference.

parameter

`database`stroptionaldefault: default

Default database for table names without one in the queries.

It accepts a string or a secret reference.

parameter

`credentials`UserPasswordrequired

StarRocks username and password.

Cloud storage credentials are configured separately under `staging`. See Step 1 of [StarRocks Setup Instructions](#starrocks-setup-instructions).

parameter

`staging`CloudLocationrequired

Cloud storage location StarRocks writes the query results to.

Use one of the location classes from `tabsdatak.conn.starrocks`:

| Location | Required fields | Credentials |
| --- | --- | --- |
| `S3Location` | `bucket`, `region`, `credentials` | `AwsAccessSecretKey` |
| `AzBlobLocation` | `container`, `credentials` | `AzureAccountKey` |
| `GCSLocation` | `bucket`, `credentials`, `hmac_credentials` | `GCPJson` for Tabsdata, `GCPHmac` for StarRocks |

Each location accepts `base_path`, which defaults to `/`. A non-root `base_path` starts with `/`, has no trailing `/`, and contains no empty path segments. Each location also accepts an optional `cfg` dictionary for storage-client configuration. The keys are listed in [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).

parameter

`entity_whitelist`list\[str\]optional

A YAML list of regular expressions.

It must be a YAML list, not a comma-separated string. It is checked to be a list of valid regular expressions, but it has no effect yet. Leave it out.

parameter

`conn_cfg`dictoptional

Optional settings of the MySQL client the connector reaches the frontend with.

Each key is a keyword of `pymysql.connect`, with no prefix, such as `connect_timeout`, `read_timeout`, `write_timeout` or `ssl`. Timeouts are set here, and only here. The function config has none.

### Publisher function

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TransactionCtx, publisher
from tabsdatak.conn.starrocks import StarRocksSrc


@publisher(
    source=StarRocksSrc(
        queries=["SELECT * FROM sales.orders WHERE id > :last_id"],
        initial_values={"last_id": 0},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec, ctx: TransactionCtx) -> TableFrameSpec:
    row = orders.max_for("id")
    if row is not None and row["id"] is not None:
        ctx.set_attr("last_id", int(row["id"]))
    return orders
```

### Publisher parameters

parameter

`queries`list\[str\]required

SQL queries the publisher runs against StarRocks, as a list of `SELECT` statements. See [Queries](#queries).

parameter

`initial_values`dictoptional

First-run values of the named parameters in `queries`, written `:name`. See [Named parameters](#named-parameters).

parameter

dictoptional

Additional source configuration.

An unknown key fails registration with `STARROCKS_14`.

parameter

`starrocks.logging_level`intoptionaldefault: logging.ERROR

Log level of the connector in the function's log.

parameter

`tabsdata.src_metadata.drop`booloptionaldefault: False

`True` leaves the `@td.sql.query` and `@td.sql.initial_values` columns off (see [Query results](#query-results)).

### Publisher Read Behavior

#### Queries

Each element in `queries` represents one source slot and maps by position to an argument of the publisher function.

##### Query format

-   Each query is a `SELECT` statement. StarRocks runs it and writes the result with `INSERT INTO FILES()`.
-   A query can start with `WITH`.
-   A trailing `;` is accepted.

Query format example

publish\_big\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.starrocks import StarRocksSrc


@publisher(
    source=StarRocksSrc(
        queries=[
            "WITH big_orders AS (SELECT * FROM sales.orders WHERE amount > 100)"
            " SELECT * FROM big_orders;",
        ],
    ),
    output_tables=["big_orders"],
)
def publish_big_orders(big_orders: TableFrameSpec) -> TableFrameSpec:
    return big_orders
```

##### Table names

-   A table name without a database uses the connection's `database`.

Table names example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.starrocks import StarRocksSrc


# Connection: database: 'sales'
@publisher(
    source=StarRocksSrc(
        queries=[
            "SELECT * FROM sales.orders",  # database in the name
            "SELECT * FROM customers",     # database from the connection
        ],
    ),
    output_tables=["orders", "customers"],
)
def publish_orders(orders: TableFrameSpec, customers: TableFrameSpec):
    return orders, customers
```

##### Types to convert

-   `LARGEINT`: StarRocks refuses to write it as Parquet. Use `CAST(id AS VARCHAR)` or `CAST(id AS DECIMAL(38, 0))`.
-   `JSON`: it reads as bytes (`Binary`). Use `CAST(doc AS STRING)` to get its text.

Types to convert example

publish\_events.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.starrocks import StarRocksSrc


@publisher(
    source=StarRocksSrc(
        queries=[
            "SELECT CAST(id AS VARCHAR) AS id, CAST(doc AS STRING) AS doc"
            " FROM sales.events",
        ],
    ),
    output_tables=["events"],
)
def publish_events(events: TableFrameSpec) -> TableFrameSpec:
    return events
```

#### Named parameters

A query names a parameter as `:name`. `initial_values` sets each parameter's first-run value.

##### Values between runs

-   On the first run, each parameter takes its value from `initial_values`.
-   On later runs, each parameter takes the value the publisher stored with `ctx.set_attr(name, value)`.

##### Rules

-   Every parameter a query names must have a value in `initial_values`, except `:td_snapshot_time`. A missing one fails registration with `SQL_COMMON_13`.
-   Parameters bind values such as IDs, timestamps and strings, not identifiers. Database, table and column names have to be written into the query.

Parameter values example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.starrocks import StarRocksSrc


@publisher(
    source=StarRocksSrc(
        # The table name is written into the query. Only the value is a parameter.
        queries=["SELECT * FROM sales.orders WHERE region = :region"],
        initial_values={"region": "EU"},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

##### Writing parameters

-   `::` (a cast) is not a parameter.
-   To write a literal `:name` in a query, escape it as `\:name`. This applies inside a string literal as well as anywhere else.

Writing parameters example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.starrocks import StarRocksSrc


@publisher(
    source=StarRocksSrc(
        queries=[
            # :last_id is a parameter
            "SELECT * FROM sales.orders WHERE id > :last_id",
            # \:draft is the literal text :draft, not a parameter
            r"SELECT * FROM sales.notes WHERE label = '\:draft'",
        ],
        initial_values={"last_id": 0},
    ),
    output_tables=["orders", "notes"],
)
def publish_orders(orders: TableFrameSpec, notes: TableFrameSpec):
    return orders, notes
```

##### How values are written

StarRocks does not take bound parameters in an `INSERT INTO FILES` statement. The connector writes each value into the query as a literal of its type:

| Python value | Written as |
| --- | --- |
| `str` | `unhex('<hex of its UTF-8 bytes>')` |
| `int` | the number, in parentheses when negative |
| `float` | the number (StarRocks reads it as a `DECIMAL`) |
| `bool` | `TRUE` / `FALSE` |
| `:td_snapshot_time` | `CONVERT_TZ(CAST('<UTC time>' AS DATETIME), '+00:00', @@time_zone)` |

A string is written as the hex of its UTF-8 bytes. Quotes, backslashes and comment markers in it stay part of the value. SQL modes such as `NO_BACKSLASH_ESCAPES` do not change how it is read.

`unhex` returns a `VARCHAR`. StarRocks converts it where the comparison needs another type.

A timestamp watermark is stored as a string. Convert it in the query, for example `WHERE updated_at > CAST(:since AS DATETIME)`.

Timestamp watermark example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TransactionCtx, publisher
from tabsdatak.conn.starrocks import StarRocksSrc


@publisher(
    source=StarRocksSrc(
        queries=["SELECT * FROM sales.orders WHERE updated_at > CAST(:since AS DATETIME)"],
        initial_values={"since": "2026-01-01 00:00:00"},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec, ctx: TransactionCtx) -> TableFrameSpec:
    row = orders.max_for("updated_at")
    if row is not None and row["updated_at"] is not None:
        ctx.set_attr("since", str(row["updated_at"]))
    return orders
```

##### Incremental reads

1.  Put named parameters such as `:last_id` in a query.
2.  Set their first values with `initial_values`.
3.  After a successful run, save the next values with `ctx.set_attr()`.

Incremental read example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TransactionCtx, publisher
from tabsdatak.conn.starrocks import StarRocksSrc


@publisher(
    source=StarRocksSrc(
        queries=["SELECT * FROM sales.orders WHERE id > :last_id"],
        initial_values={"last_id": 0},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec, ctx: TransactionCtx) -> TableFrameSpec:
    row = orders.max_for("id")
    if row is not None and row["id"] is not None:
        ctx.set_attr("last_id", int(row["id"]))
    return orders
```

#### `:td_snapshot_time`

`:td_snapshot_time` is a parameter the connector sets itself.

##### Value

-   The time of the StarRocks clock, read once when the run starts.
-   Every query of the run that names it gets the same value.
-   It cannot be set in `initial_values` (`SQL_COMMON_12`).

##### Time zone

-   StarRocks `DATETIME` values carry no time zone.
-   The snapshot time is written in the session's time zone (`@@time_zone`), the zone `NOW()` reads in. It compares with a column filled with `NOW()` or `CURRENT_TIMESTAMP` as expected.

##### Bounding a run

-   StarRocks tables have no time travel. `:td_snapshot_time` cannot make the queries read one snapshot of the data. It gives them one upper bound instead.
-   With a column that records when a row arrived, the queries of a run read the same rows. Rows that arrive while the run exports are left to the next run.
-   This holds when rows are only appended. Updates and deletes in place, and Primary Key table upserts, are not bounded by it.

td\_snapshot\_time example

publish\_orders.py

```python
@publisher(
    source=StarRocksSrc(
        queries=[
            "SELECT * FROM sales.orders"
            " WHERE id > :last_id AND created_at <= :td_snapshot_time",
            "SELECT * FROM sales.order_lines"
            " WHERE created_at <= :td_snapshot_time",
        ],
        initial_values={"last_id": 0},
    ),
    output_tables=["orders", "order_lines"],
)
def publish_orders(orders, order_lines, ctx):
    ...
```

#### Query results

Each entry in `queries` produces one source slot. The slots map by position to the publisher function arguments and then to `output_tables`.

##### Tables

-   A query that returns rows gives the function a table with the columns and types of its result.
-   A query that returns no rows gives the function an empty table with the result's columns and types.
-   On an empty table, code like `orders.max_for("id")` returns `None`.

##### Empty results

-   StarRocks writes no file for an empty result.
-   To read the column types, the connector exports the query a second time, joined to one row. The second export runs the query again. This matters for an expensive query that is often empty.

##### Metadata columns

Every table carries two metadata columns:

-   `@td.sql.query`: the text of the query that produced it.
-   `@td.sql.initial_values`: the parameter values it ran with, as JSON, including `td_snapshot_time` when the query names it.

`src_cfg={"tabsdata.src_metadata.drop": True}` leaves them off.

Metadata columns example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.starrocks import StarRocksSrc


@publisher(
    source=StarRocksSrc(
        queries=["SELECT * FROM sales.orders"],
        src_cfg={"tabsdata.src_metadata.drop": True},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

##### Row order

-   StarRocks can write a result in several files. Their rows reach the function in the order of the files' names.
-   A query's `ORDER BY` is not guaranteed to hold in the table. Sort in the function when the order matters.

Row order example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.starrocks import StarRocksSrc


@publisher(
    source=StarRocksSrc(
        queries=["SELECT * FROM sales.orders"],
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders.sort("id")
```

##### Type mapping

The type mapping follows StarRocks's Parquet output:

| StarRocks | Tabsdata |
| --- | --- |
| `TINYINT`, `SMALLINT`, `INT`, `BIGINT` | `Int8`, `Int16`, `Int32`, `Int64` |
| `FLOAT`, `DOUBLE` | `Float32`, `Float64` |
| `DECIMAL(p, s)` | `Decimal(p, s)` |
| `BOOLEAN` | `Boolean` |
| `CHAR`, `VARCHAR`, `STRING` | `String` |
| `DATE` | `Date` |
| `DATETIME` | `Datetime` (microseconds, no time zone) |
| `ARRAY<T>` | `List` |
| `LARGEINT`, `JSON` | convert them (see [Queries](#queries)) |

### Operational notes

##### Export

-   A run exports every query before the function gets any table.
-   The publisher reads the staged files, not live query results.

##### Staging folders

-   Each publisher has a staging folder of its own, `<base_path>/<function id>/`.
-   Each run exports into a folder of its own under it, with one `<n>/` folder per query. `<n>` is the query's position in `queries`.
-   Nothing else under `base_path` is touched. Several publishers and subscribers can share a `base_path`.

Staging layout example

```text
<base_path>/
└── <function id>/      # one folder per publisher
    └── <run>/          # one folder per run
        ├── 0/          # files of the first query
        └── 1/          # files of the second query
```

##### Cleanup

-   A run empties the publisher's folder before it exports.
-   A run deletes its own folder once it has read every table, or when it fails.
-   A run that is killed may leave files. The next run of the same function removes them.
-   If the function will not run again, delete its folder. A bucket lifecycle rule can also expire objects under `base_path` after a day or more.

##### Retries

-   Queries are exported one after another, each as its own StarRocks statement.
-   A transient "Current available backends" error is retried for up to five minutes.

##### GCS staging

-   Tabsdata reads and deletes the staged files with the service-account JSON (`credentials`).
-   StarRocks writes them with the HMAC keys (`hmac_credentials`), through the S3-compatible endpoint `storage.googleapis.com`.

##### Credentials in errors

-   The connector removes the staging credentials from every StarRocks error before it reports it.

## Errors

Tabsdata does not contact StarRocks or the staging service when the collection is created. Connection, permission and query errors appear when the function runs:

| Code | When |
| --- | --- |
| `STARROCKS_13` | The connection definition is invalid (collection create or update). |
| `STARROCKS_14` | The `StarRocksSrc` is invalid (function registration). |
| `SQL_COMMON_12` | `initial_values` names `td_snapshot_time`. |
| `SQL_COMMON_13` | A query names a parameter `initial_values` gives no value for. |
| `SQL_COMMON_14` | A stored parameter value is not a string, finite number or boolean (for example a list set with `ctx.set_attr`). |
| `STARROCKS_7` | The staging location is not one of the supported location classes. |
| `STARROCKS_15` | StarRocks cannot be reached, rejects the credentials, or cannot read its clock for the snapshot time. |
| `STARROCKS_16` | StarRocks could not run query `n` or write its result to the staging area (the message names the query's position; the cause carries StarRocks's error, such as a syntax error, a missing privilege or an unsupported type). |
| `STARROCKS_17` | Tabsdata could not list or delete the staged files. The message names the folder. Check the location's bucket, credentials and `base_path`. |
