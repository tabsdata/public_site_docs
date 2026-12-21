# ClickHouse Source

> Reference for the Tabsdata ClickHouse connector.

Source: https://docs.tabsdata.com/developer/guide/sources/clickhouse

The `ClickHouseSrc` connector can be used by a publisher function to read data from ClickHouse into a Tabsdata table.

ClickHouse runs each query and writes its result as a Parquet file into the connection's staging location, through its `s3` table function (`azureBlobStorage` for Azure). Tabsdata then reads the staged file.

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.clickhouse import ClickHouseSrc


@publisher(
    source=ClickHouseSrc(
        queries=[
            "SELECT * FROM analytics.orders",
        ],
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

## Prerequisites

-   A ClickHouse server with the tables the queries read.
-   A staging bucket or container in Amazon S3, Azure Blob Storage or Google Cloud Storage.

## Step 1: Complete ClickHouse and Storage Configuration

Before building in Tabsdata, several configuration steps need to be completed within ClickHouse and your cloud storage. This includes the following steps:

1.  **ClickHouse user:** the ClickHouse user for the connection requires `SELECT` on the tables the queries read, plus the grants ClickHouse needs to write to the staging location
2.  **Staging credentials:** the credentials for the staging location require permissions to list, read, write and delete objects

Please use the following instructions below to do so.

ClickHouse Setup Instructions

### Step 1: Create the ClickHouse user

The ClickHouse user runs the queries and writes their results to the staging location. Create a user with the following grants:

-   `SELECT` on every table the queries read.
-   `CREATE TEMPORARY TABLE ON *.*`. ClickHouse requires it to use any table function.
-   The source privilege of the staging location, also `ON *.*`: `S3` for an `S3Location` or a `GCSLocation`, `AZURE` for an `AzBlobLocation`.

For example, for S3 or GCS staging:

```sql
GRANT SELECT ON analytics.* TO tabsdata_reader;
GRANT CREATE TEMPORARY TABLE, S3 ON *.* TO tabsdata_reader;
```

Note the user name and password for now. They go into your connection's `credentials` field.

### Step 2: Create the staging credentials

The staging credentials list, read, write and delete objects under the staging `base_path`. ClickHouse writes the staged files with the same credentials. Create credentials for your staging location:

-   Amazon S3: an AWS access key (`AwsAccessSecretKey`)
-   Azure Blob Storage: an account key (`AzureAccountKey`)
-   Google Cloud Storage: a service-account JSON key (`GCPJson`) for Tabsdata's reads and deletes, and HMAC keys (`GCPHmac`) for ClickHouse's writes

Note the credentials for now. They go into your connection's `staging` `credentials` field. For GCS, the HMAC keys go into `hmac_credentials`.

## Step 2: ClickHouse Connection Setup

ClickHouse publishers use `ClickHouseSrcConn` to define the server, the credentials, and the cloud storage the query results are staged in. Its fields are the same as `ClickHouseDestConn`'s. The two are different types. A source collection and a destination collection each need their own connection file.

conn-clickhouse-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.clickhouse:ClickHouseSrcConn
spec:
  host: 'clickhouse.internal'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_reader'
      password: 'secret:example-password'
  staging:
    kind: clickHouseS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.clickhouse:S3Location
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
      base_path: '/clickhouse-in'
```

-   required
    
-   optional
    
-   optional
    
-   optional
    
-   required
    
-   required
    
-   optional
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type clickhouse-bulk-in --file conn-clickhouse-in.yaml
    ```
    
2.  Edit the file with your connection details and credentials. Fill in the following fields:
    
    -   `host`: address of the ClickHouse server
    -   `secure` and `port`, if the server takes HTTPS
    -   `credentials`: `user` and `password` from [ClickHouse Setup Instructions](#clickhouse-setup-instructions)
    -   `staging`:
        -   `bucket` and `region` of the S3 staging bucket
        -   `credentials`: `access_key_id` and `secret_access_key` from [ClickHouse Setup Instructions](#clickhouse-setup-instructions)
        -   `base_path`: path prefix in the bucket. Optional, defaults to `/`.
        -   `cfg`: `obstore.*` keys that configure the object store. Optional. See [`cfg`](#staging-cfg).
    -   `database`, if table names in the queries are not prefixed with a database
    -   `entity_whitelist`: has no effect yet. Optional.
    -   `conn_cfg`: `clickhouse_connect.*` settings of the ClickHouse client. Optional. See [`conn_cfg`](#conn_cfg).
    
    For Azure Blob or GCS staging, see `staging` in [Connection parameters](#connection-parameters).
    
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-clickhouse-in.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name clickhouse_in --conn-file conn-clickhouse-in.yaml
    
    # update an existing collection
    tdk collection update --name clickhouse_in --conn-file conn-clickhouse-in.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name clickhouse_in --conn-file conn-clickhouse-in.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use the connector of its connection. Transformers go in a collection of their own.
-   Creating a source or destination collection requires permission to manage the project.
-   `tdk connection validate` checks the file only. Connection errors appear when the publisher runs.

## Step 3: ClickHouse Publisher Setup

Once your Connection is registered in Tabsdata, the next step is to make a Tabsdata publisher function. The publisher is where you specify the queries you want to run against ClickHouse and which Tabsdata Tables you want to write the results into.

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.clickhouse import ClickHouseSrc


@publisher(
    source=ClickHouseSrc(
        queries=[
            "SELECT * FROM analytics.orders",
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
    
2.  Register the publisher in the collection that contains your ClickHouse Connection:
    
    ```bash
    tdk fn register --coll clickhouse_in --path publish_orders.py::publish_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into ClickHouse as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function, like a subscriber or a publisher, to read or write data in external systems. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems during execution.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to ClickHouse in Tabsdata.
2.  Build a Tabsdata publisher that uses the ClickHouse connector and the connection created in the previous step to read from ClickHouse.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### ClickHouse Connection

conn-clickhouse-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.clickhouse:ClickHouseSrcConn
spec:
  host: 'clickhouse.internal'
  database: 'analytics'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_reader'
      password: 'secret:example-password'
  staging:
    kind: clickHouseS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.clickhouse:S3Location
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
      base_path: '/clickhouse-in'
```

### Connection parameters

parameter

`host`strrequired

DNS hostname or IPv4 address of the ClickHouse server.

It accepts a string or a secret reference.

parameter

`port`stroptionaldefault: 8123

HTTP(S) port.

From 1 to 65535. It accepts a string or a secret reference.

parameter

`database`stroptionaldefault: default

Default database for table names without one in the queries.

It accepts a string or a secret reference.

parameter

`secure`stroptionaldefault: false

`"true"` for HTTPS, `"false"` for HTTP.

It does not change the port. Set `port` as well. HTTPS ClickHouse is usually on 8443.

parameter

UserPasswordrequired

ClickHouse username and password.

Cloud storage credentials are configured separately under `staging`. See Step 1 of [ClickHouse Setup Instructions](#clickhouse-setup-instructions).

parameter

`credentials.spec.user`strrequired

ClickHouse username.

parameter

`credentials.spec.password`strrequired

ClickHouse password.

parameter

CloudLocationrequired

Cloud storage location ClickHouse writes the query results to.

Use one of the location classes from `tabsdatak.conn.clickhouse`:

| Location | Required fields | Credentials | ClickHouse grant |
| --- | --- | --- | --- |
| `S3Location` | `bucket`, `region`, `credentials` | `AwsAccessSecretKey` | `S3` |
| `AzBlobLocation` | `container`, `credentials` | `AzureAccountKey` | `AZURE` |
| `GCSLocation` | `bucket`, `credentials`, `hmac_credentials` | `GCPJson` for Tabsdata, `GCPHmac` for ClickHouse | `S3` |

`base_path` defaults to `/`. Any other value starts with `/` and has no trailing `/`. Keys under `cfg` on the location (`obstore.*`) configure the object store. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).

For an S3-compatible service, set `obstore.endpoint` in the location's `cfg`. ClickHouse writes to the same endpoint. An Azure endpoint works the same way. A `GCSLocation` takes no custom endpoint (`CLICKHOUSE_12`).

parameter

`staging.spec.bucket`strrequired

S3 or GCS bucket name. S3 and GCS only.

parameter

`staging.spec.region`strrequired

AWS region of the bucket, such as `us-east-1`. S3 only.

parameter

`staging.spec.container`strrequired

Azure Blob Storage container name. Azure only.

parameter

AwsAccessSecretKey | AzureAccountKey | GCPJsonrequired

Credentials Tabsdata uses for the staging location: an `AwsAccessSecretKey` for S3, an `AzureAccountKey` for Azure or a `GCPJson` for GCS.

parameter

`staging.spec.credentials.spec.access_key_id`strrequired

AWS access key ID. S3 only.

parameter

`staging.spec.credentials.spec.secret_access_key`strrequired

AWS secret access key. S3 only.

parameter

`staging.spec.credentials.spec.account_name`strrequired

Azure storage account name. Azure only.

parameter

`staging.spec.credentials.spec.account_key`strrequired

Azure storage account key. Azure only.

parameter

`staging.spec.credentials.spec.json`strrequired

Service-account key as a JSON document. GCS only.

parameter

GCPHmacrequired

HMAC keys ClickHouse uses to write the query results through the S3-compatible endpoint. GCS only.

parameter

`staging.spec.hmac_credentials.spec.access_key`strrequired

HMAC access key.

parameter

`staging.spec.hmac_credentials.spec.secret_key`strrequired

HMAC secret.

parameter

`staging.spec.base_path`stroptionaldefault: /

Path prefix from the bucket or container root. It starts with `/`. It has no trailing `/` and no empty segments (`//`).

parameter

`staging.spec.cfg`dictoptional

`obstore.*` keys that configure the object store. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).

parameter

`entity_whitelist`list\[str\]optional

A YAML list of regular expressions.

It must be a YAML list, not a comma-separated string. It is checked to be a list of valid regular expressions, but it has no effect yet. Leave it out.

parameter

`conn_cfg`dictoptional

Optional settings of the ClickHouse client.

Each key is `clickhouse_connect.<name>`, where `<name>` is a keyword of `clickhouse_connect.get_client`, such as `connect_timeout`, `send_receive_timeout`, `settings`, `verify`, `ca_cert` or `https_proxy`.

-   A key with another prefix, or none, is refused (`CLICKHOUSE_18`).
-   A key the connector sets itself is refused (`CLICKHOUSE_19`): the host, the port, the database, the user, the password and `secure`, among others.
-   Timeouts are set here, and only here. The function config has none.

### Publisher function

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TransactionCtx, publisher
from tabsdatak.conn.clickhouse import ClickHouseSrc


@publisher(
    source=ClickHouseSrc(
        queries=["SELECT * FROM analytics.orders WHERE id > :last_id"],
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

SQL queries the publisher runs against ClickHouse, as a list of `SELECT` statements. See [Queries](#queries).

parameter

`initial_values`dictoptional

First-run values of the named parameters in `queries`, written `:name`. See [Named parameters](#named-parameters).

parameter

dictoptional

Additional source configuration.

An unknown key fails registration with `CLICKHOUSE_15`.

parameter

`clickhouse.logging_level`intoptionaldefault: logging.ERROR

Log level of the connector in the function's log.

parameter

`tabsdata.src_metadata.drop`booloptionaldefault: False

`True` leaves the `@td.sql.query` and `@td.sql.initial_values` columns off (see [Query results](#query-results)).

### Publisher Read Behavior

#### Queries

Each element in `queries` represents one source slot and maps by position to an argument of the publisher function.

##### Query format

-   Each query is a `SELECT` statement. A query can start with `WITH`.
-   A query cannot end with a `FORMAT` or `INTO OUTFILE` clause. The connector chooses where and how the result is written.
-   A trailing `;` is accepted.

Query format example

publish\_big\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.clickhouse import ClickHouseSrc


@publisher(
    source=ClickHouseSrc(
        queries=[
            "WITH big_orders AS (SELECT * FROM analytics.orders WHERE amount > 100)"
            " SELECT * FROM big_orders;",
            # Refused: "SELECT * FROM analytics.orders FORMAT CSV"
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
from tabsdatak.conn.clickhouse import ClickHouseSrc


# Connection: database: 'analytics'
@publisher(
    source=ClickHouseSrc(
        queries=[
            "SELECT * FROM analytics.orders",  # database in the name
            "SELECT * FROM customers",         # database from the connection
        ],
    ),
    output_tables=["orders", "customers"],
)
def publish_orders(orders: TableFrameSpec, customers: TableFrameSpec):
    return orders, customers
```

##### Types to convert

ClickHouse writes some types to Parquet in a form that is hard to use, or cannot write them. Convert these columns in the query:

| ClickHouse type | What happens | Convert with |
| --- | --- | --- |
| `Date` | Reads as a number, the days since 1970-01-01 (`UInt16`). | `toDate32(col)` |
| `DateTime` | Reads as a number, the seconds since 1970-01-01 (`UInt32`). | `toDateTime64(col, 0, 'UTC')` |
| `UUID` | The query fails. | `toString(col)` |
| `Map` | The publisher fails. A Tabsdata table cannot hold a map. | `toJSONString(col)` |
| `Int128` and other large integers | Read as bytes (`Binary`). | `toString(col)` |
| `FixedString` | Reads as bytes (`Binary`). | `toString(col)` |
| `IPv4` | Reads as a number (`UInt32`). | `toString(col)` |
| `Enum8`, `Enum16` | Read as the value's number. | `toString(col)` |

Types to convert example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.clickhouse import ClickHouseSrc


@publisher(
    source=ClickHouseSrc(
        queries=[
            "SELECT id, toDate32(order_date) AS order_date,"
            " toDateTime64(created_at, 0, 'UTC') AS created_at,"
            " toString(order_uuid) AS order_uuid"
            " FROM analytics.orders",
        ],
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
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
from tabsdatak.conn.clickhouse import ClickHouseSrc


@publisher(
    source=ClickHouseSrc(
        # The table name is written into the query. Only the value is a parameter.
        queries=["SELECT * FROM analytics.orders WHERE region = :region"],
        initial_values={"region": "EU"},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

##### Writing parameters

-   `::` (a cast, as in `x::Int32`) is not a parameter.
-   To write a literal `:name` in a query, escape it as `\:name`. This applies inside a string literal as well as anywhere else.

Writing parameters example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.clickhouse import ClickHouseSrc


@publisher(
    source=ClickHouseSrc(
        queries=[
            # :last_id is a parameter
            "SELECT * FROM analytics.orders WHERE id > :last_id",
            # \:draft is the literal text :draft, not a parameter
            r"SELECT * FROM analytics.notes WHERE label = '\:draft'",
        ],
        initial_values={"last_id": 0},
    ),
    output_tables=["orders", "notes"],
)
def publish_orders(orders: TableFrameSpec, notes: TableFrameSpec):
    return orders, notes
```

##### Parameter types

Each parameter is sent to ClickHouse as a typed query parameter:

| Python value | ClickHouse parameter type |
| --- | --- |
| `bool` | `Bool` |
| `int` | `Int64` (`Int128` beyond the 64-bit range) |
| `float` | `Float64` |
| `str` | `String` |
| `:td_snapshot_time` | `DateTime64(6, 'UTC')` |

A timestamp watermark is stored as a string. Convert it in the query, for example `WHERE updated_at > parseDateTime64BestEffort(:since, 6, 'UTC')`.

Timestamp watermark example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TransactionCtx, publisher
from tabsdatak.conn.clickhouse import ClickHouseSrc


@publisher(
    source=ClickHouseSrc(
        queries=[
            "SELECT * FROM analytics.orders"
            " WHERE updated_at > parseDateTime64BestEffort(:since, 6, 'UTC')",
        ],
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
from tabsdatak.conn.clickhouse import ClickHouseSrc


@publisher(
    source=ClickHouseSrc(
        queries=["SELECT * FROM analytics.orders WHERE id > :last_id"],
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

-   The time of the ClickHouse server's clock, read once when the run starts.
-   Every query of the run that names it gets the same value.
-   It cannot be set in `initial_values` (`SQL_COMMON_12`).

##### Bounding a run

-   ClickHouse tables have no time travel. `:td_snapshot_time` cannot make the queries read one snapshot of the data. It gives them one upper bound instead.
-   With a column that records when a row arrived, the queries of a run read the same rows. Rows that arrive while the run exports are left to the next run.
-   This holds when rows are only appended. Updates and deletes in place are not bounded by it.

td\_snapshot\_time example

publish\_orders.py

```python
@publisher(
    source=ClickHouseSrc(
        queries=[
            "SELECT * FROM analytics.orders"
            " WHERE id > :last_id AND created_at <= :td_snapshot_time",
            "SELECT * FROM analytics.order_lines"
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

##### Metadata columns

Every table carries two metadata columns:

-   `@td.sql.query`: the text of the query that produced it.
-   `@td.sql.initial_values`: the parameter values it ran with, as JSON, including `td_snapshot_time` when the query names it.

`src_cfg={"tabsdata.src_metadata.drop": True}` leaves them off.

Metadata columns example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.clickhouse import ClickHouseSrc


@publisher(
    source=ClickHouseSrc(
        queries=["SELECT * FROM analytics.orders"],
        src_cfg={"tabsdata.src_metadata.drop": True},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

##### Row order

-   A query's `ORDER BY` is not guaranteed to hold in the table. Tabsdata tables keep no row order.
-   Sort in the function when the order matters.

Row order example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.clickhouse import ClickHouseSrc


@publisher(
    source=ClickHouseSrc(
        queries=["SELECT * FROM analytics.orders"],
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders.sort("id")
```

##### Type mapping

The type mapping follows ClickHouse's Parquet output:

| ClickHouse | Tabsdata |
| --- | --- |
| `Int8` to `Int64`, `UInt8` to `UInt64` | the integer of the same size |
| `Float32`, `Float64` | `Float32`, `Float64` |
| `Decimal(p, s)` | `Decimal` |
| `Bool` | `Boolean` |
| `String` | `String` |
| `Date32` | `Date` |
| `DateTime64(3)`, `DateTime64(6)` | `Datetime` in `UTC`, in milliseconds or microseconds |
| `Array(T)` | `List` |
| `Tuple(...)` | `Struct` |
| `Nullable(T)`, `LowCardinality(T)` | as `T` |
| `Date`, `DateTime`, `UUID`, `Map` and others | convert them (see [Queries](#queries)) |

### Operational notes

##### Export

-   A run exports every query before the function gets any table.
-   The publisher reads the staged files, not live query results.

##### Staging folders

-   Each publisher has a staging folder of its own, `<base_path>/<function id>/`.
-   Each run exports into a folder of its own under it, with one `<n>/data.parquet` per query. `<n>` is the query's position in `queries`.
-   Nothing else under `base_path` is touched. Several publishers and subscribers can share a `base_path`.

Staging layout example

```text
<base_path>/
└── <function id>/          # one folder per publisher
    └── <run>/              # one folder per run
        ├── 0/data.parquet  # result of the first query
        └── 1/data.parquet  # result of the second query
```

##### Cleanup

-   A run empties the publisher's folder before it exports.
-   A run deletes its own folder once it has read every table, or when it fails.
-   A run that is killed may leave files. The next run of the same function removes them.
-   If the function will not run again, delete its folder. A bucket lifecycle rule can also expire objects under `base_path` after a day or more.

##### Staging endpoints

-   S3 uses AWS unless `obstore.endpoint` is set.
-   Azure uses `core.windows.net` unless `obstore.endpoint` is set.

##### GCS staging

-   Tabsdata reads and deletes the staged files with the service-account JSON (`credentials`).
-   ClickHouse writes them with the HMAC keys (`hmac_credentials`), through the S3-compatible endpoint `storage.googleapis.com`.
-   A custom endpoint is refused with `CLICKHOUSE_12`.

## Errors

Tabsdata does not contact ClickHouse or the staging service when the collection is created. Connection, permission and query errors appear when the function runs:

| Code | When |
| --- | --- |
| `CLICKHOUSE_14` | The connection definition is invalid (collection create or update). |
| `CLICKHOUSE_15` | The `ClickHouseSrc` is invalid (function registration). |
| `SQL_COMMON_12` | `initial_values` names `td_snapshot_time`. |
| `SQL_COMMON_13` | A query names a parameter `initial_values` gives no value for. |
| `SQL_COMMON_14` | A stored parameter value is not a string, finite number or boolean (for example a value set with `ctx.set_attr` to `None` or a list). |
| `CLICKHOUSE_7` | The staging location is not one of the supported location classes. |
| `CLICKHOUSE_16` | ClickHouse cannot be reached, or rejects the credentials. |
| `CLICKHOUSE_17` | ClickHouse could not run query `n` or write its result to the staging area (the message names the query's position; the cause carries ClickHouse's error, such as a syntax error or a missing grant). |
| `CLICKHOUSE_18`, `CLICKHOUSE_19` | A `conn_cfg` key has no `clickhouse_connect.` prefix, or names a value the connector sets itself (collection create or update). |
| `CLICKHOUSE_20` | Tabsdata could not list or delete the staged files. The message names the folder. Check the location's bucket, credentials and `base_path`. |
