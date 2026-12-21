# ClickHouse Destination

> Reference for the Tabsdata ClickHouse connector.

Source: https://docs.tabsdata.com/developer/guide/destinations/clickhouse

The ClickHouse connector lets Tabsdata subscribers write data from Tabsdata tables into ClickHouse.

The connector stages the data as Parquet files in cloud storage, then loads it into ClickHouse from there.

write\_orders.py

```python
from tabsdatak.api import subscriber, TableFrameSpec
from tabsdatak.conn.clickhouse import ClickHouseDest

@subscriber(
    destination=ClickHouseDest(
        tables=[
            "orders",
        ],
        if_table_exists="replace",
        schema_evolution="strict",
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

## Prerequisites

-   The target database exists. The connector does not create databases; `database` defaults to `default`.
-   The ClickHouse user can create tables and insert into them in that database, truncate them when replace mode is used, and alter them when `schema_evolution="update"` is used. It can read `system.tables` and `system.columns`.
-   Tabsdata can write to the staging location. ClickHouse reads the staged Parquet files through its `s3` or `azureBlobStorage` table function. For that, the ClickHouse user needs `CREATE TEMPORARY TABLE ON *.*` and the source privilege of the staging location, also `ON *.*`: `S3` for an `S3Location` or a `GCSLocation`, `AZURE` for an `AzBlobLocation`.

## Step 1: ClickHouse Connection Setup

ClickHouse subscribers use `ClickHouseDestConn` to define the server, the credentials, and the cloud storage the data is staged in.

conn-clickhouse.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.clickhouse:ClickHouseDestConn
spec:
  host: 'clickhouse.internal'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_writer'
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
      base_path: '/clickhouse'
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
    tdk connection template --type clickhouse-bulk-out --file conn-clickhouse.yaml
    ```
    
2.  Edit the file with your ClickHouse details and credentials. Fill in the following fields:
    
    -   `host`: DNS host name or IPv4 address of the ClickHouse server
    -   `port`: HTTP(S) port. Optional, defaults to `"8123"`.
    -   `database`: default database for destination table names without one. Optional, defaults to `"default"`.
    -   `secure`: `"true"` for HTTPS. Optional, defaults to `"false"`.
    -   `credentials`: `user` and `password` of the ClickHouse user
    -   `staging`: the S3, Azure Blob Storage or GCS location the Parquet files are staged in
        -   For S3: `bucket`, `region`, `credentials` (`access_key_id` and `secret_access_key`) and `base_path`
        -   For Azure: `container`, `credentials` (`account_name` and `account_key`) and `base_path`
        -   For GCS: `bucket`, `credentials` (`json`), `hmac_credentials` (`access_key` and `secret_key`) and `base_path`
    -   `entity_whitelist`: has no effect yet. Optional.
    -   `conn_cfg`: `clickhouse_connect.*` settings of the ClickHouse client. Optional. See [`conn_cfg`](#conn_cfg).
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-clickhouse.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name clickhouse_out --conn-file conn-clickhouse.yaml
    
    # update an existing collection
    tdk collection update --name clickhouse_out --conn-file conn-clickhouse.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   A subscriber is registered in a destination collection, and a destination collection is created with its connection. Every function registered in the collection uses that connection.
-   The collection goes in the `destinations` group, because the connection is a destination connection. `--group` can be left out; if it is given, it must be `destinations`.
-   `secret:<value>` gives a secret value in the file itself. `$secret:<ENV_VAR>` reads it from an environment variable when the collection is created. Either way, Tabsdata stores the secret separately. The stored connection only shows a placeholder.
-   Functions in the collection must use the connector of its connection: `ClickHouseDest` for a collection created with `ClickHouseDestConn`. Transformers go in a collection of their own.
-   To change the connection later, for example to rotate a password, run `tdk collection update --name clickhouse_out --conn-file conn-clickhouse.yaml`. The connector cannot change; to use another one, create another collection.
-   Creating a source or destination collection requires permission to manage the project.

## Step 2: ClickHouse Subscriber Setup

Configure `ClickHouseDest` as the `destination` of a subscriber function to define which tables Tabsdata writes in ClickHouse.

write\_orders.py

```python
from tabsdatak.api import subscriber, TableFrameSpec
from tabsdatak.conn.clickhouse import ClickHouseDest

@subscriber(
    destination=ClickHouseDest(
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
    

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your ClickHouse connection:
    
    ```bash
    tdk fn register --coll clickhouse_out --path write_orders.py::write_orders
    ```
    

## Reference

### ClickHouse Connection

conn-clickhouse.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.clickhouse:ClickHouseDestConn
spec:
  host: 'clickhouse.internal'
  port: '8443'
  database: 'analytics'
  secure: 'true'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_writer'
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
      base_path: '/clickhouse'
```

### Connection parameters

parameter

`host`strrequired

DNS host name or IPv4 address of the ClickHouse server.

parameter

`port`stroptionaldefault: "8123"

HTTP(S) port, from 1 to 65535.

parameter

`database`stroptionaldefault: "default"

Supplies the database for destination table names without one. The database must already exist.

parameter

`secure`stroptionaldefault: "false"

`"true"` for HTTPS and `"false"` (the default) for HTTP. It does not change the port. Set `port` as well. HTTPS ClickHouse is usually on 8443.

parameter

UserPasswordrequired

A `UserPassword` containing the ClickHouse username and password. Cloud storage credentials are configured separately under `staging`.

parameter

`credentials.spec.user`strrequired

ClickHouse username.

parameter

`credentials.spec.password`strrequired

ClickHouse password.

parameter

CloudLocationrequired

Use one of the location classes from `tabsdatak.conn.clickhouse`:

| Location | Required fields | Credentials |
| --- | --- | --- |
| `S3Location` | `bucket`, `region`, `credentials` | `AwsAccessSecretKey` |
| `AzBlobLocation` | `container`, `credentials` | `AzureAccountKey` |
| `GCSLocation` | `bucket`, `credentials`, `hmac_credentials` | `GCPJson` for uploads and `GCPHmac` for ClickHouse reads |

Tabsdata must be able to upload the staged files, and ClickHouse must be able to read them. For GCS, both credential types are required: uploads use the native GCS API, while ClickHouse reads through the S3-compatible endpoint. Keys under `cfg` on the location configure the object store; see [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).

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

HMAC keys ClickHouse uses to read the staged files through the S3-compatible endpoint. GCS only.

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

A YAML list of regular expressions, not a comma-separated string. It is checked to be a list of valid regular expressions, but it has no effect yet. Leave it out.

parameter

`conn_cfg`dictoptional

Optional settings of the ClickHouse client. Each key is `clickhouse_connect.<name>`, where `<name>` is a keyword of `clickhouse_connect.get_client`, such as `connect_timeout`, `send_receive_timeout`, `settings`, `verify`, `ca_cert` or `https_proxy`:

-   A key with another prefix, or none, is refused (`CLICKHOUSE_18`). Before 2.6.0, such a key was accepted and ignored.
-   A key the connector sets itself is refused (`CLICKHOUSE_19`): the host, the port, the database, the user, the password and `secure`, among others.
-   Timeouts are set here, and only here. The function config has none.

### Subscriber function

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.clickhouse import ClickHouseDest

@subscriber(
    destination=ClickHouseDest(
        tables=["orders", "analytics.customers"],
        if_table_exists="append",
        schema_evolution="update",
    ),
    input_tables=["orders", "customers"],
)
def write_orders(orders, customers):
    return orders, customers
```

### Subscriber parameters

parameter

`tables`list\[str\]required

Defines the destination tables the subscriber writes to in ClickHouse, as a non-empty list. A table cannot be listed twice, and names that differ only in quoting count as the same. Each name is `table` or `database.table`; quote a part with backticks if it has special characters.

Each element in `tables` represents one destination slot and maps positionally to a value returned by the subscriber function.

parameter

`if_table_exists`stroptionaldefault: "append"

`"append"` (the default) adds rows to the existing table. `"replace"` empties the table and loads the returned rows: the first run creates the table, and later runs truncate it.

parameter

`schema_evolution`stroptionaldefault: "strict"

`"strict"` (the default) refuses a write that adds a column, brings a wider type whose values do not fit the column, or writes NULL into a non-`Nullable` column, with `SQL_COMMON_10`, before anything is loaded. Column order is ignored, a narrower type fits, and a column the frame lacks is written as NULL. `"update"` adds `Nullable` columns, makes columns nullable and widens integers up to 64 bits and `Float32` to `Float64`; it never drops or reorders columns. Before 2.3.0 `"update"` was called `"iceberg"`, which now fails validation. See [Schema Evolution](https://docs.tabsdata.com/developer/guide/connectors/schema-evolution).

parameter

`dest_cfg`dictoptional

Sets additional destination configuration. The accepted key is `clickhouse.logging_level`. ClickHouse always uses Iceberg schema evolution. `clickhouse.schema_evolution_engine` is refused at registration.

### Subscriber Write Behavior

Each entry in `tables` is one destination slot and maps by position to a value returned by the subscriber function. Returning `None` for a slot skips that write.

`if_table_exists="append"` adds rows. `"replace"` truncates the table and inserts. The table's engine, `ORDER BY` and `PARTITION BY` are kept. Neither mode runs in a transaction: if the insert fails after `"replace"`, the table is left empty. A failed create leaves no table. Multiple tables are written one after another.

With `schema_evolution="strict"`, a new column, or a wider type whose values do not fit, is refused; `"update"` applies supported schema changes.

#### Tables the connector creates

A destination table that does not exist is created on the first write as `ENGINE = MergeTree() ORDER BY tuple()`: no sorting key, no primary key and no partitioning. Every scalar column is `Nullable`, dates are `Date32`, timestamps `DateTime64`, durations `Int64` and binary values `String`.

To choose the engine, the sorting or primary key, partitions or non-nullable columns, create the table before the subscriber's first run. The connector inserts into an existing table by column name, a table column the frame lacks takes its default, and `"replace"` truncates the table without changing its definition.

#### Replacing some tables and appending to others

`if_table_exists` applies to every table a subscriber writes. To replace some tables and append to others, write them from two subscribers:

Replacing some tables and appending to others example

export\_snapshot.py

```python
from tabsdatak.api import subscriber, TableFrameSpec, TableFramesSpec
from tabsdatak.conn.clickhouse import ClickHouseDest
from tabsdatak.tableframe.functions import concat

@subscriber(
    destination=ClickHouseDest(tables=["daily_snapshot"], if_table_exists="replace"),
    input_tables=["sales/daily_snapshot"],
)
def export_snapshot(snapshot: TableFrameSpec) -> TableFrameSpec:
    return snapshot

@subscriber(
    destination=ClickHouseDest(tables=["events"], if_table_exists="append"),
    input_tables=["sales/events@NEW"],
)
def export_events(events: TableFramesSpec) -> TableFrameSpec:
    return concat(events)
```

#### Schema evolution

`schema_evolution` decides what a write does when the returned frame has a column the destination table lacks, or a type wider than the column's. `"strict"`, the default, refuses a new column, and refuses a wider type unless its values fit the column. `"update"` changes the table to fit the frame. On ClickHouse, `"update"` uses [Iceberg schema evolution](https://docs.tabsdata.com/developer/guide/connectors/schema-evolution#native-and-iceberg-schema-evolution), applied by the connector, on `"append"` and `"replace"`: it adds `Nullable` columns, makes columns nullable, widens integers up to 64 bits, signed and unsigned, and widens `Float32` to `Float64`. `"merge"` is not supported.

### Operational notes

-   The connector stages Parquet files before ClickHouse reads them. A run needs both staging access and ClickHouse access.
-   Staged files are deleted after each run, whether or not the write succeeds. The staging credentials need list and delete permission under `base_path`, as well as upload.
-   Each run of a subscriber stages in a folder of its own, `<base_path>/<function id>/<run>/`. It empties the function's folder before each write. Nothing else under `base_path` is touched.
-   GCS staging needs service-account JSON for uploads and HMAC credentials for ClickHouse's S3-compatible reads.
-   The ClickHouse server reads the staged files itself. S3 uses AWS unless `obstore.endpoint` is set. Azure uses `core.windows.net` unless `obstore.endpoint` is set. GCS always uses `storage.googleapis.com` and refuses an endpoint with `CLICKHOUSE_12`.
-   Tabsdata does not contact ClickHouse or the staging service when the collection is created. Those checks happen when the subscriber runs.
