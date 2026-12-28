# StarRocks Destination

> Reference for the Tabsdata StarRocks destination: staging, write modes, schema evolution, and the connection.

Source: https://docs.tabsdata.com/developer/guide/destinations/starrocks

The `StarRocksDest` connector can be used by a subscriber function to write data from Tabsdata tables into StarRocks tables.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.starrocks import StarRocksDest


@subscriber(
    destination=StarRocksDest(
        tables=["orders"],
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

## Prerequisites

-   The destination database and tables. The connector does not create them.
-   A staging bucket or container in Amazon S3, Azure Blob Storage or Google Cloud Storage.

## Step 1: Complete StarRocks and Storage Configuration

Before building in Tabsdata, several configuration steps need to be completed within StarRocks and your cloud storage. This includes the following steps:

1.  **StarRocks user:** the StarRocks user for the connection requires `INSERT` permissions on the destination tables
2.  **Staging credentials:** the credentials for the staging location require permissions to list, read, write and delete objects

Please use the following instructions below to do so.

StarRocks Setup Instructions

### Step 1: Create the StarRocks user

The StarRocks user loads the staged files into the destination tables. Create a user with the following privileges:

-   `INSERT` on every destination table.
-   `DELETE` on the tables written with `if_table_exists="replace"`. StarRocks checks it for `TRUNCATE`.
-   `ALTER` on the tables written with `schema_evolution="update"`.
-   At least one privilege in the connection's `database`. Without any, StarRocks drops the connection.

A privilege given through a role counts only when the role is one of the user's default roles.

Note the user name and password for now. They go into your connection's `credentials` field.

### Step 2: Create the staging credentials

The staging credentials list, read, write and delete objects under the staging `base_path`. Create credentials for your staging location:

-   Amazon S3: an AWS access key (`AwsAccessSecretKey`)
-   Azure Blob Storage: an account key (`AzureAccountKey`)
-   Google Cloud Storage: a service-account JSON key (`GCPJson`) for Tabsdata, and HMAC keys (`GCPHmac`) for StarRocks

On S3 and Azure, StarRocks reads the staged files with the same credentials. See [Staging](#staging).

Note the credentials for now. They go into your connection's `staging` `credentials` field. For Google Cloud Storage, the HMAC keys go into `hmac_credentials`.

## Step 2: StarRocks Connection Setup

In order for a subscriber to write to StarRocks, Tabsdata needs to know what frontend to connect to, what credentials to use, and where to stage the files. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for StarRocks and the staging location. Tabsdata functions within that collection use the connection to access StarRocks at runtime.

A subscriber uses a `StarRocksDestConn` connection.

conn-starrocks-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.starrocks:StarRocksDestConn
spec:
  host: 'starrocks-fe.internal'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_writer'
      password: 'secret:example-password'
  staging:
    kind: starRocksS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.starrocks:S3Location
    spec:
      bucket: 'acme-staging'
      region: 'us-east-1'
      base_path: '/tabsdata/starrocks'
      credentials:
        kind: awsAccessSecretKeyCredentials
        apiVersion: '1.0'
        type: tabsdatak.conn.common.types:AwsAccessSecretKey
        spec:
          access_key_id: '$secret:AWS_ACCESS_KEY_ID'
          secret_access_key: '$secret:AWS_SECRET_ACCESS_KEY'
```

-   required
    
-   optional
    
-   required
    
-   optional
    
-   required
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type starrocks-bulk-out --file conn-starrocks-out.yaml
    ```
    
2.  Edit the file with your StarRocks connection details and credentials. Fill in the following fields:
    
    -   `host`: address of the StarRocks frontend
    -   `user`: the user from [StarRocks Setup Instructions](#starrocks-setup-instructions)
    -   `password`: the user's password
    -   `staging.spec.bucket`: the S3 staging bucket
    -   `staging.spec.region`: AWS region of the bucket
    -   `staging.spec.credentials.spec.access_key_id`: the AWS access key ID from [StarRocks Setup Instructions](#starrocks-setup-instructions)
    -   `staging.spec.credentials.spec.secret_access_key`: the AWS secret access key
    
    The optional fields are described in [Connection parameters](#connection-parameters).
    
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-starrocks-out.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name starrocks_out --conn-file conn-starrocks-out.yaml
    
    # update an existing collection
    tdk collection update --name starrocks_out --conn-file conn-starrocks-out.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a password, run `tdk collection update --name starrocks_out --conn-file conn-starrocks-out.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `StarRocksDest`, the connector of its `StarRocksDestConn` connection. Transformers go in a collection of their own.
-   A publisher reads StarRocks with a `StarRocksSrcConn` connection, in a collection of its own. See [StarRocks Source](https://docs.tabsdata.com/developer/guide/sources/starrocks).
-   Tabsdata checks the connection document when the collection is created. It does not connect to StarRocks or the staging location then. Connection, privilege and staging errors appear when the subscriber runs.
-   Creating a source or destination collection requires permission to manage the project.

## Step 3: StarRocks Subscriber Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata subscriber function. The subscriber is where you specify the Tabsdata tables you want to write and which StarRocks tables you want to write them into.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.starrocks import StarRocksDest


@subscriber(
    destination=StarRocksDest(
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
    

`write_orders` writes the `orders` Tabsdata table into the `orders` table of the connection's database.

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your StarRocks connection:
    
    ```bash
    tdk fn register --coll starrocks_out --path write_orders.py::write_orders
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
2.  Build a Tabsdata subscriber that uses the StarRocks connector and the connection created in the previous step to write into StarRocks.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### StarRocks Connection

conn-starrocks-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.starrocks:StarRocksDestConn
spec:
  host: 'starrocks-fe.internal'
  port: '9030'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_writer'
      password: 'secret:example-password'
  database: 'sales'
  staging:
    kind: starRocksS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.starrocks:S3Location
    spec:
      bucket: 'acme-staging'
      region: 'us-east-1'
      base_path: '/tabsdata/starrocks'
      credentials:
        kind: awsAccessSecretKeyCredentials
        apiVersion: '1.0'
        type: tabsdatak.conn.common.types:AwsAccessSecretKey
        spec:
          access_key_id: '$secret:AWS_ACCESS_KEY_ID'
          secret_access_key: '$secret:AWS_SECRET_ACCESS_KEY'
      cfg:
        obstore.aws_client_timeout: '60s'
  conn_cfg:
    connect_timeout: 30
    read_timeout: 1800
```

### Connection parameters

parameter

`host`strrequired

DNS hostname or IPv4 address of the StarRocks frontend.

parameter

`port`stroptionaldefault: 9030

MySQL-protocol port of the frontend, from 1 to 65535.

parameter

UserPasswordrequired

StarRocks user and its password. See Step 1 of [StarRocks Setup Instructions](#starrocks-setup-instructions) for its privileges.

parameter

`credentials.spec.user`strrequired

StarRocks user name.

parameter

`credentials.spec.password`strrequired

Password of the StarRocks user.

parameter

`database`stroptionaldefault: default

Database of the table names in `tables` without one. Letters, digits and underscores, not starting with a digit.

parameter

S3Location | AzBlobLocation | GCSLocationrequired

Bucket or container the Parquet files are staged in. StarRocks loads them from there. See [Staging](#staging).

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

Credentials Tabsdata writes, lists, reads and deletes the staged files with. On S3 and Azure, StarRocks reads the files with them too. See [Staging](#staging).

parameter

`staging.spec.hmac_credentials`GCPHmacrequired

HMAC keys StarRocks reads the staged files with, through the S3-compatible endpoint of Google Cloud Storage. `GCSLocation` only.

parameter

`staging.spec.base_path`stroptionaldefault: /

Folder to stage under, in the bucket or container. It starts with `/` and does not end with `/`. See [The staging folder](#the-staging-folder).

parameter

`staging.spec.cfg`dictoptional

`obstore.*` keys for the client Tabsdata writes, reads and deletes the files with. StarRocks does not use them. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).

parameter

`conn_cfg`dictoptional

Keyword arguments of the `pymysql` driver. See [`conn_cfg` keywords](#conn_cfg-keywords).

#### `conn_cfg` keywords

`conn_cfg` passes its keys to `pymysql.connect`, the driver the connector reaches the frontend with. Each key is a keyword of `pymysql.connect`, with no prefix. These keywords set timeouts, TLS and the session:

| Key | Sets |
| --- | --- |
| `connect_timeout` | Seconds to wait for the connection to open. Defaults to `10`. |
| `read_timeout` | Seconds to wait for a read from the server. Defaults to no limit. |
| `write_timeout` | Seconds to wait for a write to the server. Defaults to no limit. |
| `ssl_ca` | Path of the PEM file with the CA certificate that signed the server's certificate. |
| `ssl_cert` | Path of the PEM file with the client certificate. |
| `ssl_key` | Path of the PEM file with the private key of the client certificate. |
| `ssl_verify_cert` | `true` checks that the server's certificate is valid. |
| `ssl_verify_identity` | `true` checks that the server's host name matches its certificate. |
| `ssl_disabled` | `true` turns TLS off, even when the server offers it. |
| `init_command` | SQL statement run when each connection opens, such as `SET time_zone = '+00:00'`. |

File paths are paths on the Tabsdata server. A key that is not a keyword of `pymysql.connect` fails the subscriber run. Timeouts are set here. The subscriber has none of its own. The other keywords are listed in the [PyMySQL documentation](https://pymysql.readthedocs.io/en/latest/modules/connections.html).

### Subscriber function

write\_orders.py

```python
import logging

from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.starrocks import StarRocksDest


@subscriber(
    destination=StarRocksDest(
        tables=["orders"],
        if_table_exists="append",
        schema_evolution="strict",
        dest_cfg={
            "starrocks.logging_level": logging.INFO,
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

Destination tables, as `table` or `database.table`. Each table must exist. Each element maps by position to a value the subscriber function returns. See [Table names](#table-names).

parameter

`if_table_exists`"append" | "replace"optionaldefault: append

What a write does to the rows already in the table. See [Subscriber Write Behavior](#subscriber-write-behavior).

parameter

`schema_evolution`"strict" | "update"optionaldefault: strict

What a write does when the returned table has a column the destination table lacks, or a wider type. See [Schema evolution](#schema-evolution).

parameter

dictoptional

Additional destination configuration.

parameter

`starrocks.logging_level`intoptionaldefault: logging.ERROR

Log level of the connector in the function's log, as a Python logging level.

### Subscriber Write Behavior

The `if_table_exists` argument controls how Tabsdata writes to an existing StarRocks table.

-   `"append"` (default) adds rows to the existing table.
-   `"replace"` empties the existing table with `TRUNCATE`, then writes the incoming rows.

The destination table must exist when the subscriber runs. Tabsdata does not create StarRocks tables. A StarRocks table needs a key model and a `DISTRIBUTED BY` clause. Tabsdata cannot infer them from the data. A write to a missing table fails with StarRocks's table-not-found error.

During runtime, the subscriber stages each Tabsdata table as a Parquet file. StarRocks then loads the file into the table with `INSERT INTO ... SELECT * FROM FILES(...)`. See [Staging](#staging).

A StarRocks subscriber can pass a `TableFrame` or `None` as output. Passing `None` implies no data has changed and leaves its StarRocks table untouched.

Tabsdata writes each table in statements of its own, one table after another. If a subscriber fails part way, the tables written before the failure keep their new rows. A rerun with `"append"` writes those rows again. A `"replace"` that fails after the `TRUNCATE` can leave the table empty.

Multiple tables example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.starrocks import StarRocksDest


@subscriber(
    destination=StarRocksDest(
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

#### Table names

A table name passed into the `tables` parameter has at most two parts: the database and table (`sales.orders`). If a database is not provided (`orders`), the connection's `database` is used.

StarRocks table names are case-sensitive. `orders` and `Orders` are two different tables. Quote a part with backticks when it has characters other than letters, digits and underscores (`` `order-lines` ``). A table listed twice in `tables` is refused, also when one of the two is quoted (`orders` and `` `orders` ``).

#### Columns

Tabsdata loads each Tabsdata Table column into the StarRocks Table column of the same name, compared without case. The `INSERT` names the incoming columns. StarRocks fills the other columns of the table with their default value, or null. An `AUTO_INCREMENT` column gets generated values.

#### Schema evolution

The `schema_evolution` parameter decides write behavior when the Tabsdata Table and StarRocks Table schemas diverge:

-   `"strict"` (default) mode fails the function run if the Tabsdata Table has a column the StarRocks Table lacks, or a wider type. Two type differences are allowed. A text column takes text of any length. StarRocks refuses a value too long for the column. A number column takes a wider number type when every incoming value fits the column.
-   `"update"` changes the StarRocks Table to fit. Tabsdata adds each new column as a nullable column, with `ALTER TABLE ... ADD COLUMN`. It widens a column type with `ALTER TABLE ... MODIFY COLUMN`.

`"update"` widens these types:

| Column type | Widens to |
| --- | --- |
| `TINYINT`, `SMALLINT`, `INT`, `BIGINT` | A larger integer type, up to `LARGEINT` |
| `FLOAT` | `DOUBLE` |
| `VARCHAR(n)` | A longer `VARCHAR` |
| `DECIMAL(p,s)` | A `DECIMAL` with at least as many digits before and after the decimal point |

Under `"update"`, any other type change fails the function run.

Tabsdata compares the schemas before it loads a table. On `"replace"`, it compares them before the `TRUNCATE`. A refused write leaves its table as it was.

StarRocks runs a column type change as a job. Tabsdata waits for the job to finish before it loads the table, for up to 30 minutes. A job that StarRocks cancels, or that does not finish in time, fails the function run.

See [Schema Evolution](https://docs.tabsdata.com/developer/guide/connectors/schema-evolution) for how the setting works on every destination.

### Staging

A subscriber writes each table as a Parquet file to the connection's `staging` location. StarRocks reads the file from there with its `FILES()` table function.

| Location | Tabsdata writes, reads and deletes the files with | StarRocks reads the files with |
| --- | --- | --- |
| Amazon S3 (`S3Location`) | `credentials`, an AWS access key | The same access key |
| Azure Blob Storage (`AzBlobLocation`) | `credentials`, a storage account key | The same account key |
| Google Cloud Storage (`GCSLocation`) | `credentials`, a service-account JSON key | `hmac_credentials`, through the S3-compatible endpoint `storage.googleapis.com` |

The connector passes the credentials to StarRocks in each `FILES()` call. It removes them from every StarRocks error before it reports the error.

#### Permissions on the bucket

The staging credentials need to list, read, write and delete the objects under `base_path`. On Google Cloud Storage, the HMAC keys need to read them.

#### The staging folder

Each subscriber stages in a folder of its own, named by the function's id: `<base_path>/<function id>/`. Each write stages in a folder of its own under it, with one `<table>/<n>.parquet` file per table. `<table>` is the table name, with `_` in place of `.`. `<n>` is the table's position in `tables`, from `0`.

A write empties the subscriber's folder before it stages. It deletes its own folder when it ends, also when it fails. Nothing else under `base_path` is touched. Several subscribers and publishers can share one location.

Staging layout example

```text
<base_path>/
└── <function id>/                 # one folder per subscriber
    └── <run>/                     # one folder per write
        ├── sales_orders/0.parquet
        └── sales_order_lines/1.parquet
```

A run that is killed can leave files behind. The subscriber's next run deletes them. If it will not run again, delete its folder. A lifecycle rule on the bucket can also expire the files after a few days.

### Operational notes

-   Every function in the collection uses the same connection. Use another collection when functions need another StarRocks user or another staging location.
-   A load that fails with StarRocks's "Current available backends" error is retried every 5 seconds, for up to 5 minutes.

### Errors

| Code | When |
| --- | --- |
| `STARROCKS_1` | A field of the connection is missing or not valid (collection create or update). The message names it, such as `staging: Field required` or `staging.hmac_credentials: Field required`. |
| `STARROCKS-11` | `database` is not a valid StarRocks database name: letters, digits and underscores, not starting with a digit (collection create or update). |
| `CONN-24` | `port` is not a TCP port number from 1 to 65535 (collection create or update). |
| `CONN-17` | The location's `base_path` does not start with `/`, ends with `/`, or has an empty segment (collection create or update). |
| `STARROCKS_2` | A subscriber setting is not valid (function registration). The message names it, such as an `if_table_exists` other than `"append"` or `"replace"`, or a `dest_cfg` key other than `starrocks.logging_level`. |
| `CONN-29` | A table name has more than two parts (function registration). |
| `CONN-37` | A table is listed twice in `tables`, also when one of the two is quoted (function registration). |
| `STARROCKS_3` | The subscriber function returned a different number of tables than `tables` lists (subscriber run). |
| `STARROCKS_4` | Tabsdata could not connect to StarRocks (subscriber run). Check `host`, `port`, `credentials` and the network. |
| `STARROCKS_5` | Staging or loading a table failed (subscriber run). The message names the table. The cause carries the error, such as a missing table, a missing privilege or a staging location Tabsdata cannot write to. |
| `SQL_COMMON_10` | A returned table has a column the destination table lacks, or a wider type, and `schema_evolution` does not allow the change (subscriber run). |
| `STARROCKS_12` | StarRocks cancelled a column type change, or did not finish it within 30 minutes (subscriber run). |
