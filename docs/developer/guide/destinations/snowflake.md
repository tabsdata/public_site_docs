# Snowflake Destination

> Reference for the Tabsdata Snowflake connector.

Source: https://docs.tabsdata.com/developer/guide/destinations/snowflake

The `SnowflakeDest` connector can be used by a subscriber function to write data from a Tabsdata table into Snowflake.

The subscriber is registered in a collection created with a `SnowflakeDestConn` connection. The connection, and how to create the collection, are described in [Connection](#connection), at the end of this page.

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.snowflake import SnowflakeDest

@subscriber(
    destination=SnowflakeDest(
        tables=[
            "orders",
        ],
        if_table_exists="append",
    ),
    input_tables=["orders"],
)
def write_orders(orders):
    return orders
```

## Prerequisites

-   The target database, schema and warehouse exist. The connector creates missing tables, but not the database, schema or warehouse.
-   The configured role can use the warehouse, database, and schema, and can create or write the destination tables.
-   A place to stage the Parquet files. See [Staging](#staging).
    -   **Tabsdata on Kubernetes or in Snowflake: an external staging location must be used.** Set `staging` on the connection.
    -   Elsewhere, `staging` is optional. Without it, the files go through a Snowflake internal stage: the permanent one `stage` names, which the configured role must be able to use, or a temporary one the connector creates for the session.
-   With `staging`:
    -   The bucket or container exists.
    -   The location's credentials can list, read, write and delete objects under its `base_path`.
    -   If the location names a `storage_integration`, an administrator has created it and it allows the location. The configured role has `USAGE` on it. Google Cloud Storage always needs one.

## Subscriber function

For merge writes, schema evolution, and retry watermarks, see [Merging into SQL destinations](https://docs.tabsdata.com/developer/guide/functions/sql-merge).

Configure `SnowflakeDest` as the `destination` of a subscriber function to define which tables Tabsdata writes in Snowflake.

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.snowflake import SnowflakeDest

@subscriber(
    destination=SnowflakeDest(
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
    

## Function Config Parameters

### `tables`

Defines the destination tables the subscriber writes to in Snowflake.

Each element in `tables` represents one destination slot and maps positionally to a value returned by the subscriber function. Each name is a 1-, 2-, or 3-part name (`table`, `schema.table`, or `database.schema.table`); double-quote a part for a case-sensitive or special-character name.

### `if_table_exists`

`"merge"` applies inserts, updates, and deletes by key and requires a `merge_cfg` list. See [Merge configuration](https://docs.tabsdata.com/developer/guide/functions/sql-merge#merge-configuration) for a complete example.

Controls what happens when the destination table already exists. `"append"` (the default) adds rows. `"replace"` issues `TRUNCATE` before `COPY INTO`. The existing schema is preserved.

A table the connector creates gets its column types from the returned frame, with every column nullable and no primary key. To choose keys, indexes or partitioning, create the table before the subscriber's first run; the connector writes into an existing table by column name, and `"replace"` keeps its definition. `if_table_exists` applies to every table the subscriber writes; use two subscribers to replace some tables and append to others.

### `dest_cfg`

Sets additional destination configuration. Supported keys include `snowflake.logging_level` and `snowflake.schema_evolution_engine`. The engine key is only for a merge under `schema_evolution="update"`, where it must be `"iceberg"`. See [Schema evolution](#schema-evolution).

## Write behavior

Each entry in `tables` is one destination slot and maps by position to a value returned by the subscriber function. Returning `None` for a slot skips that write.

`if_table_exists="append"` adds rows. `"replace"` truncates before `COPY INTO`. The existing table definition stays in place. `"merge"` applies inserts, updates, and deletes by key and needs `merge_cfg`.

### Schema evolution

`schema_evolution` decides what a write does when the returned frame has a column the destination table lacks, or a type wider than the column's. `"strict"`, the default, refuses a new column, and refuses a wider type unless its values fit the column. `"update"` changes the table to fit the frame. On Snowflake, the schema evolution `"update"` uses depends on `if_table_exists`:

| `if_table_exists` | `"update"` uses | Changes to the table |
| --- | --- | --- |
| `"append"`, `"replace"` | Snowflake's native schema evolution, `ENABLE_SCHEMA_EVOLUTION` | Adds columns and makes columns nullable. It never widens a type. |
| `"merge"` | [Iceberg schema evolution](https://docs.tabsdata.com/developer/guide/connectors/schema-evolution#native-and-iceberg-schema-evolution), applied by the connector through `ALTER TABLE`. Needs `dest_cfg={"snowflake.schema_evolution_engine": "iceberg"}`. | Adds columns and widens types. |

Snowflake's native schema evolution does not apply to `MERGE`. A merge under `"update"` without the `iceberg` engine is refused at registration. `snowflake.schema_evolution_engine` is accepted only on a merge under `"update"`: setting it on `"append"` or `"replace"`, or on a merge under `"strict"`, is also refused at registration. See [Schema Evolution](https://docs.tabsdata.com/developer/guide/connectors/schema-evolution) for the types each destination widens.

## Staging

A subscriber writes each table as Parquet files to a staging area. Snowflake loads them with `COPY INTO`. The connection decides where:

| Connection | Staging area | Who moves the files |
| --- | --- | --- |
| `staging` set | Your own bucket or container | Tabsdata writes the files there. Snowflake loads them through a temporary external stage that the connector creates for the session. |
| `stage` set | That permanent internal stage | Tabsdata uploads the files with `PUT`. |
| Neither | A temporary internal stage | Tabsdata uploads the files with `PUT`. |

`stage` and `staging` cannot be set together. For how Snowflake reaches a staging location and the hosts to allow, see [Staging locations](#staging-locations).

### On Kubernetes or in Snowflake

When Tabsdata runs on Kubernetes or in Snowflake, you must set `staging`.

There, Tabsdata reaches only the hosts its network policies allow. With `staging`, the storage endpoints are explicit, those of your own bucket or container. You can add them to the ingress and egress network policies. An internal stage, temporary or permanent, uses storage endpoints that Snowflake chooses. They may vary. They are hard to pinpoint in a policy.

Tabsdata does not check this when you create the collection. Without `staging`, the subscriber fails when it runs, if the policy blocks the storage endpoint.

### Permissions on the bucket

On Amazon S3, the bucket must allow these actions. Without a storage integration, one access key does both jobs and needs both lists.

| Who | On the bucket | On the objects under `base_path` |
| --- | --- | --- |
| Tabsdata: the location's access key | `s3:ListBucket` | `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject`, `s3:AbortMultipartUpload` |
| Snowflake: the integration's IAM role, or the same key | `s3:ListBucket`, `s3:GetBucketLocation` | `s3:GetObject`, `s3:GetObjectVersion`, `s3:DeleteObject` |

On Azure, Tabsdata uses the storage account key. The integration's service principal needs `Storage Blob Data Contributor` on the container.

On Google Cloud Storage, Tabsdata's service account needs `Storage Legacy Bucket Reader` and `Storage Object User` on the bucket. The integration's service account needs to read the bucket, and to list, read and delete its objects.

### The staging folder

Each subscriber stages in a folder of its own, named by the function's ID: `<base_path>/<function id>/` in the bucket, or `@<stage>/<function id>/` on an internal stage. It empties that folder before each write. It deletes the files of the write when it ends, also when it fails. Nothing else under `base_path`, or on the stage, is touched. Several subscribers can share one location.

A run that is killed can leave files behind. The subscriber's next run deletes them. If it will not run again, delete its folder. A lifecycle rule on the bucket can also expire the files after a few days.

## Operational notes

-   A one-part table name uses the connection's database and schema. Two- and three-part names override one or both defaults.
-   Replace mode truncates the table and keeps its definition. The schema check runs before the truncate. Under `schema_evolution="strict"`, a frame with a new column, or a wider type whose values do not fit, is refused with `SQL_COMMON_10`. The table is left as it was.
-   Tabsdata does not connect to Snowflake, or to the staging location, when the collection is created. Account, role, warehouse, stage, staging location, and permission errors appear when the subscriber runs.
-   To move a subscriber from an internal stage to your own bucket, edit the connection file. Remove `stage`, add `staging`, and run `tdk collection update --name snowflake_out --conn-file conn-snowflake.yaml`. The subscriber's code does not change.

## Connection

Snowflake subscribers use `SnowflakeDestConn` to define the account, credentials, and default namespace used by the subscriber.

conn-snowflake.yaml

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
      user: 'secret:tabsdata_svc'
      password: 'secret:CorrectHorseBatteryStaple'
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
    

### Create the collection

A subscriber is registered in a destination collection, and a destination collection is created with its connection. Every function registered in the collection uses that connection.

Generate a connection template, which lists all the connection fields:

```bash
tdk connection template --type snowflake-bulk-out --file conn-snowflake.yaml
```

Edit the template file with the Snowflake connection information, check it, and create the collection with it:

```bash
tdk connection validate --file conn-snowflake.yaml
```

```bash
tdk collection create --name snowflake_out --conn-file conn-snowflake.yaml
```

Then register the subscriber in the collection:

```bash
tdk fn register --coll snowflake_out --path write_orders.py::write_orders
```

-   The collection goes in the `destinations` group, because the connection is a destination connection. `--group` can be left out; if it is given, it must be `destinations`.
-   `secret:<value>` gives a secret value in the file itself. `$secret:<ENV_VAR>` reads it from an environment variable when the collection is created. Either way, Tabsdata stores the secret separately. The stored connection only shows a placeholder.
-   Functions in the collection must use the connector of its connection: `SnowflakeDest` for a collection created with `SnowflakeDestConn`. Transformers go in a collection of their own.
-   To change the connection later, for example to rotate a password, run `tdk collection update --name snowflake_out --conn-file conn-snowflake.yaml`. The connector cannot change; to use another one, create another collection.
-   Creating a source or destination collection requires permission to manage the project.
-   The template has the `staging` block commented out, in its Amazon S3 form. Uncomment and fill it to use an external staging location. For Azure or Google Cloud Storage, replace it with the block for that cloud.

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

### Connection Config Parameters

#### `account`

The Snowflake account identifier or locator, such as `ABCDEFG-XY12345`.

#### `credentials`

The Snowflake credentials used to authenticate. `UserPassword` requires a `user` and `password`; a personal access token can be passed as the password.

#### `role`

An optional role the connection runs `USE` for before writing.

#### `database`

The default database. Required when `schema` is set.

#### `schema`

The default schema. Requires `database` to be set.

#### `warehouse`

An optional warehouse the connection runs `USE WAREHOUSE` for. `USE WAREHOUSE` is only issued when this is set.

#### `stage`

An optional permanent internal stage used for `PUT` and `COPY INTO`. When neither `stage` nor `staging` is set, the connector uses a temporary internal stage. It cannot be set together with `staging`. Do not use it when Tabsdata runs on Kubernetes or in Snowflake. Set `staging` instead.

If `stage` names a stage that does not exist, the connector creates it. That needs `CREATE STAGE` on the schema.

#### `staging`

An optional cloud storage location where the Parquet files are staged, instead of an internal stage: an `S3Location`, an `AzBlobLocation` or a `GCSLocation`. **It must be set when Tabsdata runs on Kubernetes or in Snowflake.** See [Staging](#staging).

| Field | `S3Location` | `AzBlobLocation` | `GCSLocation` | Description |
| --- | --- | --- | --- | --- |
| `bucket` | required |  | required | The bucket's name. |
| `container` |  | required |  | The container's name. |
| `region` | required |  |  | The bucket's AWS region, such as `us-east-1`. |
| `credentials` | `AwsAccessSecretKey`, required | `AzureAccountKey`, required | `GCPJson`, required | What Tabsdata uses to write, list, read and delete the staged files. |
| `base_path` | optional | optional | optional | The folder to stage under. Starts with `/` and does not end with `/`. Default `/`. |
| `storage_integration` | optional | optional | required | The name of a Snowflake storage integration that allows the location. Snowflake then uses it to reach the files. |
| `cfg` | optional | optional | optional | `obstore.*` keys for the client Tabsdata writes the files with. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options). A key that sets an endpoint is refused. An S3-compatible service cannot be used. |

Azure Blob Storage `staging` example

```yaml
  staging:
    kind: snowflakeAzBlobLocation
    apiVersion: '1.0'
    type: tabsdatak.conn.snowflake:AzBlobLocation
    spec:
      container: 'staging'
      base_path: '/tabsdata/snowflake'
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
      base_path: '/tabsdata/snowflake'
      storage_integration: 'GCS_STAGING_INT'
      credentials:
        kind: gcpJsonCredentials
        apiVersion: '1.0'
        type: tabsdatak.conn.common.types:GCPJson
        spec:
          json: '$secret:GCP_SERVICE_ACCOUNT_JSON'
```

#### `conn_cfg`

Optional settings of the Snowflake Python connector. Each key is `snowflake.connector.<name>`, where `<name>` is a parameter of `snowflake.connector.connect`, such as `login_timeout`, `network_timeout`, `session_parameters` or `proxy_host`:

```yaml
  conn_cfg:
    snowflake.connector.login_timeout: 60
    snowflake.connector.network_timeout: 600
    snowflake.connector.session_parameters:
      QUERY_TAG: tabsdata
```

-   A key with another prefix, or none, is refused (`SNOWFLAKE_36`). Before 2.6.0, such a key was accepted and ignored.
-   A key the connector sets itself is refused (`SNOWFLAKE_37`), such as the account, the user or the role.

## Errors

| Code | When |
| --- | --- |
| `SNOWFLAKE_33` | `stage` and `staging` are both set (collection create or update). Keep one. |
| `SNOWFLAKE_1` | A field of the connection is missing or not valid (collection create or update). The message names it, such as `staging.region: Field required`, or `staging.storage_integration` for Google Cloud Storage. |
| `SNOWFLAKE_32` | The location's `cfg` sets an endpoint (collection create or update). Remove that key. |
| `SNOWFLAKE_36` | A `conn_cfg` key does not start with `snowflake.connector.` (collection create or update). |
| `SNOWFLAKE_37` | A `conn_cfg` key names a value the connector sets itself (collection create or update). Remove it. |
| `SNOWFLAKE_34` | Snowflake refused to create the external stage (subscriber run). The message gives the location and Snowflake's reason, such as an integration that does not allow the location. |
| `SNOWFLAKE_35` | Tabsdata could not write, list or delete files in the location (subscriber run). Check its credentials, their permissions, and the network policy. |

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
