# Snowflake Destination

> Reference for the Tabsdata Snowflake destination: staging, write modes, merges, and the connection.

Source: https://docs.tabsdata.com/developer/guide/destinations/snowflake

The `SnowflakeDest` connector can be used by a subscriber function to write data from Tabsdata tables into Snowflake tables.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.snowflake import SnowflakeDest


@subscriber(
    destination=SnowflakeDest(
        tables=["ORDERS"],
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

## Prerequisites

-   A Snowflake warehouse.
-   The databases and schemas of the destination tables. The connector creates missing tables. It does not create databases or schemas.
-   When Tabsdata runs on Kubernetes or in Snowflake, a bucket or container for staging. See [On Kubernetes or in Snowflake](#on-kubernetes-or-in-snowflake).

## Step 1: Complete Snowflake Configuration

Before building in Tabsdata, several configuration steps need to be completed within Snowflake. This includes the following steps:

1.  **Snowflake role:** the role for the connection requires access to the warehouse, the destination schemas and the session's schema
2.  **Staging location:** required when Tabsdata runs on Kubernetes or in Snowflake, optional elsewhere

Please use the following instructions below to do so.

Snowflake Setup Instructions

### Step 1: Set up the Snowflake role

The role creates the destination tables and loads them from the staged files. Give it the following privileges:

-   `USAGE` on the warehouse.
-   `USAGE` on the database and schema the session uses, and on the databases and schemas of the destination tables. The session uses the connection's `database` and `schema`, or the user's defaults.
-   `CREATE FILE FORMAT` and `CREATE STAGE` on the session's schema. Every write creates a temporary Parquet file format there. It also creates a temporary stage, unless `stage` names a stage that exists. On that stage, the role needs `READ` and `WRITE`.
-   `CREATE TABLE` on the schemas of the destination tables. Every write runs `CREATE TABLE IF NOT EXISTS` for its table, also when the table exists. A merge also creates a temporary table in the session's schema.
-   Ownership of the destination tables that already exist. Every `"append"` or `"replace"` runs `ALTER TABLE ... SET ENABLE_SCHEMA_EVOLUTION` on its table. Snowflake allows that only to the table's owner. A table Tabsdata creates is owned by the role.
-   `INSERT`, `UPDATE` and `DELETE` on the tables a merge writes into, when the role does not own them.
-   `USAGE` on the storage integration, when the `staging` location names one.

Note the user name and password for now. They go into your connection's `credentials` field. The role goes into `role`.

### Step 2: Set up a staging location (optional)

To stage the files in your own bucket or container, set `staging` on the connection. This is required when Tabsdata runs on Kubernetes or in Snowflake. Create credentials for the location:

-   Amazon S3: an AWS access key (`AwsAccessSecretKey`)
-   Azure Blob Storage: an account key (`AzureAccountKey`)
-   Google Cloud Storage: a service-account JSON key (`GCPJson`)

A GCS bucket also needs a Snowflake storage integration that allows it. For S3 and Azure, an integration is optional. See [How Snowflake reaches the location](#how-snowflake-reaches-the-location) and [Permissions on the bucket](#permissions-on-the-bucket).

Note the credentials for now. They go into your connection's `staging` `credentials` field. The integration's name goes into `storage_integration`.

## Step 2: Snowflake Connection Setup

In order for a subscriber to write to Snowflake, Tabsdata needs to know what account to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your Snowflake account. Tabsdata functions within that collection use the connection to access Snowflake at runtime.

A subscriber uses a `SnowflakeDestConn` connection.

conn-snowflake-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.snowflake:SnowflakeDestConn
spec:
  account: 'ABCDEFG-XY12345'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_writer'
      password: 'secret:example-password'
```

-   required
    
-   required
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type snowflake-bulk-out --file conn-snowflake-out.yaml
    ```
    
2.  Edit the file with your Snowflake connection details and credentials. Fill in the following fields:
    
    -   `account`: your Snowflake account identifier
    -   `user`: the user from [Snowflake Setup Instructions](#snowflake-setup-instructions)
    -   `password`: the user's password or programmatic access token
    
    The optional fields are described in [Connection parameters](#connection-parameters).
    
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-snowflake-out.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name snowflake_out --conn-file conn-snowflake-out.yaml
    
    # update an existing collection
    tdk collection update --name snowflake_out --conn-file conn-snowflake-out.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a password, run `tdk collection update --name snowflake_out --conn-file conn-snowflake-out.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `SnowflakeDest`, the connector of its `SnowflakeDestConn` connection. Transformers go in a collection of their own.
-   Tabsdata checks the connection document when the collection is created. It does not connect to Snowflake or the staging location then. Account, role, warehouse, stage, staging location, and permission errors appear when the subscriber runs.
-   The template has the `staging` block commented out, in its Amazon S3 form. For Azure or Google Cloud Storage, replace it with the block for that cloud.
-   To move a subscriber from an internal stage to your own bucket, remove `stage` from the connection file and add `staging`. Then run `tdk collection update --name snowflake_out --conn-file conn-snowflake-out.yaml`. The subscriber's code does not change.
-   Creating a source or destination collection requires permission to manage the project.

## Step 3: Snowflake Subscriber Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata subscriber function. The subscriber is where you specify the Tabsdata tables you want to write and which Snowflake tables you want to write them into.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.snowflake import SnowflakeDest


@subscriber(
    destination=SnowflakeDest(
        tables=[
            "ORDERS",
        ],
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

-   required
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    

`write_orders` writes the `orders` Tabsdata table into the `ORDERS` table of the session's database and schema.

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your Snowflake connection:
    
    ```bash
    tdk fn register --coll snowflake_out --path write_orders.py::write_orders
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
2.  Build a Tabsdata subscriber that uses the Snowflake connector and the connection created in the previous step to write into Snowflake.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Snowflake Connection

conn-snowflake-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.snowflake:SnowflakeDestConn
spec:
  account: 'ABCDEFG-XY12345'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_writer'
      password: 'secret:example-password'
  role: 'TABSDATA_WRITER'
  database: 'ANALYTICS'
  schema: 'SALES'
  warehouse: 'TABSDATA_WH'
  staging:
    kind: snowflakeS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.snowflake:S3Location
    spec:
      bucket: 'acme-staging'
      region: 'us-east-1'
      base_path: '/tabsdata/snowflake'
      credentials:
        kind: awsAccessSecretKeyCredentials
        apiVersion: '1.0'
        type: tabsdatak.conn.common.types:AwsAccessSecretKey
        spec:
          access_key_id: '$secret:AWS_ACCESS_KEY_ID'
          secret_access_key: '$secret:AWS_SECRET_ACCESS_KEY'
      storage_integration: 'TABSDATA_STAGING_INT'
      cfg:
        obstore.aws_client_timeout: '60s'
  conn_cfg:
    snowflake.connector.login_timeout: 60
    snowflake.connector.session_parameters:
      QUERY_TAG: 'tabsdata'
```

### Connection parameters

parameter

`account`strrequired

Snowflake account identifier, such as `ABCDEFG-XY12345`.

parameter

UserPasswordrequired

Snowflake user, and its password or a programmatic access token (PAT). See Step 1 of [Snowflake Setup Instructions](#snowflake-setup-instructions) for the privileges of its role.

parameter

`credentials.spec.user`strrequired

Snowflake user name.

parameter

`credentials.spec.password`strrequired

Password or programmatic access token of the Snowflake user.

parameter

`role`stroptional

Role the session uses. Without it, the user's default role.

parameter

`database`stroptional

Database the session uses, and the database of table names without one. Required when `schema` is set.

parameter

`schema`stroptional

Schema the session uses, and the schema of table names without one. Requires `database`.

parameter

`warehouse`stroptional

Warehouse the statements run on. Without it, the user's default warehouse.

parameter

`stage`stroptional

Permanent internal stage the files are uploaded to. If it does not exist, the connector creates it. Cannot be set together with `staging`. See [Staging](#staging).

parameter

S3Location | AzBlobLocation | GCSLocationoptional

Your own bucket or container to stage the files in, instead of an internal stage. Required when Tabsdata runs on Kubernetes or in Snowflake. See [Staging](#staging).

parameter

`staging.spec.bucket`strrequired

Name of the bucket. `S3Location` and `GCSLocation` only.

parameter

`staging.spec.container`strrequired

Name of the container. `AzBlobLocation` only.

parameter

`staging.spec.region`strrequired

AWS region of the bucket, such as `us-east-1`. `S3Location` only.

parameter

`staging.spec.credentials`AwsAccessSecretKey | AzureAccountKey | GCPJsonrequired

Credentials Tabsdata writes, lists, reads and deletes the staged files with. See [Permissions on the bucket](#permissions-on-the-bucket).

parameter

`staging.spec.base_path`stroptionaldefault: /

Folder to stage under, in the bucket or container. It starts with `/` and does not end with `/`. See [The staging folder](#the-staging-folder).

parameter

`staging.spec.storage_integration`stroptional

Snowflake storage integration that allows the location. Snowflake reaches the files through it. Required for `GCSLocation`. See [How Snowflake reaches the location](#how-snowflake-reaches-the-location).

parameter

`staging.spec.cfg`dictoptional

`obstore.*` keys for the client Tabsdata writes the files with. A key that sets an endpoint is refused. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).

parameter

`conn_cfg`dictoptional

Settings of the Snowflake Python connector. See [`conn_cfg` keywords](#conn_cfg-keywords).

#### `conn_cfg` keywords

`conn_cfg` passes settings to the Snowflake Python connector. Each key is `snowflake.connector.<name>`, where `<name>` is a keyword of `snowflake.connector.connect`. The connector passes it on without the prefix.

| Keyword | Type | Default | Description |
| --- | --- | --- | --- |
| `snowflake.connector.login_timeout` | `int` | `120` | Seconds to wait for the login to Snowflake. |
| `snowflake.connector.session_parameters` | `dict` | Not set | Snowflake session parameters, such as `QUERY_TAG`. |
| `snowflake.connector.proxy_host` | `str` | Not set | Host of a proxy to reach Snowflake through. |
| `snowflake.connector.proxy_port` | `int` | Not set | Port of `proxy_host`. |

A key with another prefix, or none, is refused. A key the connector sets itself is refused too: the account, user, password, role, database, schema and warehouse, `autocommit` and `paramstyle`, among others. Timeouts are set here. The subscriber has none of its own.

### Subscriber function

write\_orders.py

```python
import logging

from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.snowflake import SnowflakeDest


@subscriber(
    destination=SnowflakeDest(
        tables=["ORDERS"],
        if_table_exists="append",
        schema_evolution="strict",
        watermark_column="td_trx_id",
        dest_cfg={
            "snowflake.logging_level": logging.INFO,
        },
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

### Subscriber parameters

parameter

`tables`list\[str\]required

Destination tables, as `table`, `schema.table` or `database.schema.table`. Each element maps by position to a value the subscriber function returns. See [Table names](#table-names).

parameter

`if_table_exists`"append" | "replace" | "merge"optionaldefault: append

What a write does to a destination table that already exists. See [Subscriber Write Behavior](#subscriber-write-behavior).

parameter

`schema_evolution`"strict" | "update"optionaldefault: strict

What a write does when the returned table has a column the destination table lacks, or a wider type. See [Schema evolution](#schema-evolution).

parameter

list\[MergeCfg\]optional

How a merge matches the returned rows to the table's rows: one `MergeCfg` per entry in `tables`, in the same order. See [Merge Configuration](#merge-configuration).

parameter

`merge_cfg.on`list\[str\]required

Key columns the rows are matched by. See [Merge Configuration](#merge-configuration).

parameter

`merge_cfg.op_column`strrequired

Column holding each row's operation marker. See [Merge Configuration](#merge-configuration).

parameter

`watermark_column`stroptional

A column stamped with the id of the transaction the write belongs to. See [Retried writes](#retried-writes).

parameter

dictoptional

Additional destination configuration.

parameter

`snowflake.logging_level`intoptionaldefault: logging.ERROR

Log level of the connector in the function's log, as a Python logging level.

parameter

`snowflake.schema_evolution_engine`"iceberg"optional

Evolves a merge's destination table with `ALTER TABLE` statements. Only with `if_table_exists="merge"` and `schema_evolution="update"`. See [Schema evolution](#schema-evolution).

### Subscriber Write Behavior

The `if_table_exists` argument controls how Tabsdata writes to an existing Snowflake table.

-   `"append"` (default) adds rows to the existing table.
-   `"replace"` empties the existing table with `TRUNCATE`, then writes the incoming rows.
-   `"merge"` inserts, updates, deletes, loads, or truncates each row based on the value in an `op_column`. See [Merge Configuration](#merge-configuration).

If the destination table doesn't exist when the subscriber runs, Tabsdata creates the table using the schema of the incoming TableFrame. Tabsdata makes all columns nullable and does not declare a primary key.

To configure keys or clustering, create the Snowflake table manually before the subscriber's first run. The connection's role must own it. Tabsdata writes into an existing table by column name. `"replace"` keeps the table's definition.

During runtime, the subscriber stages each Tabsdata table as Parquet files. Snowflake's `COPY INTO` command then loads the staged files into the table. A merge loads them into a temporary table, then runs Snowflake's `MERGE` statement. See [Staging](#staging).

A Snowflake subscriber can pass a `TableFrame` or `None` as output. Passing `None` implies no data has changed and leaves its Snowflake table untouched.

Tabsdata writes each table in statements of its own, one table after another. Each statement commits when it ends. If a subscriber fails part way, the tables written before the failure keep their new rows. A `"replace"` that fails after the `TRUNCATE` leaves the table empty. Set `watermark_column` to have a rerun skip the tables already written. See [Retried writes](#retried-writes).

Multiple tables example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.snowflake import SnowflakeDest


@subscriber(
    destination=SnowflakeDest(
        tables=[
            "SALES.ORDERS",
            "SALES.ORDER_LINES",
        ],
    ),
    input_tables=["orders", "order_lines"],
)
def write_orders(
    orders: TableFrameSpec,
    order_lines: TableFrameSpec,
) -> tuple[TableFrameSpec, TableFrameSpec]:
    return orders, order_lines
```

#### Table names

A table name passed into the `tables` parameter has at most three parts: the database, schema and table (`ANALYTICS.SALES.ORDERS`). If a database or schema is not provided (`ORDERS`) within the function, the session's database and schema are used: the connection's `database` and `schema`, or the user's defaults.

Tabsdata quotes every part of a table name. Snowflake then matches its case exactly. `orders` writes to a table named `orders` in lowercase, not to `ORDERS`. Write a table created with an unquoted name in uppercase (`ORDERS`). A table listed twice in `tables` is refused, also in another case (`orders` and `ORDERS`).

#### Merge Configuration

`if_table_exists="merge"` can be used to apply inserts, updates, deletes, loads, and truncates row by row when subscribing a Tabsdata Table. Merge mode requires an additional `merge_cfg` argument, which specifies the key columns used to match rows (`on`) and the column that tells Tabsdata which operation to apply to each row (`op_column`). `merge_cfg` is a list with one `MergeCfg` per table in `tables`, in the same order. A single table takes a one-entry list.

The `op_column` holds one of these values for each row:

| Value | Operation |
| --- | --- |
| `i` | Inserts the row, when no row of the table has its key. |
| `u` | Updates the row of the table with its key. |
| `d` | Deletes the row of the table with its key. |
| `l` | Load: the table is reloaded from the rows that follow. |
| `t` | Truncate: the table is emptied. |

Merge configuration example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.snowflake import MergeCfg, SnowflakeDest


@subscriber(
    destination=SnowflakeDest(
        tables=["ORDERS", "ORDER_LINES"],
        if_table_exists="merge",
        merge_cfg=[
            MergeCfg(on=["order_id"], op_column="op"),
            MergeCfg(on=["order_id", "line_no"], op_column="op"),
        ],
    ),
    input_tables=["order_changes", "order_line_changes"],
)
def write_orders(
    orders: TableFrameSpec,
    order_lines: TableFrameSpec,
) -> tuple[TableFrameSpec, TableFrameSpec]:
    return orders, order_lines
```

Column names in `on` are compared without case. The `op_column` is only read. The Snowflake table does not need it.

Rows marked `l` or `t` carry no data of their own. They reset the table: changes earlier in the batch are dropped. The table's rows are then replaced, in one `INSERT OVERWRITE` statement, by the rows that follow. See [Merging into SQL destinations](https://docs.tabsdata.com/developer/guide/functions/sql-merge) for how a batch with several changes to one key is applied.

If a merge also needs to support schema changes, pass `schema_evolution="update"` and the `snowflake.schema_evolution_engine` setting. See [Schema evolution](#schema-evolution).

Merge with schema evolution example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.snowflake import MergeCfg, SnowflakeDest


@subscriber(
    destination=SnowflakeDest(
        tables=["ORDERS"],
        if_table_exists="merge",
        merge_cfg=[MergeCfg(on=["order_id"], op_column="op")],
        schema_evolution="update",
        dest_cfg={"snowflake.schema_evolution_engine": "iceberg"},
    ),
    input_tables=["order_changes"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

#### Schema evolution

The `schema_evolution` parameter decides write behavior when the Tabsdata Table and Snowflake Table schemas diverge:

-   `"strict"` (default) mode fails the function run if the Tabsdata Table has a column the Snowflake Table lacks, or a wider type. The exception is the `watermark_column` parameter, which creates a new Snowflake Table column that stamps the Tabsdata transaction ID for the row.
-   `"update"` changes the Snowflake Table to fit. How it does so depends on `if_table_exists`.

| `if_table_exists` | What `"update"` does |
| --- | --- |
| `"append"`, `"replace"` | Tabsdata sets `ENABLE_SCHEMA_EVOLUTION` on the table. Snowflake's `COPY INTO` then adds new columns and makes columns nullable. It never widens a type. |
| `"merge"` | Tabsdata runs `ALTER TABLE` to add new columns and widen column types. It needs `dest_cfg={"snowflake.schema_evolution_engine": "iceberg"}`. |

Snowflake's own schema evolution does not apply to `MERGE`. A merge under `"update"` without the `iceberg` engine is refused when the function is registered. So is the engine with `"append"`, `"replace"` or `"strict"`.

A column the Tabsdata Table lacks is written as null under either setting. A merge keeps the stored value of that column in the rows it updates.

See [Schema Evolution](https://docs.tabsdata.com/developer/guide/connectors/schema-evolution) for how the setting works on every destination.

#### Retried writes

The `watermark_column` parameter makes a subscriber safe to rerun. Tabsdata stamps the column with the Tabsdata transaction ID on every row it writes. Before writing a table, Tabsdata checks whether the table already has a row with that ID. If it does, the table is skipped.

Every table in `tables` is stamped in the same column. `watermark_column` cannot be used with `if_table_exists="replace"`. It cannot be a merge key or the `op_column` either. See [Retrying a write](https://docs.tabsdata.com/developer/guide/functions/sql-merge#retrying-a-write).

Watermark example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.snowflake import SnowflakeDest


@subscriber(
    destination=SnowflakeDest(
        tables=["ORDERS"],
        watermark_column="td_trx_id",
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

#### Data types

A table Tabsdata creates takes its column types from the staged Parquet files, through Snowflake's `INFER_SCHEMA`. Its column names are stored in uppercase. Tabsdata loads each Tabsdata Table column into the Snowflake Table column of the same name, compared without case.

### Staging

A subscriber writes each table as Parquet files to a staging area. Snowflake loads them with `COPY INTO`. The connection decides where:

| Connection | Staging area | Who moves the files |
| --- | --- | --- |
| `staging` set | Your own bucket or container | Tabsdata writes the files there. Snowflake loads them through a temporary external stage that the connector creates for the session. |
| `stage` set | That permanent internal stage | Tabsdata uploads the files with `PUT`. |
| Neither | A temporary internal stage | Tabsdata uploads the files with `PUT`. |

`stage` and `staging` cannot be set together.

#### On Kubernetes or in Snowflake

When Tabsdata runs on Kubernetes or in Snowflake, you must set `staging`.

There, Tabsdata reaches only the hosts its network policies allow. With `staging`, the storage endpoints are explicit, those of your own bucket or container. You can add them to the ingress and egress network policies. An internal stage, temporary or permanent, uses storage endpoints that Snowflake chooses. They may vary. They are hard to pinpoint in a policy.

Tabsdata does not check this when you create the collection. Without `staging`, the subscriber fails when it runs, if the policy blocks the storage endpoint.

#### Network access

Allow Tabsdata to reach these hosts, on port 443:

| For | Hosts |
| --- | --- |
| Snowflake | `<account>.snowflakecomputing.com` |
| Amazon S3 | `<bucket>.s3.<region>.amazonaws.com`, `s3.<region>.amazonaws.com` |
| Azure Blob Storage | `<storage account>.blob.core.windows.net` |
| Google Cloud Storage | `storage.googleapis.com`, `oauth2.googleapis.com` |

-   **Egress:** add the hosts to the Kubernetes network policy, or to the firewall in front of the cluster. When Tabsdata runs in Snowflake, they go in the external access integration that the account administrator approves.
-   **Ingress:** if the bucket or container restricts who can reach it, let in both Tabsdata, which writes the files, and Snowflake, which reads them.

#### How Snowflake reaches the location

| Location | Without `storage_integration` | With `storage_integration` |
| --- | --- | --- |
| Amazon S3 | With the location's access key, which the connector sends to Snowflake | Through the integration. The key is not sent to Snowflake. |
| Azure Blob Storage | With a SAS token for the container, which the connector signs with the account key and which lasts one day. The key is not sent to Snowflake. | Through the integration. No token is made. |
| Google Cloud Storage | Not possible | Through the integration |

Tabsdata itself always uses the location's `credentials`.

An account that sets `REQUIRE_STORAGE_INTEGRATION_FOR_STAGE_CREATION` or `REQUIRE_STORAGE_INTEGRATION_FOR_STAGE_OPERATION` needs a `storage_integration` on S3 and Azure too. On Azure without an integration, a run that lasts more than a day outlives its SAS token.

An account administrator creates the integration. See Snowflake's [CREATE STORAGE INTEGRATION](https://docs.snowflake.com/en/sql-reference/sql/create-storage-integration).

Storage integration example for S3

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

#### Permissions on the bucket

On Amazon S3, the bucket must allow these actions. Without a storage integration, one access key does both jobs and needs both lists.

| Who | On the bucket | On the objects under `base_path` |
| --- | --- | --- |
| Tabsdata: the location's access key | `s3:ListBucket` | `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject`, `s3:AbortMultipartUpload` |
| Snowflake: the integration's IAM role, or the same key | `s3:ListBucket`, `s3:GetBucketLocation` | `s3:GetObject`, `s3:GetObjectVersion`, `s3:DeleteObject` |

On Azure, Tabsdata uses the storage account key. The integration's service principal needs `Storage Blob Data Contributor` on the container.

On Google Cloud Storage, Tabsdata's service account needs `Storage Legacy Bucket Reader` and `Storage Object User` on the bucket. The integration's service account needs to read the bucket. It also needs to list, read and delete the bucket's objects.

#### The staging folder

Each subscriber stages in a folder of its own, named by the function's id: `<base_path>/<function id>/` in the bucket, or `@<stage>/<function id>/` on an internal stage. It empties that folder before each write. It deletes the files of the write when it ends, also when it fails. Nothing else under `base_path`, or on the stage, is touched. Several subscribers can share one location.

A run that is killed can leave files behind. The subscriber's next run deletes them. If it will not run again, delete its folder. A lifecycle rule on the bucket can also expire the files after a few days.

### Operational notes

-   Every function in the collection uses the same connection. Use another collection when functions need another account or another role.

### Errors

| Code | When |
| --- | --- |
| `SNOWFLAKE_1` | A field of the connection is missing or not valid (collection create or update). The message names it, such as `staging.region: Field required`, or `staging.storage_integration` for Google Cloud Storage. |
| `SNOWFLAKE-9` | `account` is not a valid account identifier (collection create or update). |
| `SNOWFLAKE-10` | `role`, `database`, `schema`, `warehouse`, `stage` or `watermark_column` is not a valid Snowflake identifier (collection create or update, or function registration). |
| `SNOWFLAKE_2` | `schema` is set without `database` (collection create or update). |
| `SNOWFLAKE_33` | `stage` and `staging` are both set (collection create or update). Keep one. |
| `SNOWFLAKE_32` | The location's `cfg` sets an endpoint (collection create or update). Remove that key. |
| `SNOWFLAKE_36` | A `conn_cfg` key does not start with `snowflake.connector.` (collection create or update). |
| `SNOWFLAKE_37` | A `conn_cfg` key names a value the connector sets itself (collection create or update). Remove it. |
| `SNOWFLAKE_3` | A subscriber setting is not valid (function registration). The message names it. |
| `SNOWFLAKE_12` | `if_table_exists="merge"` is set without `merge_cfg` (function registration). |
| `SNOWFLAKE_13` | `merge_cfg` is set without `if_table_exists="merge"` (function registration). |
| `SNOWFLAKE_14` | `merge_cfg` has a different number of entries than `tables` (function registration). |
| `SNOWFLAKE_23` | `watermark_column` is set with `if_table_exists="replace"` (function registration). |
| `SQL_COMMON_11` | `schema_evolution` and `snowflake.schema_evolution_engine` do not fit `if_table_exists` (function registration). For example, a merge under `"update"` without the `iceberg` engine. |
| `CONN-29` | A table name has more than three parts (function registration). |
| `CONN-37` | A table is listed twice in `tables`, also in another case (function registration). |
| `SQL_COMMON_5` | A `MergeCfg` has an empty `on` (function registration). |
| `SQL_COMMON_6` | The `op_column` is also named in `on` (function registration). |
| `SQL_COMMON_7`, `SQL_COMMON_8` | `watermark_column` is a merge key, or the `op_column` (function registration). |
| `SNOWFLAKE_5` | Tabsdata could not connect to Snowflake (subscriber run). Check `account`, `credentials` and the network policy. |
| `SNOWFLAKE_7` | The session could not use the connection's `database` or `schema` (subscriber run). They do not exist, or the role cannot use them. |
| `SNOWFLAKE_6` | A statement failed in Snowflake (subscriber run). The message gives the tables of the write and the cause. |
| `SNOWFLAKE_34` | Snowflake refused to create the external stage (subscriber run). The message gives the location and Snowflake's reason, such as an integration that does not allow the location. |
| `SNOWFLAKE_35` | Tabsdata could not write, list or delete files in the location (subscriber run). Check its credentials, their permissions, and the network policy. |
| `SNOWFLAKE_16` | The destination table of a merge shares no column with the returned table (subscriber run). |
| `SNOWFLAKE_18` | A returned table lacks the `op_column` (subscriber run). |
| `SNOWFLAKE_19` | A returned table lacks a merge key (subscriber run). |
| `SNOWFLAKE_20` | A merge column matches two columns of the returned table that differ only in case (subscriber run). |
| `SQL_COMMON_10` | Under `schema_evolution="strict"`, a returned table has a column the destination table lacks, or a wider type (subscriber run). |
