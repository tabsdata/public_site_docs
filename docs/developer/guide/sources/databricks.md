# Databricks Source

> Reference for the Tabsdata Databricks connector.

Source: https://docs.tabsdata.com/developer/guide/sources/databricks

The `DatabricksSrc` connector can be used by a publisher function to read data from Databricks into a Tabsdata table.

For each query, the connection's SQL warehouse runs `INSERT OVERWRITE DIRECTORY '/Volumes/...' USING PARQUET <query>`. It writes the result as Parquet files into the connection's volume. Tabsdata then reads the files:

| Connection | Volume | How Tabsdata reads the files |
| --- | --- | --- |
| Without `staging` | Managed or external | Through the workspace's Files API. The files are downloaded to the function's working directory, which must have room for them. |
| With `staging` | External, over the `staging` location | In the bucket or container, with the location's own credentials. The files are not downloaded whole. They do not go through the workspace. |

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.databricks import DatabricksSrc


@publisher(
    source=DatabricksSrc(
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

-   A Databricks SQL warehouse.
-   A Unity Catalog volume. When Tabsdata runs on Kubernetes or in Snowflake, it must be an external volume, with its cloud location in `staging`. See [On Kubernetes or in Snowflake](#on-kubernetes-or-in-snowflake).
-   Without `staging`, room in the function's working directory for the exported files of all the queries of a run.

## Step 1: Complete Databricks Configuration

Before building in Tabsdata, several configuration steps need to be completed within Databricks. This includes the following steps:

1.  **Databricks user:** the token's user requires access to the tables the queries read, the volume and the SQL warehouse
2.  **External volume:** required when Tabsdata runs on Kubernetes or in Snowflake, optional elsewhere

Please use the following instructions below to do so.

Databricks Setup Instructions

### Step 1: Give the token's user its privileges

The token's user runs the queries and exports their results into the volume. Give it the following privileges:

-   `USE CATALOG` and `USE SCHEMA` on the catalogs and schemas of the tables and of the volume.
-   `SELECT` on every table or view the queries read.
-   `READ VOLUME` and `WRITE VOLUME` on the volume, with or without `staging`.
-   `CAN USE` on the SQL warehouse. Without it, the error says that the warehouse was not found.

Note the workspace URL and the user's personal access token for now. They go into your connection's `host_url` and `token` fields.

### Step 2: Set up an external volume (optional)

To read the exported files in your own bucket or container, the volume must be an external one, with its cloud location in `staging`. This is required when Tabsdata runs on Kubernetes or in Snowflake. See [Set up an external volume](#set-up-an-external-volume) and [Permissions on the bucket](#permissions-on-the-bucket).

Note the location's credentials for now. They go into your connection's `staging` `credentials` field.

## Step 2: Databricks Connection Setup

Databricks publishers use `DatabricksSrcConn` to define the workspace, the token, the volume the queries are exported into and the SQL warehouse that runs them.

conn-databricks-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.databricks:DatabricksSrcConn
spec:
  host_url: 'secret:https://example.cloud.databricks.com'
  token: 'secret:example-token'
  volume: 'main.staging.landing'
  warehouse: 'Reporting Warehouse'
```

-   required
    
-   required
    
-   required
    
-   optional
    
-   required
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type databricks-bulk-in --file conn-databricks-in.yaml
    ```
    
2.  Edit the file with your connection details and credentials. Fill in the following fields:
    
    -   `host_url` and `token`: the workspace URL and the personal access token from [Databricks Setup Instructions](#databricks-setup-instructions)
    -   `volume`: the Unity Catalog volume, as `catalog.schema.volume`
    -   `warehouse`: the SQL warehouse's id or name
    -   `staging`, for an external volume: see [Connection parameters](#connection-parameters)
    -   `catalog` and `schema`, if table names in the queries are not fully qualified
    
    The template has the `staging` block commented out, in its Amazon S3 form. Uncomment and fill it to read an external volume's files in its own bucket.
    
    The other fields are optional. See [Connection parameters](#connection-parameters) for their defaults.
    
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-databricks-in.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name databricks_in --conn-file conn-databricks-in.yaml
    
    # update an existing collection
    tdk collection update --name databricks_in --conn-file conn-databricks-in.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name databricks_in --conn-file conn-databricks-in.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use the connector of its connection. Transformers go in a collection of their own.
-   Creating a source or destination collection requires permission to manage the project.
-   `tdk connection validate` checks the file only. Connection errors appear when the publisher runs.

## Step 3: Databricks Publisher Setup

Once your Connection is registered in Tabsdata, the next step is to make a Tabsdata publisher function. The publisher is where you specify the queries you want to run against Databricks and which Tabsdata Tables you want to write the results into.

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.databricks import DatabricksSrc


@publisher(
    source=DatabricksSrc(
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
    
2.  Register the publisher in the collection that contains your Databricks Connection:
    
    ```bash
    tdk fn register --coll databricks_in --path publish_orders.py::publish_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into Databricks as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function, like a subscriber or a publisher, to read or write data in external systems. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems during execution.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to Databricks in Tabsdata.
2.  Build a Tabsdata publisher that uses the Databricks connector and the connection created in the previous step to read from Databricks.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Databricks Connection

conn-databricks-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.databricks:DatabricksSrcConn
spec:
  host_url: 'secret:https://example.cloud.databricks.com'
  token: 'secret:example-token'
  volume: 'main.staging.landing'
  warehouse: 'Reporting Warehouse'
  catalog: 'main'
  schema: 'sales'
```

### Connection parameters

parameter

`host_url`Secretrequired

Databricks workspace URL.

It accepts a secret reference.

parameter

`token`Secretrequired

Databricks personal access token.

See Step 1 of [Databricks Setup Instructions](#databricks-setup-instructions) for the privileges of its user.

parameter

`volume`strrequired

Unity Catalog volume the queries are exported into, as `[catalog.][schema.]volume`.

Quote a part that has special characters with backticks. A partial name is completed from the connection's `catalog` and `schema`. If they are not set either, the publisher fails when it runs (`DATABRICKS_30`). Without `staging` it can be a managed or an external volume. With `staging` it must be an external one.

parameter

`staging`CloudLocationoptional

Cloud location of `volume`, an external volume.

An `S3Location`, `AzBlobLocation` or `GCSLocation`. Tabsdata then reads the exported files in the bucket or container itself. The location must be the volume's storage location or a folder of it. See [Match `staging` to the volume](#match-staging-to-the-volume). **It must be set when Tabsdata runs on Kubernetes or in Snowflake.**

| Field | `S3Location` | `AzBlobLocation` | `GCSLocation` | Description |
| --- | --- | --- | --- | --- |
| `bucket` | required |  | required | The bucket's name. |
| `container` |  | required |  | The container's name. |
| `region` | required |  |  | The bucket's AWS region, such as `us-east-1`. |
| `credentials` | `AwsAccessSecretKey`, required | `AzureAccountKey`, required | `GCPJson`, required | What Tabsdata uses to write, list, read and delete the staged files. They are not sent to Databricks. |
| `base_path` | optional | optional | optional | The folder to stage under: the volume's folder in the bucket, or one inside it. Starts with `/` and does not end with `/`. Default `/`. |
| `cfg` | optional | optional | optional | `obstore.*` keys for the client Tabsdata writes the files with. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options). A key that sets an endpoint is refused. An S3-compatible service cannot be used. |

Azure Blob Storage `staging` example

```yaml
  staging:
    kind: databricksAzBlobLocation
    apiVersion: '1.0'
    type: tabsdatak.conn.databricks:AzBlobLocation
    spec:
      container: 'staging'
      base_path: '/tabsdata/databricks'
      credentials:
        kind: azureAccountKeyCredentials
        apiVersion: '1.0'
        type: tabsdatak.conn.common.types:AzureAccountKey
        spec:
          account_name: '$secret:AZURE_ACCOUNT_NAME'
          account_key: '$secret:AZURE_ACCOUNT_KEY'
```

Google Cloud Storage `staging` example

```yaml
  staging:
    kind: databricksGCSLocation
    apiVersion: '1.0'
    type: tabsdatak.conn.databricks:GCSLocation
    spec:
      bucket: 'acme-staging'
      base_path: '/tabsdata/databricks'
      credentials:
        kind: gcpJsonCredentials
        apiVersion: '1.0'
        type: tabsdatak.conn.common.types:GCPJson
        spec:
          json: '$secret:GCP_SERVICE_ACCOUNT_JSON'
```

parameter

`warehouse`strrequired

SQL warehouse the statements run on: its id or its name.

An id is 16 lowercase hexadecimal characters. The connector looks the value up as an id first, and as a name when no warehouse has that id. A connection that names no warehouse, or one the workspace does not have, fails when the publisher runs. The field is optional in the file.

parameter

`warehouse_id`stroptional

Deprecated. Put the id in `warehouse`.

The two cannot be set together (`DATABRICKS_2`).

parameter

`catalog`stroptional

Default catalog for partially qualified table names.

parameter

`schema`stroptional

Default schema for partially qualified table names.

It requires `catalog` (`DATABRICKS_2`).

parameter

`entity_whitelist`list\[str\]optional

A YAML list of regular expressions.

Tabsdata checks that it is a list of valid regular expressions, but it has no effect yet. Leave it out.

parameter

`conn_cfg`dictoptional

Optional settings of the Databricks libraries.

Each key is passed on, without its prefix, to the library the prefix names:

| Key | Goes to | Used by | Examples of `<name>` |
| --- | --- | --- | --- |
| `databricks.sdk.<name>` | The workspace client (`databricks.sdk.config.Config`) | A publisher's queries and files. A subscriber's files. | `http_timeout_seconds`, `retry_timeout_seconds`, `skip_verify`, `max_connections_per_pool`, `rate_limit` |
| `databricks.sql.<name>` | `databricks.sql.connect` | A subscriber's loads. It has no effect on a publisher. | `session_configuration`, `_socket_timeout` |

-   A key with another prefix, or none, is refused (`DATABRICKS_31`).
-   A key the connector sets itself is refused (`DATABRICKS_32`): the host, the token, the authentication type and the warehouse's path.
-   Timeouts are set here, and only here. The function config has none.

### Publisher function

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TransactionCtx, publisher
from tabsdatak.conn.databricks import DatabricksSrc


@publisher(
    source=DatabricksSrc(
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

SQL queries the publisher runs against Databricks. See [Queries](#queries).

parameter

`initial_values`dictoptional

First-run values of the named parameters in `queries`, written `:name`. See [Named parameters](#named-parameters).

parameter

dictoptional

Additional source configuration.

An invalid `DatabricksSrc` fails registration with `DATABRICKS_3`.

parameter

`databricks.logging_level`intoptional

Log level of the connector in the function's log.

parameter

`tabsdata.src_metadata.drop`booloptionaldefault: False

`True` leaves the `@td.sql.query` and `@td.sql.initial_values` columns off (see [Query results](#query-results)).

### Publisher Read Behavior

#### Queries

Each element in `queries` represents one source slot and maps by position to an argument of the publisher function.

##### Table names

-   One- and two-part table names use the connection's `catalog` and `schema`. Fully qualified names override them.

Table names example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.databricks import DatabricksSrc


# Connection: catalog: 'main', schema: 'sales'
@publisher(
    source=DatabricksSrc(
        queries=[
            "SELECT * FROM main.sales.orders",  # fully qualified
            "SELECT * FROM customers",          # catalog and schema from the connection
        ],
    ),
    output_tables=["orders", "customers"],
)
def publish_orders(orders: TableFrameSpec, customers: TableFrameSpec):
    return orders, customers
```

##### Column names

-   A query cannot return two columns with the same name. A Parquet file cannot hold them.
-   Give one of them an alias.

Column names example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.databricks import DatabricksSrc


@publisher(
    source=DatabricksSrc(
        queries=[
            "SELECT o.id, c.id AS customer_id FROM sales.orders AS o"
            " JOIN sales.customers AS c ON o.customer_id = c.id",
        ],
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

##### Types to convert

-   `MAP`, `VARIANT`: the publisher fails. Convert them in the query with `to_json(col)`, which gives their text.

Types to convert example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.databricks import DatabricksSrc


@publisher(
    source=DatabricksSrc(
        queries=[
            "SELECT id, to_json(attributes) AS attributes FROM sales.orders",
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

-   Every parameter a query names must have a value in `initial_values`, except `:td_snapshot_time`. Registration does not check it. A missing one fails the run with `DATABRICKS_12`.
-   `initial_values` cannot name `td_snapshot_time` (`SQL_COMMON_12`).
-   Parameters bind values such as IDs and timestamps, not identifiers. Catalog, schema and table names have to be written into the query, or set with `catalog` and `schema` on the connection.

Parameter values example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.databricks import DatabricksSrc


@publisher(
    source=DatabricksSrc(
        # The table name is written into the query. Only the value is a parameter.
        queries=["SELECT * FROM sales.orders WHERE region = :region"],
        initial_values={"region": "EU"},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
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
from tabsdatak.conn.databricks import DatabricksSrc


@publisher(
    source=DatabricksSrc(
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

-   Databricks' `current_timestamp()`, read once when the run starts, before any query runs.
-   It is bound as a `TIMESTAMP` (UTC). Every query of the run that names it gets the same value.
-   It cannot be set in `initial_values` (`SQL_COMMON_12`).
-   When no query names it, the connector does not read it.

##### Bounding a run

-   It gives every query of a run the same upper bound. Rows written while the run reads are left to the next run.
-   Related tables are cut at the same moment.

##### Carrying the bound over

-   To carry the bound over to the next run, the function can store the value it was given as the next `since`.
-   The value is in the `@td.sql.initial_values` column of each table. It can also be selected in the query: `SELECT *, :td_snapshot_time AS snapshot FROM ...`.

##### Delta time travel

-   `TIMESTAMP AS OF :td_snapshot_time` does not work in general. Delta refuses a timestamp later than the table's last commit (`DELTA_TIMESTAMP_GREATER_THAN_COMMIT`).
-   A table with no commit since the run started, which is the usual case, has none that late. Bound the rows with a column instead.

td\_snapshot\_time example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TransactionCtx, publisher
from tabsdatak.conn.databricks import DatabricksSrc


@publisher(
    source=DatabricksSrc(
        queries=[
            "SELECT * FROM sales.orders"
            " WHERE updated_at > :since AND updated_at <= :td_snapshot_time",
            "SELECT * FROM sales.order_lines"
            " WHERE updated_at > :since AND updated_at <= :td_snapshot_time",
        ],
        initial_values={"since": "1970-01-01T00:00:00+00:00"},
    ),
    output_tables=["orders", "order_lines"],
)
def publish_orders(
    orders: TableFrameSpec, order_lines: TableFrameSpec, ctx: TransactionCtx
):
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
from tabsdatak.conn.databricks import DatabricksSrc


@publisher(
    source=DatabricksSrc(
        queries=["SELECT * FROM sales.orders"],
        src_cfg={"tabsdata.src_metadata.drop": True},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

##### Timestamps

-   A `TIMESTAMP` column reads as a timestamp in microseconds, in `UTC`.
-   A `TIMESTAMP` inside an array, a map or a struct reads with no time zone, in nanoseconds.
-   A `TIMESTAMP_NTZ` column reads in microseconds with no time zone.

##### Row order

-   Databricks can write a result in several files. A query's `ORDER BY` is not guaranteed to hold in the table.
-   Sort in the function when the order matters.

Row order example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.databricks import DatabricksSrc


@publisher(
    source=DatabricksSrc(
        queries=["SELECT * FROM sales.orders"],
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders.sort("id")
```

##### Type mapping

| Databricks | Tabsdata |
| --- | --- |
| `TINYINT`, `SMALLINT`, `INT`, `BIGINT` | `Int8`, `Int16`, `Int32`, `Int64` |
| `FLOAT`, `DOUBLE` | `Float32`, `Float64` |
| `DECIMAL(p, s)` | `Decimal(p, s)` |
| `BOOLEAN` | `Boolean` |
| `STRING` | `String` |
| `BINARY` | `Binary` |
| `DATE` | `Date` |
| `TIMESTAMP` | `Datetime` (microseconds, `UTC`) |
| `TIMESTAMP_NTZ` | `Datetime` (microseconds, no time zone) |
| `ARRAY<T>` | `List` |
| `STRUCT<...>` | `Struct` |
| `MAP`, `VARIANT` | convert them with `to_json(col)` (see [Queries](#queries)) |

### Operational notes

##### Export

-   A run exports every query before the function gets any table.
-   The publisher reads the exported files, not live query results.
-   The queries run on the connection's SQL warehouse.

##### Staging folders

-   Each publisher has a folder of its own in the volume, named by the function's id.
-   Each run exports into a folder of its own under it, with one `<n>/` folder per query. `<n>` is the query's position in `queries`.
-   Databricks can write a result in several files.
-   Nothing else in the volume is touched. Several functions, and other data, can share it.

Staging layout example

```text
/Volumes/<catalog>/<schema>/<volume>/
└── <function id>/      # one folder per publisher
    └── <run>/          # one folder per run
        ├── 0/          # files of the first query
        └── 1/          # files of the second query
```

##### Cleanup

-   A run empties the publisher's folder before it exports.
-   A run deletes its own folder once it has read every table, or when it fails.
-   A run that is killed may leave files. The next run of the same function removes them.

## Upgrading from 2.5.0

The code of a publisher does not change. A valid connection stays valid, except for `conn_cfg`. Check these:

-   **Privileges on the volume.** A publisher connection always required `volume`, but the publisher did not use it. It does now. The connection's user needs `READ VOLUME` and `WRITE VOLUME` on it. Without them, the publisher fails when it runs.
-   **`conn_cfg`.** Earlier releases accepted any key and ignored it. Now each key is passed to a Databricks library. A key without one of the prefixes `databricks.sdk.` or `databricks.sql.` is an error (`DATABRICKS_31`).
-   **`warehouse`.** It took a name. It now takes an id or a name. `warehouse_id` still works and is deprecated.
-   **`TIMESTAMP` columns.** They read as timestamps in `UTC`. Before, they carried the session's time zone name, for example `Etc/UTC`. The instants are the same.
-   **Duplicate column names.** A query can no longer return two columns with the same name.

## Errors

Tabsdata does not contact Databricks when the collection is created. Connection, permission and query errors appear when the function runs.

| Code | When |
| --- | --- |
| `DATABRICKS_1` | The connection definition is invalid (collection create or update). |
| `DATABRICKS_2` | Two fields contradict each other: `warehouse` with `warehouse_id`, or `schema` without `catalog`. |
| `DATABRICKS_14` to `DATABRICKS_17` | A catalog, schema, warehouse, warehouse id or volume name is malformed. |
| `DATABRICKS_24`, `DATABRICKS_25`, `DATABRICKS_26` | The `staging` location (S3, Azure, GCS) is invalid. |
| `DATABRICKS_27` | The location's `cfg` sets a custom endpoint. |
| `DATABRICKS_31`, `DATABRICKS_32` | A `conn_cfg` key has no known prefix, or names a setting the connector sets itself. |
| `DATABRICKS_3` | The `DatabricksSrc` is invalid (function registration). |
| `SQL_COMMON_12` | `initial_values` names `td_snapshot_time` (function registration). |
| `DATABRICKS_5` | Databricks cannot be reached, rejects the token, or has no such warehouse. The message names the host. |
| `DATABRICKS_23` | A query names `:td_snapshot_time` and Databricks could not run `SELECT current_timestamp()` on the connection's warehouse. The message names the host; the cause carries Databricks' error. |
| `DATABRICKS_12` | A query names a parameter that `initial_values` gives no value for. |
| `DATABRICKS_6` | Databricks could not run query `n` or export its result. The message gives the query's position; the cause carries Databricks' error, such as a syntax error or a missing `SELECT` or `WRITE VOLUME`. |
| `DATABRICKS_28` | Tabsdata could not list, read or delete the exported files, in the volume or in the `staging` location. The message names the folder. |
| `DATABRICKS_29` | The `staging` location is not inside the volume's storage location. |
| `DATABRICKS_30` | The volume's name is partial, and the connection has no `catalog` or `schema` to complete it. |

## Staging

The publisher and the subscriber move data through the connection's Unity Catalog volume, as Parquet files. For a publisher, the SQL warehouse exports each query's result into the volume. Tabsdata then reads the files. For a subscriber, Tabsdata writes each table into the volume. Databricks loads the files from there.

Without `staging`, Tabsdata reads and writes the files through the workspace's Files API. The volume can be a managed or an external one. With `staging`, the volume is an external one. Tabsdata reads and writes its files in your own bucket or container, with the location's credentials.

Databricks always reads and writes the files at their path in the volume, `/Volumes/<catalog>/<schema>/<volume>/...`. The location's credentials are not sent to Databricks.

| Location | Class |
| --- | --- |
| Amazon S3 | `S3Location` |
| Azure Blob Storage | `AzBlobLocation` |
| Google Cloud Storage | `GCSLocation` |

### On Kubernetes or in Snowflake

When Tabsdata runs on Kubernetes or in Snowflake, you must use an external volume and set `staging`.

There, Tabsdata reaches only the hosts its network policies allow. With `staging`, the storage endpoints are explicit, those of your own bucket or container. You can add them to the ingress and egress network policies. Without it, Tabsdata moves files through the cloud storage behind the volume, at endpoints that Databricks chooses. They may vary. They are hard to pinpoint in a policy. This is so for a managed volume, and for an external volume without `staging`.

Tabsdata does not check this when you create the collection. Without `staging`, the function fails when it runs, if the policy blocks the storage endpoint.

### Network access

Allow Tabsdata to reach these hosts, on port 443:

| For | Hosts |
| --- | --- |
| Databricks | The workspace's host, from `host_url` |
| Amazon S3 | `<bucket>.s3.<region>.amazonaws.com`, `s3.<region>.amazonaws.com` |
| Azure | `<storage account>.blob.core.windows.net` |
| Google Cloud Storage | `storage.googleapis.com`, `oauth2.googleapis.com` |

-   **Egress:** add the hosts to the Kubernetes network policy, or to the firewall in front of the cluster. When Tabsdata runs in Snowflake, they go in the external access integration that the account administrator approves.
-   **Ingress:** if the bucket or container restricts who can reach it, let in both Tabsdata and Databricks.

### Set up an external volume

An administrator does this once, in Databricks:

1.  Create a storage credential: the cloud identity Databricks uses to reach the bucket. It is an IAM role on AWS, a managed identity on Azure, or a service account on Google Cloud.
    
2.  Create an external location over the bucket's folder, with that storage credential.
    
3.  Create an external volume over the external location, or over a folder of it. Grant the token's user its privileges on the volume:
    
    ```sql
    CREATE EXTERNAL VOLUME main.default.tabsdata_stage_ext
      LOCATION 's3://acme-staging/tabsdata';
    
    -- For a subscriber
    GRANT READ VOLUME ON VOLUME main.default.tabsdata_stage_ext TO `<user>`;
    
    -- For a publisher
    GRANT READ VOLUME, WRITE VOLUME ON VOLUME main.default.tabsdata_stage_ext TO `<user>`;
    ```
    

A subscriber needs `READ VOLUME`. A publisher needs `READ VOLUME` and `WRITE VOLUME`. Databricks writes the exported files as the token's user. The token's user needs no privilege on the storage credential or on the external location.

### Match `staging` to the volume

`staging` must be the storage location of the volume, or a folder inside it:

| Location | Storage location of the volume |
| --- | --- |
| `S3Location` | `s3://<bucket>/<path>` |
| `AzBlobLocation` | `abfss://<container>@<storage account>.dfs.core.windows.net/<path>` |
| `GCSLocation` | `gs://<bucket>/<path>` |

`base_path` is `/<path>`, or a folder under it. For a volume over `s3://acme-staging/tabsdata`, use the bucket `acme-staging` and a `base_path` of `/tabsdata`, or of a folder such as `/tabsdata/databricks`. If they do not match, the function fails when it runs, with `DATABRICKS_29`.

Give `volume` its full name, `catalog.schema.volume`. In a subscriber, a partial name is completed from each destination table's catalog and schema. Tables in different schemas would then use different volumes, while `staging` is the location of only one.

### Permissions on the bucket

These are for Tabsdata: the credentials in `staging`. Databricks uses its own storage credential.

| Cloud | What the credentials must be allowed |
| --- | --- |
| Amazon S3 | On the bucket: `s3:ListBucket`. On the objects under `base_path`: `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject`, `s3:AbortMultipartUpload`. |
| Azure | The storage account key, which gives full access to the account. The account must be an Azure Data Lake Storage one, with the hierarchical namespace enabled. |
| Google Cloud Storage | `Storage Legacy Bucket Reader` and `Storage Object User` on the bucket. |
