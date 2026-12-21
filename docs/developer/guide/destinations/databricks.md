# Databricks Destination

> Reference for the Tabsdata Databricks connector.

Source: https://docs.tabsdata.com/developer/guide/destinations/databricks

The `DatabricksDest` connector can be used by a subscriber function to write data from a Tabsdata table into Databricks.

The subscriber is registered in a collection created with a `DatabricksDestConn` connection. The connection, and how to create the collection, are described in [Connection](#connection), at the end of this page.

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.databricks import DatabricksDest

@subscriber(
    destination=DatabricksDest(
        tables=[
            "orders",
        ],
        if_table_exists="append",
        schema_evolution="strict",
    ),
    input_tables=["orders"],
)
def write_orders(orders):
    return orders
```

## Prerequisites

-   The target catalog and schema exist. The connector creates missing tables, but not the catalog and schema.
-   The personal access token can use the SQL warehouse and create or write the destination tables.
-   The configured Unity Catalog volume exists, and the token's user has `USE CATALOG` and `USE SCHEMA` on its catalog and schema. See [Staging](#staging).
    -   **Tabsdata on Kubernetes or in Snowflake: an external volume must be used, with its cloud location in `staging`.** A managed volume cannot be used there. An external volume without `staging` is not enough.
    -   Elsewhere, the volume can be a managed or an external one. `staging` is optional.
-   Without `staging`, the token's user has `READ VOLUME` and `WRITE VOLUME` on the volume.
-   With `staging`, the token's user has `READ VOLUME` on the volume. The location's credentials can list, read, write and delete objects under its `base_path`.

## Subscriber function

For merge writes, schema evolution, and retry watermarks, see [Merging into SQL destinations](https://docs.tabsdata.com/developer/guide/functions/sql-merge).

Configure `DatabricksDest` as the `destination` of a subscriber function to define which tables Tabsdata writes in Databricks.

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.databricks import DatabricksDest

@subscriber(
    destination=DatabricksDest(
        tables=[
            "orders",
        ],
    ),
    input_tables=["orders"],
)
def write_orders(orders):
    return orders
```

-   required
    
-   optional
    
-   optional
    
-   optional
    

## Function Config Parameters

### `tables`

Defines the destination tables the subscriber writes to in Databricks.

Each element in `tables` represents one destination slot and maps positionally to a value returned by the subscriber function. Destination table names can be fully qualified or completed from the connection's `catalog`/`schema` defaults.

### `if_table_exists`

`"merge"` applies inserts, updates, and deletes by key and requires a `merge_cfg` list. See [Merge configuration](https://docs.tabsdata.com/developer/guide/functions/sql-merge#merge-configuration) for a complete example. A merge reads the staged files directly, with no temporary table. The user needs `CREATE TABLE` on the target's schema, as for the other modes. Every write issues `CREATE TABLE IF NOT EXISTS` for its target.

Controls what happens when the destination table already exists. `"append"` (the default) adds rows. `"replace"` overwrites the table.

A table the connector creates gets its column types from the returned frame, with every column nullable and no primary key. To choose keys, indexes or partitioning, create the table before the subscriber's first run; the connector writes into an existing table by column name, and `"replace"` keeps its definition. `if_table_exists` applies to every table the subscriber writes; use two subscribers to replace some tables and append to others.

### `schema_evolution`

Controls what happens when the returned frame has a column the table lacks or a wider type. `"update"` forwards `mergeSchema=true` to `COPY INTO` and sets `delta.enableTypeWidening`. New columns are added and types widened. `"strict"` is the default: an append fails inside `COPY INTO` (`DATABRICKS_9`). A merge is refused before it runs (`SQL_COMMON_10`). See [Schema Evolution](https://docs.tabsdata.com/developer/guide/connectors/schema-evolution).

### `dest_cfg`

Sets additional destination configuration.

## Write behavior

Each entry in `tables` is one destination slot and maps by position to a returned value. Returning `None` for a slot skips that write.

`if_table_exists="append"` adds rows. `"replace"` overwrites the table. `"merge"` applies inserts, updates, and deletes by key. With `schema_evolution="update"`, writes can add columns and widen types; under `"strict"` a new column, or a wider type whose values do not fit, fails the write.

### Schema evolution

`schema_evolution` decides what a write does when the returned frame has a column the destination table lacks, or a type wider than the column's. `"strict"`, the default, refuses a new column, and refuses a wider type unless its values fit the column. `"update"` changes the table to fit the frame. On Databricks, `"update"` uses Databricks' native schema evolution on every `if_table_exists` mode: Delta `mergeSchema` with type widening on `"append"` and `"replace"`, and `MERGE WITH SCHEMA EVOLUTION` on `"merge"`. It adds columns and widens the types Delta type widening supports. Databricks takes no `schema_evolution_engine` setting.

## Staging

A subscriber writes each table as Parquet files into the connection's Unity Catalog volume. Databricks loads them from there. `staging` decides how Tabsdata gets the files into the volume:

| Connection | Volume | How Tabsdata writes the files |
| --- | --- | --- |
| `volume` and `staging` | External, over the `staging` location | Straight to your bucket or container, with the location's credentials |
| `volume` only | Managed or external | Through the workspace's Files API |

For the rule on Kubernetes or in Snowflake, the hosts to allow and how to set up an external volume, see [Staging](#staging-2).

### The staging folder

Each subscriber stages in a folder of its own, named by the function's ID: `<base_path>/<function id>/` in the bucket, or `/Volumes/<catalog>/<schema>/<volume>/<function id>/` without `staging`. It empties that folder before each write. It deletes the files of the write when it ends, also when it fails. Nothing else in the volume, or under `base_path`, is touched. Several subscribers can share one volume.

A run that is killed can leave files behind. The subscriber's next run deletes them. If it will not run again, delete its folder. A lifecycle rule on the bucket can also expire the files after a few days.

## Operational notes

-   Subscriber writes use the configured SQL warehouse. The Unity Catalog volume is the staging area used to move data. With `staging`, Tabsdata writes the volume's files in your own bucket.
-   One- and two-part table names use the connection's `catalog` and `schema` defaults. Fully qualified names override them.
-   Tabsdata does not contact the workspace, or the staging location, when the collection is created. Workspace, token, warehouse, volume, staging location, and permission errors appear when the function runs.
-   To move a subscriber to an external volume, create the volume. Edit the connection file to name it in `volume` and to add `staging`. Then run `tdk collection update --name databricks_out --conn-file conn-databricks-out.yaml`. The subscriber's code does not change.

## Connection

Databricks subscribers use `DatabricksDestConn` to define the workspace, token, and warehouse used by the subscriber.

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
    
-   optional
    

### Create the collection

A subscriber is registered in a destination collection, and a destination collection is created with its connection. Every function registered in the collection uses that connection.

Generate a connection template, which lists all the connection fields:

```bash
tdk connection template --type databricks-bulk-out --file conn-databricks-out.yaml
```

Edit the template file with the Databricks connection information, check it, and create the collection with it:

```bash
tdk connection validate --file conn-databricks-out.yaml
```

```bash
tdk collection create --name databricks_out --conn-file conn-databricks-out.yaml
```

Then register the subscriber in the collection:

```bash
tdk fn register --coll databricks_out --path write_orders.py::write_orders
```

-   The collection goes in the `destinations` group, because the connection is a destination connection. `--group` can be left out; if it is given, it must be `destinations`.
-   `secret:<value>` gives a secret value in the file itself. `$secret:<ENV_VAR>` reads it from an environment variable when the collection is created. Either way, Tabsdata stores the secret separately. The stored connection only shows a placeholder.
-   Functions in the collection must use the connector of its connection: `DatabricksDest` for a collection created with `DatabricksDestConn`. Transformers go in a collection of their own.
-   To change the connection later, for example to rotate a password, run `tdk collection update --name databricks_out --conn-file conn-databricks-out.yaml`. The connector cannot change; to use another one, create another collection.
-   Creating a source or destination collection requires permission to manage the project.
-   The template has the `staging` block commented out, in its Amazon S3 form. Uncomment and fill it to use an external volume's own bucket. For Azure or Google Cloud Storage, replace it with the block for that cloud.

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

### Connection Config Parameters

#### `host_url`

The Databricks workspace URL, stored as a secret.

#### `token`

The Databricks personal access token used for writes.

#### `volume`

Required. The Unity Catalog volume the Parquet files are staged in, as `[catalog.][schema.]volume`. Without `staging` it can be a managed or an external volume. With `staging` it must be an external one. A partial name is completed from each destination table's catalog and schema. When Tabsdata runs on Kubernetes or in Snowflake, use an external volume and set `staging`.

#### `staging`

Optional. The cloud storage location of `volume`, an external volume: an `S3Location`, an `AzBlobLocation` or a `GCSLocation`. Tabsdata writes the staged files there itself, instead of through the workspace. **It must be set when Tabsdata runs on Kubernetes or in Snowflake.** See [Staging](#staging).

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

#### `warehouse`

The SQL warehouse that runs the statements: its ID or its name. The connector looks the value up as an ID first, and as a name if no warehouse has that ID. The subscriber fails when it runs if the connection names no warehouse, or one the workspace does not have.

#### `warehouse_id`

Deprecated. Put the ID in `warehouse`. The two fields cannot be set together.

#### `catalog`

The default catalog for partially qualified table names.

#### `schema`

The default schema. Requires `catalog` to be set.

#### `conn_cfg`

Optional settings of the Databricks libraries:

-   `databricks.sql.<name>` is a parameter of `databricks.sql.connect`, such as `session_configuration` or `_socket_timeout`. The subscriber loads its tables with it.
-   `databricks.sdk.<name>` is a setting of the workspace client, such as `http_timeout_seconds` or `retry_timeout_seconds`. The subscriber sends its files through the workspace with it.

A key with another prefix, or none, is refused (`DATABRICKS_31`). So is one the connector sets itself, such as the host or the token (`DATABRICKS_32`). Before 2.6.0, any key was accepted and ignored.

## Errors

| Code | When |
| --- | --- |
| `DATABRICKS_1` | A field of the connection is missing or not valid (collection create or update). The message names it, such as `staging.region: Field required`. |
| `DATABRICKS_27` | The location's `cfg` sets an endpoint (collection create or update). Remove that key. |
| `DATABRICKS_31` | A `conn_cfg` key does not start with `databricks.sdk.` or `databricks.sql.` (collection create or update). |
| `DATABRICKS_32` | A `conn_cfg` key names a value the connector sets itself (collection create or update). Remove it. |
| `DATABRICKS_29` | The `staging` location is not inside the volume (subscriber run). Check the bucket and `base_path`, and that the volume is an external one. The message gives both locations. |
| `DATABRICKS_28` | Tabsdata could not write, list or delete files in the location (subscriber run). Check its credentials, their permissions, and the network policy. |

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
