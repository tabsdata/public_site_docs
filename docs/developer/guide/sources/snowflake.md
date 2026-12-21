# Snowflake Source

> Reference for the Tabsdata Snowflake connector.

Source: https://docs.tabsdata.com/developer/guide/sources/snowflake

A publisher function can use the `SnowflakeSrc` connector to read data from Snowflake into a Tabsdata table.

Snowflake exports each query's result as Parquet files to the connection's `staging` location, with `COPY INTO @<stage>/... FROM (<query>)` onto a temporary external stage the connector creates over it. Tabsdata then reads the files where they are, in the bucket or container.

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.snowflake import SnowflakeSrc


@publisher(
    source=SnowflakeSrc(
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

-   The database, schema and warehouse already exist.
-   A bucket or container for staging in Amazon S3, Azure Blob Storage or Google Cloud Storage.

## Step 1: Complete Snowflake and Storage Configuration

Before building in Tabsdata, several configuration steps need to be completed within Snowflake and your cloud storage. This includes the following steps:

1.  **Snowflake role:** the role for the connection requires `USAGE` on the warehouse, database and schema, and `SELECT` on the tables the queries read
2.  **Staging credentials:** the credentials for the staging location require permissions to list, read, write and delete objects. A GCS bucket also needs a Snowflake storage integration.

Please use the following instructions below to do so.

Snowflake Setup Instructions

### Step 1: Set up the Snowflake role

The role runs the queries and exports their results. Give it the following privileges:

-   `USAGE` on the warehouse.
-   `USAGE` on the database and schema of the connection, and on the database and schema of every table the queries read.
-   `SELECT` on every table or view the queries read.
-   `USAGE` on the storage integration, when the `staging` location names one.

Note the user name and password for now. They go into your connection's `credentials` field. The role goes into `role`.

### Step 2: Create the staging credentials

The staging credentials list, read, write and delete objects under the staging `base_path`. Create credentials for your staging location:

-   Amazon S3: an AWS access key (`AwsAccessSecretKey`)
-   Azure Blob Storage: an account key (`AzureAccountKey`)
-   Google Cloud Storage: a service-account JSON key (`GCPJson`)

A GCS bucket also needs a Snowflake storage integration that allows it. For S3 and Azure, an integration is optional. An account administrator creates it. See [Staging locations](#staging-locations) for how Snowflake reaches the location with and without one.

Note the credentials for now. They go into your connection's `staging` `credentials` field. The integration's name goes into `storage_integration`.

## Step 2: Snowflake Connection Setup

Snowflake publishers use `SnowflakeSrcConn` to define the account, the credentials, the defaults of the session and the cloud location the query results are exported to. Its fields are those of `SnowflakeDestConn` without `stage`, and with `staging` required. The two are different types. A source collection and a destination collection each need their own connection file.

conn-snowflake-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.snowflake:SnowflakeSrcConn
spec:
  account: 'ABCDEFG-XY12345'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_reader'
      password: 'secret:example-password'
  staging:
    kind: snowflakeS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.snowflake:S3Location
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
      base_path: '/snowflake-in'
```

-   required
    
-   required
    
-   required
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type snowflake-bulk-in --file conn-snowflake-in.yaml
    ```
    
2.  Edit the file with your connection details and credentials. Fill in the following fields:
    
    -   `account`: your Snowflake account identifier
    -   `credentials`: `user` and `password` from [Snowflake Setup Instructions](#snowflake-setup-instructions)
    -   `staging`:
        -   `bucket` and `region` of the S3 staging bucket
        -   `credentials`: `access_key_id` and `secret_access_key` from [Snowflake Setup Instructions](#snowflake-setup-instructions)
        -   `storage_integration`, if you use one
    -   `role`, `database`, `schema` and `warehouse`, if the user's defaults do not fit
    
    If the template has no `staging` block, copy it from [Snowflake Connection](#snowflake-connection). For Azure Blob or GCS staging, see `staging` in [Connection parameters](#connection-parameters).
    
    The other fields are optional. See [Connection parameters](#connection-parameters) for their defaults.
    
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-snowflake-in.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name snowflake_in --conn-file conn-snowflake-in.yaml
    
    # update an existing collection
    tdk collection update --name snowflake_in --conn-file conn-snowflake-in.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name snowflake_in --conn-file conn-snowflake-in.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use the connector of its connection. Transformers go in a collection of their own.
-   Creating a source or destination collection requires permission to manage the project.
-   `tdk connection validate` checks the file only. Connection errors appear when the publisher runs.

## Step 3: Snowflake Publisher Setup

Once your Connection is registered in Tabsdata, the next step is to make a Tabsdata publisher function. The publisher is where you specify the queries you want to run against Snowflake and which Tabsdata Tables you want to write the results into.

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.snowflake import SnowflakeSrc


@publisher(
    source=SnowflakeSrc(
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
    
2.  Register the publisher in the collection that contains your Snowflake Connection:
    
    ```bash
    tdk fn register --coll snowflake_in --path publish_orders.py::publish_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into Snowflake as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function, like a subscriber or a publisher, to read or write data in external systems. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems during execution.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to Snowflake in Tabsdata.
2.  Build a Tabsdata publisher that uses the Snowflake connector and the connection created in the previous step to read from Snowflake.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Snowflake Connection

conn-snowflake-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.snowflake:SnowflakeSrcConn
spec:
  account: 'ABCDEFG-XY12345'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_reader'
      password: 'secret:example-password'
  staging:
    kind: snowflakeS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.snowflake:S3Location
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
      base_path: '/snowflake-in'
  role: 'TABSDATA_READER'
  database: 'ANALYTICS'
  schema: 'SALES'
  warehouse: 'TABSDATA_WH'
```

### Connection parameters

parameter

`account`strrequired

Snowflake account identifier, such as `ABCDEFG-XY12345`.

Letters, digits, dots, hyphens and underscores, starting and ending with a letter or digit. Tabsdata connects to `<account>.snowflakecomputing.com` on port 443.

parameter

`credentials`UserPasswordrequired

Snowflake user, and its password or a programmatic access token (PAT).

Cloud storage credentials are configured separately under `staging`. See Step 1 of [Snowflake Setup Instructions](#snowflake-setup-instructions).

parameter

`staging`CloudLocationrequired

Cloud location Snowflake exports the query results to.

Use one of the location classes from `tabsdatak.conn.snowflake`:

| Location | Required fields | Credentials | What Snowflake writes with |
| --- | --- | --- | --- |
| `S3Location` | `bucket`, `region`, `credentials` | `AwsAccessSecretKey` | The same access key, or the storage integration when one is set. |
| `AzBlobLocation` | `container`, `credentials` | `AzureAccountKey` | A SAS token for the container, signed with the account key and valid for one day, or the storage integration when one is set. |
| `GCSLocation` | `bucket`, `credentials`, `storage_integration` | `GCPJson` | The storage integration, always. |

Each location also takes:

-   `base_path`: the folder in the bucket. Defaults to `/`. Any other value starts with `/` and has no trailing `/`.
-   `storage_integration`: the name of a Snowflake storage integration allowed on the location. Required for GCS, optional for S3 and Azure. With one, no key or token is sent to Snowflake.
-   `cfg`: `obstore.*` keys for the object store client. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options). A custom endpoint is refused (`SNOWFLAKE_32`). Snowflake reaches the location at the cloud's own endpoint.

Tabsdata lists, reads and deletes the exported files with the location's `credentials`.

Azure Blob Storage `staging` example

```yaml
  staging:
    kind: snowflakeAzBlobLocation
    apiVersion: '1.0'
    type: tabsdatak.conn.snowflake:AzBlobLocation
    spec:
      container: 'staging'
      base_path: '/snowflake-in'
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
    kind: snowflakeGCSLocation
    apiVersion: '1.0'
    type: tabsdatak.conn.snowflake:GCSLocation
    spec:
      bucket: 'acme-staging'
      base_path: '/snowflake-in'
      storage_integration: 'GCS_STAGING_INT'
      credentials:
        kind: gcpJsonCredentials
        apiVersion: '1.0'
        type: tabsdatak.conn.common.types:GCPJson
        spec:
          json: '$secret:GCP_SERVICE_ACCOUNT_JSON'
```

parameter

`role`stroptional

Role the session uses.

Without it, the session uses the user's default role. It is a Snowflake identifier: unquoted, or double-quoted for a case-sensitive name or one with special characters.

parameter

`database`stroptional

Default database of table names without one.

It is a Snowflake identifier: unquoted, or double-quoted for a case-sensitive name or one with special characters.

parameter

`schema`stroptional

Default schema of table names without one.

It requires `database` (`SNOWFLAKE_2`). It is a Snowflake identifier: unquoted, or double-quoted for a case-sensitive name or one with special characters.

The connector creates its temporary external stage in this schema. Without one, the stage goes in the `PUBLIC` schema of the connection's `database`. Without a `database` either, it goes in the default namespace of the Snowflake user, which must then have one.

parameter

`warehouse`stroptional

Warehouse the queries run on.

Without it, the queries run on the user's default warehouse. It is a Snowflake identifier: unquoted, or double-quoted for a case-sensitive name or one with special characters.

parameter

`conn_cfg`dictoptional

Optional settings of the Snowflake Python connector.

Each key is `snowflake.connector.<name>`, where `<name>` is a keyword of `snowflake.connector.connect`, such as `login_timeout`, `network_timeout`, `session_parameters`, `proxy_host` or `authenticator`.

-   A key with another prefix, or none, is refused (`SNOWFLAKE_36`).
-   A key the connector sets itself is refused (`SNOWFLAKE_37`): the account, the user, the password, the role, the database, the schema, the warehouse, `autocommit` and `paramstyle`, among others.
-   Timeouts are set here, and only here. The function config has none.

### Publisher function

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TransactionCtx, publisher
from tabsdatak.conn.snowflake import SnowflakeSrc


@publisher(
    source=SnowflakeSrc(
        queries=["SELECT * FROM sales.orders WHERE id > :last_id"],
        initial_values={"last_id": 0},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec, ctx: TransactionCtx) -> TableFrameSpec:
    row = orders.max_for("ID")
    if row is not None and row["ID"] is not None:
        ctx.set_attr("last_id", int(row["ID"]))
    return orders
```

### Publisher parameters

parameter

`queries`list\[str\]required

SQL queries the publisher runs against Snowflake, as a list of `SELECT` statements. See [Queries](#queries).

parameter

`initial_values`dictoptional

First-run values of the named parameters in `queries`, written `:name`. See [Named parameters](#named-parameters).

parameter

dictoptional

Additional source configuration.

An unknown key fails registration with `SNOWFLAKE_25`.

parameter

`snowflake.logging_level`intoptionaldefault: logging.ERROR

Log level of the connector, and of the Snowflake driver, in the function's log.

parameter

`tabsdata.src_metadata.drop`booloptionaldefault: False

`True` leaves the `@td.sql.query` and `@td.sql.initial_values` columns off (see [Query results](#query-results)).

parameter

`snowflake.max_file_size`intoptionaldefault: 16 MB

The size, in bytes, Snowflake aims each exported file at (`MAX_FILE_SIZE` of the `COPY INTO`).

A whole number greater than 0. Any other value fails registration with `SNOWFLAKE_28`. The size is approximate: a file can come out somewhat smaller or larger. A large result is exported as many files of about 16 MB each. A larger value, for example `268435456` (256 MB), gives fewer, larger files.

### Publisher Read Behavior

#### Queries

Each element in `queries` represents one source slot and maps by position to an argument of the publisher function.

##### Query format

-   Each query is a `SELECT` statement. A query can start with `WITH`.
-   The connector wraps each query in a `COPY INTO <location>` statement. A query must be a single statement.
-   A trailing `;` is accepted.

Query format example

publish\_big\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.snowflake import SnowflakeSrc


@publisher(
    source=SnowflakeSrc(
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

-   A table name may be fully qualified (`database.schema.table`).
-   Otherwise it resolves against the connection's `database` and `schema`. The session uses them before running the queries.

Table names example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.snowflake import SnowflakeSrc


# Connection: database: 'ANALYTICS', schema: 'SALES'
@publisher(
    source=SnowflakeSrc(
        queries=[
            "SELECT * FROM analytics.sales.orders",  # fully qualified
            "SELECT * FROM customers",               # database and schema from the connection
        ],
    ),
    output_tables=["orders", "customers"],
)
def publish_orders(orders: TableFrameSpec, customers: TableFrameSpec):
    return orders, customers
```

##### Column names

-   Snowflake upper-cases unquoted identifiers. `SELECT id FROM t` gives the function a column named `ID`.
-   To keep a name in lower case, quote an alias: `SELECT id AS "id" FROM t`.

Column names example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.snowflake import SnowflakeSrc


@publisher(
    source=SnowflakeSrc(
        queries=[
            "SELECT id FROM sales.orders",            # column ID
            'SELECT id AS "id" FROM sales.order_lines',  # column id
        ],
    ),
    output_tables=["orders", "order_lines"],
)
def publish_orders(orders: TableFrameSpec, order_lines: TableFrameSpec):
    return orders, order_lines
```

##### Types to convert

-   `TIMESTAMP_TZ`, `TIMESTAMP_LTZ`: Snowflake rejects the export. Convert the column to `TIMESTAMP_NTZ`, for example `CONVERT_TIMEZONE('UTC', col)::TIMESTAMP_NTZ`.
-   `VARIANT`, `OBJECT`, `ARRAY`: they come out as JSON text (`String`).

Types to convert example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.snowflake import SnowflakeSrc


@publisher(
    source=SnowflakeSrc(
        queries=[
            "SELECT id, CONVERT_TIMEZONE('UTC', created_at)::TIMESTAMP_NTZ AS created_at"
            " FROM sales.orders",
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
-   Parameters bind values such as IDs, timestamps and strings, not identifiers. Database, schema, table and column names have to be written into the query.

Parameter values example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.snowflake import SnowflakeSrc


@publisher(
    source=SnowflakeSrc(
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

-   `::` is not a parameter. `col::DATE` casts as usual.
-   To write a literal `:name` in a query, escape it as `\:name`. This applies inside a string literal as well as anywhere else.

Writing parameters example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.snowflake import SnowflakeSrc


@publisher(
    source=SnowflakeSrc(
        queries=[
            # ::DATE is a cast. :last_id is a parameter.
            "SELECT id, created_at::DATE AS created_on FROM sales.orders WHERE id > :last_id",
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

A `COPY INTO <location>` statement takes no bound parameters. The connector writes each value into the query as a literal of its type:

| Python value | Written as |
| --- | --- |
| `bool` | `TRUE` / `FALSE` |
| `int`, `float` | the number (negative numbers in parentheses) |
| `str` | `HEX_DECODE_STRING('<hex>')` |
| `:td_snapshot_time` | a `TIMESTAMP_TZ` in UTC, with microseconds |

A string is written as the hexadecimal form of its UTF-8 bytes, which Snowflake decodes.

A timestamp watermark is stored as a string. Convert it in the query, for example `WHERE updated_at > TO_TIMESTAMP_NTZ(:since)`.

Timestamp watermark example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TransactionCtx, publisher
from tabsdatak.conn.snowflake import SnowflakeSrc


@publisher(
    source=SnowflakeSrc(
        queries=["SELECT * FROM sales.orders WHERE updated_at > TO_TIMESTAMP_NTZ(:since)"],
        initial_values={"since": "2026-01-01 00:00:00"},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec, ctx: TransactionCtx) -> TableFrameSpec:
    row = orders.max_for("UPDATED_AT")
    if row is not None and row["UPDATED_AT"] is not None:
        ctx.set_attr("since", str(row["UPDATED_AT"]))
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
from tabsdatak.conn.snowflake import SnowflakeSrc


@publisher(
    source=SnowflakeSrc(
        queries=["SELECT * FROM sales.orders WHERE id > :last_id"],
        initial_values={"last_id": 0},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec, ctx: TransactionCtx) -> TableFrameSpec:
    row = orders.max_for("ID")
    if row is not None and row["ID"] is not None:
        ctx.set_attr("last_id", int(row["ID"]))
    return orders
```

#### `:td_snapshot_time`

`:td_snapshot_time` is a parameter the connector sets itself.

##### Value

-   Snowflake's `CURRENT_TIMESTAMP()`, read once when the run starts.
-   Every query of the run that names it gets the same value.
-   It cannot be set in `initial_values` (`SQL_COMMON_12`).

##### Reading one point in time

-   With Snowflake time travel, `AT(TIMESTAMP => :td_snapshot_time)` after every table the queries read makes all of them read the tables as they were at that one moment.
-   Rows that change while the run exports are left to the next run. Two related tables are read consistently.
-   A table alias goes after the clause: `FROM t AT(...) AS x`, not before it.

##### Time travel retention

-   The tables must keep time travel data: `DATA_RETENTION_TIME_IN_DAYS` of at least 1, the default.
-   The retention must cover the run. It is 1 day by default, and up to 90 days on Enterprise Edition and above.

td\_snapshot\_time example

publish\_orders.py

```python
@publisher(
    source=SnowflakeSrc(
        queries=[
            "SELECT * FROM sales.orders AT(TIMESTAMP => :td_snapshot_time)"
            " WHERE id > :since",
            "SELECT c.* FROM sales.customers AT(TIMESTAMP => :td_snapshot_time) AS c"
            " JOIN sales.orders AT(TIMESTAMP => :td_snapshot_time) AS o"
            " ON o.customer_id = c.id WHERE o.id > :since",
        ],
        initial_values={"since": 0},
    ),
    output_tables=["orders", "customers"],
)
def publish_orders(orders, customers, ctx):
    ...
```

#### Query results

Each entry in `queries` produces one source slot. The slots map by position to the publisher function arguments and then to `output_tables`.

##### Tables

-   A query that returns rows gives the function a table with the columns and types of its result.
-   A query that returns no rows gives the function an empty table with the result's columns and types.
-   On an empty table, code like `orders.max_for("ID")` returns `None`.

##### Empty results

-   Snowflake writes no file for an empty result.
-   To read the column types, the connector exports the query once more, joined to a single row. It reads the columns from that file.

##### Metadata columns

Every table carries two metadata columns:

-   `@td.sql.query`: the text of the query that produced it.
-   `@td.sql.initial_values`: the parameter values it ran with, as JSON, including `td_snapshot_time` when the query names it.

`src_cfg={"tabsdata.src_metadata.drop": True}` leaves them off.

Metadata columns example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.snowflake import SnowflakeSrc


@publisher(
    source=SnowflakeSrc(
        queries=["SELECT * FROM sales.orders"],
        src_cfg={"tabsdata.src_metadata.drop": True},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

##### Row order

-   Snowflake can write a result in several files (see `snowflake.max_file_size` in [Publisher parameters](#publisher-parameters)). Their rows reach the function in the order of the files' names.
-   A query's `ORDER BY` is not guaranteed to hold in the table. Sort in the function when the order matters.

Row order example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.snowflake import SnowflakeSrc


@publisher(
    source=SnowflakeSrc(
        queries=["SELECT * FROM sales.orders"],
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders.sort("ID")
```

##### Type mapping

The type mapping follows Snowflake's Parquet export:

| Snowflake | Tabsdata |
| --- | --- |
| `NUMBER(p, s)`, including `INTEGER` (`NUMBER(38, 0)`) | `Decimal(p, s)` |
| `FLOAT`, `DOUBLE`, `REAL` | `Float64` |
| `BOOLEAN` | `Boolean` |
| `VARCHAR`, `STRING`, `TEXT` | `String` |
| `BINARY` | `Binary` |
| `DATE` | `Date` |
| `TIME` | `Time` (microseconds) |
| `TIMESTAMP_NTZ` | `Datetime` (microseconds, no time zone) |
| `VARIANT`, `OBJECT`, `ARRAY` | `String` (JSON text) |
| `TIMESTAMP_TZ`, `TIMESTAMP_LTZ` | not exportable (see [Queries](#queries)) |

An integer column comes out as a decimal. Snowflake stores every integer as `NUMBER(38, 0)`. Cast it in the function if an integer type is needed, for example `pl.col("ID").cast(pl.Int64)`.

### Operational notes

##### Export

-   A run exports every query before the function gets any table.
-   The publisher reads the exported files, not live query results.

##### Staging folders

-   Each publisher has a folder of its own, `<base_path>/<function id>/`.
-   Each run exports into a folder of its own under it, with one `<n>/` folder per query. `<n>` is the query's position in `queries`.
-   Snowflake may split a large result into several files, each about `snowflake.max_file_size` bytes (16 MB by default).
-   Nothing else under `base_path` is touched. Function ids are unique. Several publishers and subscribers can share a `base_path`.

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
-   The temporary stage goes away with the session. Dropping it deletes no files.

##### Sessions and credits

-   The queries of a run run one after another, in one session, on the connection's warehouse. They consume warehouse credits as any query does.
-   The connector sets `UNLOAD_PARQUET_TIME_TIMESTAMP_MILLIS = FALSE` on its session. `TIME` and `TIMESTAMP_NTZ` values keep their microseconds.

##### Network policies

-   When Tabsdata runs on Kubernetes or in Snowflake, add the staging location's endpoints to the ingress and egress network policies. See [Network access](#network-access).

## Errors

Tabsdata does not contact Snowflake when the collection is created. Connection, permission and query errors appear when the function runs:

| Code | When |
| --- | --- |
| `SNOWFLAKE_24` | The connection definition is invalid (collection create or update), such as a malformed account identifier or no `staging`. |
| `SNOWFLAKE_2` | The connection sets `schema` without `database`. |
| `SNOWFLAKE_29`, `SNOWFLAKE_30`, `SNOWFLAKE_31` | The `staging` location (S3, Azure, GCS) is invalid. `SNOWFLAKE_31` is also a GCS location with no `storage_integration`. |
| `SNOWFLAKE_32` | The location's `cfg` sets a custom endpoint. |
| `SNOWFLAKE_36`, `SNOWFLAKE_37` | A `conn_cfg` key has no `snowflake.connector.` prefix, or names a setting the connector sets itself. |
| `SNOWFLAKE_25` | The `SnowflakeSrc` is invalid (function registration), such as an unknown `src_cfg` key. |
| `SNOWFLAKE_28` | `snowflake.max_file_size` is not a whole number greater than 0. |
| `SQL_COMMON_12` | `initial_values` names `td_snapshot_time`. |
| `SQL_COMMON_13` | A query names a parameter that `initial_values` gives no value for. |
| `SQL_COMMON_14` | A stored parameter value is not a string, a finite number or a boolean (for example, a value set with `ctx.set_attr` to `None` or a list). |
| `SNOWFLAKE_5` | Tabsdata cannot connect to the account, set up the session, or read the snapshot time (bad credentials, network). The message names the account. |
| `SNOWFLAKE_7` | The session cannot use the connection's `database` or `schema` (missing, or no `USAGE`). |
| `SNOWFLAKE_34` | Snowflake refused to create the external stage: no `CREATE STAGE` on the schema, or a storage integration that is missing or not allowed on the location. The message names the location and Snowflake's reason. |
| `SNOWFLAKE_26` | Snowflake could not run query `n` or export its result to the stage. The message names the query's position; the cause carries Snowflake's error, such as a syntax error, a missing privilege, a `TIMESTAMP_TZ` column, or no write access to the bucket. |
| `SNOWFLAKE_35` | Tabsdata could not list, read or delete the exported files in the location. Check the location's bucket, credentials and `base_path`. |

## Staging locations

A staging location is a bucket or container of your own, set on the connection as `staging`. A publisher always uses one. A subscriber uses one when `staging` is set.

| Location | Class |
| --- | --- |
| Amazon S3 | `S3Location` |
| Azure Blob Storage | `AzBlobLocation` |
| Google Cloud Storage | `GCSLocation` |

### How Snowflake reaches the location

| Location | Without `storage_integration` | With `storage_integration` |
| --- | --- | --- |
| Amazon S3 | With the location's access key, which the connector sends to Snowflake | Through the integration. The key is not sent to Snowflake. |
| Azure Blob Storage | With a SAS token for the container, which the connector signs with the account key and which lasts one day. The key is not sent to Snowflake. | Through the integration. No token is made. |
| Google Cloud Storage | Not possible | Through the integration |

Tabsdata itself always uses the location's `credentials`.

-   An account that sets `REQUIRE_STORAGE_INTEGRATION_FOR_STAGE_CREATION` or `REQUIRE_STORAGE_INTEGRATION_FOR_STAGE_OPERATION` needs a `storage_integration` on S3 and Azure too.
-   On Azure without an integration, a run that lasts more than a day outlives its SAS token. An integration avoids that.

Creating the integration is Snowflake administration. See Snowflake's [CREATE STORAGE INTEGRATION](https://docs.snowflake.com/en/sql-reference/sql/create-storage-integration).

Example: a storage integration for S3

An account administrator runs this once. The IAM role must trust the identity that `DESC INTEGRATION` prints.

```sql
CREATE STORAGE INTEGRATION TABSDATA_STAGING_INT
  TYPE = EXTERNAL_STAGE
  STORAGE_PROVIDER = 'S3'
  ENABLED = TRUE
  STORAGE_AWS_ROLE_ARN = 'arn:aws:iam::<account>:role/snowflake-staging'
  STORAGE_ALLOWED_LOCATIONS = ('s3://acme-staging/tabsdata/snowflake/');

DESC INTEGRATION TABSDATA_STAGING_INT;

GRANT USAGE ON INTEGRATION TABSDATA_STAGING_INT TO ROLE <role>;
```

### Network access

When Tabsdata runs on Kubernetes or in Snowflake, it reaches only the hosts its network policies allow. Allow Tabsdata to reach these hosts, on port 443:

| For | Hosts |
| --- | --- |
| Snowflake | `<account>.snowflakecomputing.com` |
| Amazon S3 | `<bucket>.s3.<region>.amazonaws.com`, `s3.<region>.amazonaws.com` |
| Azure Blob Storage | `<storage account>.blob.core.windows.net` |
| Google Cloud Storage | `storage.googleapis.com`, `oauth2.googleapis.com` |

-   **Egress:** add the hosts to the Kubernetes network policy, or to the firewall in front of the cluster. When Tabsdata runs in Snowflake, they go in the external access integration that the account administrator approves.
-   **Ingress:** if the bucket or container restricts who can reach it, let in both Tabsdata and Snowflake.
