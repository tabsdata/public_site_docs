# Databricks Destination

> Reference for the Tabsdata Databricks destination: staging, write modes, merges, and the connection.

Source: https://docs.tabsdata.com/developer/guide/destinations/databricks

The `DatabricksDest` connector can be used by a subscriber function to write data from Tabsdata tables into Databricks tables.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.databricks import DatabricksDest


@subscriber(
    destination=DatabricksDest(
        tables=["orders"],
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

## Prerequisites

-   A Databricks SQL warehouse.
-   The catalogs and schemas of the destination tables. The connector creates missing tables. It does not create catalogs or schemas.
-   A Unity Catalog volume. When Tabsdata runs on Kubernetes or in Snowflake, it must be an external volume, with its cloud location in `staging`. See [On Kubernetes or in Snowflake](#on-kubernetes-or-in-snowflake).

## Step 1: Complete Databricks Configuration

Before building in Tabsdata, several configuration steps need to be completed within Databricks. This includes the following steps:

1.  **Databricks user:** the token's user requires access to the destination schemas, the volume and the SQL warehouse
2.  **External volume:** required when Tabsdata runs on Kubernetes or in Snowflake, optional elsewhere

Please use the following instructions below to do so.

Databricks Setup Instructions

### Step 1: Give the token's user its privileges

The token's user creates the destination tables and loads them from the volume. Give it the following privileges:

-   `USE CATALOG` and `USE SCHEMA` on the catalogs and schemas of the destination tables and of the volume.
-   `CREATE TABLE` on the schemas of the destination tables. Every write runs `CREATE TABLE IF NOT EXISTS` for its table, also when the table exists.
-   `SELECT` and `MODIFY` on destination tables that already exist.
-   The privilege to run `ALTER TABLE` on the destination tables, for `schema_evolution="update"` and for `if_table_exists="merge"`. Those writes set the table's `delta.enableTypeWidening` property when it differs.
-   `READ VOLUME` on the volume. Without `staging`, `WRITE VOLUME` too.
-   `CAN USE` on the SQL warehouse. Without it, the error says that the warehouse was not found.

Note the workspace URL and the user's personal access token for now. They go into your connection's `host_url` and `token` fields.

### Step 2: Set up an external volume (optional)

To write the staged files to your own bucket or container, the volume must be an external one, with its cloud location in `staging`. This is required when Tabsdata runs on Kubernetes or in Snowflake. See [Set up an external volume](#set-up-an-external-volume) and [Permissions on the bucket](#permissions-on-the-bucket).

Note the location's credentials for now. They go into your connection's `staging` `credentials` field.

## Step 2: Databricks Connection Setup

In order for a subscriber to write to Databricks, Tabsdata needs to know what workspace to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your Databricks workspace. Tabsdata functions within that collection use the connection to access Databricks at runtime.

A subscriber uses a `DatabricksDestConn` connection.

conn-databricks-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.databricks:DatabricksDestConn
spec:
  host_url: 'secret:https://dbc-00000000.cloud.databricks.com'
  token: 'secret:dapi0example0token0000'
  volume: 'main.default.tabsdata_stage'
  warehouse: 'analytics_wh'
```

-   required
    
-   required
    
-   required
    
-   optional
    
-   required
    
-   optional
    
-   optional
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type databricks-bulk-out --file conn-databricks-out.yaml
    ```
    
2.  Edit the file with your Databricks connection details and credentials. Fill in the following fields:
    
    -   `host_url`: the workspace URL from [Databricks Setup Instructions](#databricks-setup-instructions)
    -   `token`: the personal access token from [Databricks Setup Instructions](#databricks-setup-instructions)
    -   `volume`: the Unity Catalog volume, as `catalog.schema.volume`
    -   `warehouse`: the SQL warehouse's id or name
    
    The optional fields are described in [Connection parameters](#connection-parameters).
    
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-databricks-out.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name databricks_out --conn-file conn-databricks-out.yaml
    
    # update an existing collection
    tdk collection update --name databricks_out --conn-file conn-databricks-out.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a token, run `tdk collection update --name databricks_out --conn-file conn-databricks-out.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `DatabricksDest`, the connector of its `DatabricksDestConn` connection. Transformers go in a collection of their own.
-   Tabsdata checks the connection document when the collection is created. It does not contact the workspace or the staging location then. Workspace, token, warehouse, volume, staging location, and permission errors appear when the function runs.
-   To move a subscriber to an external volume, create the volume. Edit the connection file to name it in `volume` and to add `staging`. Then run `tdk collection update --name databricks_out --conn-file conn-databricks-out.yaml`. The subscriber's code does not change.
-   Creating a source or destination collection requires permission to manage the project.

## Step 3: Databricks Subscriber Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata subscriber function. The subscriber is where you specify the Tabsdata tables you want to write and which Databricks tables you want to write them into.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.databricks import DatabricksDest


@subscriber(
    destination=DatabricksDest(
        tables=[
            "orders",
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
    

`write_orders` writes the `orders` Tabsdata table into the `orders` table of the connection's default catalog and schema.

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your Databricks connection:
    
    ```bash
    tdk fn register --coll databricks_out --path write_orders.py::write_orders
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
2.  Build a Tabsdata subscriber that uses the Databricks connector and the connection created in the previous step to write into Databricks.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Databricks Connection

conn-databricks-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.databricks:DatabricksDestConn
spec:
  host_url: 'secret:https://dbc-00000000.cloud.databricks.com'
  token: 'secret:dapi0example0token0000'
  volume: 'main.default.tabsdata_stage_ext'
  staging:
    kind: databricksS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.databricks:S3Location
    spec:
      bucket: 'acme-staging'
      region: 'us-east-1'
      base_path: '/tabsdata/databricks'
      credentials:
        kind: awsAccessSecretKeyCredentials
        apiVersion: '1.0'
        type: tabsdatak.conn.common.types:AwsAccessSecretKey
        spec:
          access_key_id: '$secret:AWS_ACCESS_KEY_ID'
          secret_access_key: '$secret:AWS_SECRET_ACCESS_KEY'
      cfg:
        obstore.aws_client_timeout: '60s'
  warehouse: 'analytics_wh'
  catalog: 'main'
  schema: 'default'
  conn_cfg:
    databricks.sdk.http_timeout_seconds: 120
    databricks.sdk.retry_timeout_seconds: 600
    databricks.sql._socket_timeout: 900
```

### Connection parameters

parameter

`host_url`Secretrequired

Databricks workspace URL, such as `https://dbc-00000000.cloud.databricks.com`.

parameter

`token`Secretrequired

Databricks personal access token. See Step 1 of [Databricks Setup Instructions](#databricks-setup-instructions) for the privileges of its user.

parameter

`volume`strrequired

Unity Catalog volume the Parquet files are staged in, as `[catalog.][schema.]volume`. See [Staging](#staging).

parameter

S3Location | AzBlobLocation | GCSLocationoptional

Cloud location of `volume`, when it is an external volume. Required when Tabsdata runs on Kubernetes or in Snowflake. See [Staging](#staging).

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

Credentials Tabsdata writes the staged files with. See [Permissions on the bucket](#permissions-on-the-bucket).

parameter

`staging.spec.base_path`stroptionaldefault: /

Folder to stage under, in the bucket or container. See [Match `staging` to the volume](#match-staging-to-the-volume).

parameter

`staging.spec.cfg`dictoptional

`obstore.*` keys for the client Tabsdata writes the files with. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).

parameter

`warehouse`strrequired

SQL warehouse that runs the statements: its id or its name. See [Warehouse lookup](#warehouse-lookup).

parameter

`warehouse_id`stroptional

Deprecated. Put the id in `warehouse`.

parameter

`catalog`stroptional

Default catalog for partially qualified table names.

parameter

`schema`stroptional

Default schema for partially qualified table names. Requires `catalog`.

parameter

`conn_cfg`dictoptional

Settings of the Databricks libraries. See [`conn_cfg` keywords](#conn_cfg-keywords).

#### Warehouse lookup

`warehouse` takes the SQL warehouse's id or its name. An id is 16 lowercase hexadecimal characters. The connector looks the value up as an id first. When no warehouse has that id, it looks the value up as a name. A connection that names no warehouse, or one the workspace does not have, fails when the subscriber runs.

`warehouse_id` is the deprecated field for the id. It cannot be set together with `warehouse`.

#### `conn_cfg` keywords

`conn_cfg` passes settings to the two Databricks libraries the connector uses. Each key starts with the name of a library. The rest of the key is the library's own name for the setting. The connector passes it on without the prefix.

| Key | Goes to | Used for | Examples of `<name>` |
| --- | --- | --- | --- |
| `databricks.sdk.<name>` | The workspace client (`databricks.sdk.config.Config`) | Finding the warehouse. Sending the staged files through the workspace, without `staging`. | `http_timeout_seconds`, `retry_timeout_seconds`, `skip_verify`, `max_connections_per_pool`, `rate_limit` |
| `databricks.sql.<name>` | `databricks.sql.connect` | The statements that create, load and merge the tables. | `session_configuration`, `_socket_timeout` |

A key with another prefix, or none, is refused. A key the connector sets itself is refused too. For `databricks.sdk.`, these are `host`, `token` and `auth_type`. For `databricks.sql.`, they are `server_hostname`, `http_path`, `_connection_uri`, `access_token`, `credentials_provider` and `auth_type`. Timeouts are set here. The subscriber has none of its own.

### Subscriber function

write\_orders.py

```python
import logging

from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.databricks import DatabricksDest


@subscriber(
    destination=DatabricksDest(
        tables=["orders"],
        if_table_exists="append",
        schema_evolution="strict",
        watermark_column="td_trx_id",
        dest_cfg={
            "databricks.logging_level": logging.INFO,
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

Destination tables, as `table`, `schema.table` or `catalog.schema.table`. Each element maps by position to a value the subscriber function returns. See [Table names](#table-names).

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

Additional destination configuration. Only `databricks.logging_level` is accepted.

parameter

`databricks.logging_level`intoptionaldefault: logging.ERROR

Logging verbosity of the connector and of the Databricks libraries, as a Python logging level: `logging.DEBUG`, `logging.INFO`, `logging.WARNING` or `logging.ERROR`.

### Subscriber Write Behavior

The `if_table_exists` argument controls how Tabsdata writes to an existing Databricks table.

-   `"append"` (default) adds rows to the existing table.
-   `"replace"` empties the existing table, then writes the incoming rows.
-   `"merge"` inserts, updates, deletes, loads, or truncates each row based on the value in an `op_column`. See [Merge Configuration](#merge-configuration).

If the destination table doesn't exist when the subscriber runs, Tabsdata creates the table using the schema of the incoming TableFrame. It is a Delta table. Tabsdata makes all columns nullable and does not declare a primary key.

To configure keys or partitioning, create the Databricks table manually before the subscriber's first run. Tabsdata writes into an existing table by column name.

During runtime, the subscriber stages each Tabsdata table as Parquet files in the connection's Unity Catalog volume. Databricks' `COPY INTO` command then loads the staged files into the table. A merge reads the staged files directly with Databricks' `MERGE` statement. See [Staging](#staging).

A Databricks subscriber can pass a `TableFrame` or `None` as output. Passing `None` implies no data has changed and leaves its Databricks table untouched.

Databricks has no transaction across tables. Tabsdata writes each table in statements of its own, one table after another. If a subscriber fails part way, the tables written before the failure keep their new rows. Set `watermark_column` to have a rerun skip the tables already written. See [Retried writes](#retried-writes).

Multiple tables example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.databricks import DatabricksDest


@subscriber(
    destination=DatabricksDest(
        tables=[
            "sales.orders",
            "sales.order_lines",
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

Nanosecond timestamps are written as microseconds. Databricks has no time-of-day type. A Tabsdata table with a time column fails the run before anything is staged. Cast the column to a timestamp or a string first.

#### Table names

A table name passed into the `tables` parameter has at most three parts: the catalog, schema and table (`main.sales.orders`). If a catalog or schema is not provided (`orders`) within the function, the catalog and schema defined within the Databricks connection are used instead. If the connection doesn't define them either, the run fails.

Table names with special characters must be provided in backticks (``"`my table`"`` in Python). Databricks ignores the case of a table name, quoted or not (`Orders`, `orders` and `` `ORDERS` `` all refer to the same `orders` table). A table listed twice in `tables`, also in another case or quoting, is refused.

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
from tabsdatak.conn.databricks import DatabricksDest, MergeCfg


@subscriber(
    destination=DatabricksDest(
        tables=["orders", "order_lines"],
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

Column names in `on` are compared without case. The `op_column` is only read. The Databricks table does not need it.

Rows marked `l` or `t` carry no data of their own. They reset the table: changes earlier in the batch are dropped. The table's rows are then replaced, in one statement, by the rows that follow. See [Merging into SQL destinations](https://docs.tabsdata.com/developer/guide/functions/sql-merge) for how a batch with several changes to one key is applied.

If a merge also needs to support schema changes, an additional `schema_evolution="update"` argument needs to be passed. See [Schema evolution](#schema-evolution).

Merge with schema evolution example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.databricks import DatabricksDest, MergeCfg


@subscriber(
    destination=DatabricksDest(
        tables=["orders"],
        if_table_exists="merge",
        merge_cfg=[MergeCfg(on=["order_id"], op_column="op")],
        schema_evolution="update",
    ),
    input_tables=["order_changes"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

#### Schema evolution

The `schema_evolution` parameter decides write behavior when the Tabsdata Table and Databricks Table schemas diverge:

-   `"strict"` (default) mode fails the function run if the Tabsdata Table has a column the Databricks Table lacks. The exception is the `watermark_column` parameter, which creates a new Databricks Table column that stamps the Tabsdata transaction ID for the row.
-   `"update"` adds new columns and widens column types, using Databricks' native schema evolution. `"append"` and `"replace"` load with `mergeSchema` on `COPY INTO`. `"merge"` runs `MERGE WITH SCHEMA EVOLUTION`.

Under `"strict"`, if a Tabsdata Table column has a wider integer or decimal type than the Databricks Table column (a 64-bit integer written into an `INT` column), Tabsdata will not fail the run as long as all values within the Tabsdata Table column fit the Databricks Table column. The values are cast to the column's type.

To widen types, Tabsdata sets the table's `delta.enableTypeWidening` property under `"update"`. Every merge sets it too. Both need the token's user to have the privilege to run `ALTER TABLE` on the table.

A column the Tabsdata Table lacks is written as null under either setting. A merge keeps the stored value of that column in the rows it updates.

See [Schema Evolution](https://docs.tabsdata.com/developer/guide/connectors/schema-evolution) for how the setting works on every destination.

#### Retried writes

The `watermark_column` parameter makes a subscriber safe to rerun. Tabsdata stamps the column with the Tabsdata transaction ID on every row it writes. Before writing a table, Tabsdata checks whether the table already has a row with that ID. If it does, the table is skipped.

Every table in `tables` is stamped in the same column. `watermark_column` cannot be used with `if_table_exists="replace"`. It cannot be a merge key or the `op_column` either. See [Retrying a write](https://docs.tabsdata.com/developer/guide/functions/sql-merge#retrying-a-write).

Watermark example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.databricks import DatabricksDest


@subscriber(
    destination=DatabricksDest(
        tables=["orders"],
        watermark_column="td_trx_id",
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

### Staging

A subscriber writes each table as Parquet files into the connection's Unity Catalog volume. Databricks loads them from there. `staging` decides how Tabsdata gets the files into the volume:

| Connection | Volume | How Tabsdata writes the files |
| --- | --- | --- |
| `volume` and `staging` | External, over the `staging` location | Straight to your bucket or container, with the location's credentials |
| `volume` only | Managed or external | Through the workspace's Files API |

Databricks always reads the files at their path in the volume, `/Volumes/<catalog>/<schema>/<volume>/...`. The location's credentials are not sent to Databricks.

Quote a part of the `volume` name that has special characters with backticks.

#### On Kubernetes or in Snowflake

When Tabsdata runs on Kubernetes or in Snowflake, you must use an external volume and set `staging`.

There, Tabsdata reaches only the hosts its network policies allow. With `staging`, the storage endpoints are explicit, those of your own bucket or container. You can add them to the ingress and egress network policies. Without it, Tabsdata uploads large files to the cloud storage behind the volume, at endpoints that Databricks chooses. They may vary. They are hard to pinpoint in a policy. This is so for a managed volume, and for an external volume without `staging`.

Tabsdata does not check this when you create the collection. Without `staging`, the subscriber fails when it runs, if the policy blocks the storage endpoint.

#### Network access

Allow Tabsdata to reach these hosts, on port 443:

| For | Hosts |
| --- | --- |
| Databricks | The workspace's host, from `host_url` |
| Amazon S3 | `<bucket>.s3.<region>.amazonaws.com`, `s3.<region>.amazonaws.com` |
| Azure | `<storage account>.blob.core.windows.net` |
| Google Cloud Storage | `storage.googleapis.com`, `oauth2.googleapis.com` |

-   **Egress:** add the hosts to the Kubernetes network policy, or to the firewall in front of the cluster. When Tabsdata runs in Snowflake, they go in the external access integration that the account administrator approves.
-   **Ingress:** if the bucket or container restricts who can reach it, let in both Tabsdata, which writes the files, and Databricks, which reads them.

#### Set up an external volume

An administrator does this once, in Databricks:

1.  Create a [storage credential](https://docs.databricks.com/aws/en/connect/unity-catalog/cloud-storage/manage-storage-credentials): the cloud identity Databricks uses to reach the bucket. It is an IAM role on AWS, a managed identity on Azure, or a service account on Google Cloud.
    
2.  Create an [external location](https://docs.databricks.com/aws/en/connect/unity-catalog/cloud-storage/manage-external-locations) over the bucket's folder, with that storage credential.
    
3.  Create an external volume over the external location, or over a folder of it. Let the token's user read it:
    
    ```sql
    CREATE EXTERNAL VOLUME main.default.tabsdata_stage_ext
      LOCATION 's3://acme-staging/tabsdata';
    
    GRANT READ VOLUME ON VOLUME main.default.tabsdata_stage_ext TO `<user>`;
    ```
    

The token's user needs no privilege on the storage credential or on the external location.

#### Match `staging` to the volume

`staging` must be the storage location of the volume, or a folder inside it:

| Location | Storage location of the volume |
| --- | --- |
| `S3Location` | `s3://<bucket>/<path>` |
| `AzBlobLocation` | `abfss://<container>@<storage account>.dfs.core.windows.net/<path>` |
| `GCSLocation` | `gs://<bucket>/<path>` |

`base_path` is `/<path>`, or a folder under it. It starts with `/` and does not end with `/`. For the volume above, over `s3://acme-staging/tabsdata`, use the bucket `acme-staging` and a `base_path` of `/tabsdata`, or of a folder such as `/tabsdata/databricks`. If they do not match, the subscriber fails when it runs, with `DATABRICKS_29`.

Give `volume` its full name, `catalog.schema.volume`. A partial name is completed from each destination table's catalog and schema. Tables in different schemas would then use different volumes, while `staging` is the location of only one.

#### Location types

`staging` cannot point to an S3-compatible service. The location's `cfg` cannot set an endpoint.

#### Permissions on the bucket

These are for Tabsdata: the credentials in `staging`. Databricks uses its own storage credential.

| Cloud | Credentials | What the credentials must be allowed |
| --- | --- | --- |
| Amazon S3 | `AwsAccessSecretKey` | On the bucket: `s3:ListBucket`. On the objects under `base_path`: `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject`, `s3:AbortMultipartUpload`. |
| Azure | `AzureAccountKey` | The storage account key, which gives full access to the account. The account must be an Azure Data Lake Storage one, with the hierarchical namespace enabled. |
| Google Cloud Storage | `GCPJson` | `Storage Legacy Bucket Reader` and `Storage Object User` on the bucket. |

#### The staging folder

Each subscriber stages in a folder of its own, named by the function's id: `<base_path>/<function id>/` in the bucket, or `/Volumes/<catalog>/<schema>/<volume>/<function id>/` without `staging`. It empties that folder before each write. It deletes the files of the write when it ends, also when it fails. Nothing else in the volume, or under `base_path`, is touched. Several subscribers can share one volume.

A run that is killed can leave files behind. The subscriber's next run deletes them. If it will not run again, delete its folder. A lifecycle rule on the bucket can also expire the files after a few days.

### Operational notes

-   Every function in the collection uses the same connection. Use another collection when functions need another workspace or another token.

### Errors

| Code | When |
| --- | --- |
| `DATABRICKS_1` | A field of the connection is missing or not valid (collection create or update). The message names it, such as `staging.region: Field required`. |
| `DATABRICKS_27` | The location's `cfg` sets an endpoint (collection create or update). Remove that key. |
| `DATABRICKS_31` | A `conn_cfg` key does not start with `databricks.sdk.` or `databricks.sql.` (collection create or update). |
| `DATABRICKS_32` | A `conn_cfg` key names a value the connector sets itself (collection create or update). Remove it. |
| `DATABRICKS_8` | Tabsdata could not connect to the workspace or the warehouse (subscriber run). Check `host_url`, `token` and the network policy. |
| `DATABRICKS_9` | A statement failed in Databricks (subscriber run). The message gives the tables of the write and the cause. |
| `DATABRICKS_29` | The `staging` location is not inside the volume (subscriber run). Check the bucket and `base_path`, and that the volume is an external one. The message gives both locations. |
| `DATABRICKS_28` | Tabsdata could not write, list or delete files in the location (subscriber run). Check its credentials, their permissions, and the network policy. |
| `DATABRICKS_2` | Two settings conflict (collection create or update, or function registration). For example, `schema` without `catalog`, `merge_cfg` without `if_table_exists="merge"`, a `merge_cfg` count that differs from `tables`, or `watermark_column` with `"replace"`. |
| `DATABRICKS_4` | A `dest_cfg` key is not accepted, or `merge_cfg` is not a list (function registration). |
| `DATABRICKS_10` | A table name cannot be completed to three parts from the connection's `catalog` and `schema` (subscriber run). |
| `DATABRICKS_13` | A returned table has a time column (subscriber run). Cast it to a timestamp or a string. |
| `DATABRICKS_17` | `volume` has more than three parts (collection create or update). |
| `DATABRICKS_19` | A returned table lacks the `op_column` (subscriber run). |
| `DATABRICKS_20` | A returned table lacks a merge key (subscriber run). |
| `DATABRICKS_21` | A merge key matches two columns of the returned table that differ only in case (subscriber run). |
| `DATABRICKS_22` | The destination table shares no column with the returned table (subscriber run). |
| `CONN-29` | A table name has more than three parts (function registration). |
| `CONN-37` | A table is listed twice in `tables`, also in another case or quoting (function registration). |
| `SQL_COMMON_5` | A `MergeCfg` has an empty `on` (function registration). |
| `SQL_COMMON_6` | The `op_column` is also named in `on` (function registration). |
| `SQL_COMMON_7`, `SQL_COMMON_8` | `watermark_column` is a merge key, or the `op_column` (function registration). |
| `SQL_COMMON_10` | Under `schema_evolution="strict"`, a returned table has a column the destination table lacks, or values that do not fit a column's type (subscriber run). |
