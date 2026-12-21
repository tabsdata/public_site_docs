# Amazon S3 Destination

> Reference for the Tabsdata Amazon S3 connector.

Source: https://docs.tabsdata.com/developer/guide/destinations/amazon-s3

Use the `S3Dest` connector to write Tabsdata tables into Amazon S3 as files.

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.s3 import S3Dest, DestFileFormat

@subscriber(
    destination=S3Dest(
        paths=["exports/orders.parquet"],
        format=DestFileFormat.PARQUET,
    ),
    input_tables=["orders"],
)
def write_orders(orders):
    return orders
```

## Prerequisites

-   An Amazon S3 bucket.
-   An AWS access key ID and secret access key that can access the bucket.

## Step 1: Amazon S3 Connection Setup

In order for a subscriber to successfully write to Amazon S3, Tabsdata needs to know what bucket to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your Amazon S3 bucket. Tabsdata functions within that collection use the connection to access your bucket at runtime.

A subscriber uses an `S3DestConn` connection.

conn-s3-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.s3:S3DestConn
spec:
  bucket: 'acme-export'
  region: 'us-east-1'
  credentials:
    kind: awsAccessSecretKeyCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:AwsAccessSecretKey
    spec:
      access_key_id: 'secret:AKIAIOSFODNN7EXAMPLE'
      secret_access_key: 'secret:wJalrXUtnFEMI0EXAMPLEKEY'
```

-   required
    
-   required
    
-   required
    
-   optional
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type s3-file-out --file conn-s3-out.yaml
    ```
    
2.  Edit the file with your Amazon S3 credentials. Fill in the following fields:
    
    -   `bucket`: Amazon S3 bucket name
    -   `region`: AWS region containing the bucket
    -   `credentials`: `access_key_id` and `secret_access_key` of the AWS access key
    -   `base_path`: base path within the bucket. Optional, defaults to `/`.
    -   `conn_cfg`: `obstore.*` keys that configure the object store. Optional. See [`conn_cfg`](#conn_cfg) and [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-s3-out.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name s3_out --conn-file conn-s3-out.yaml
    
    # update an existing collection
    tdk collection update --name s3_out --conn-file conn-s3-out.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name s3_out --conn-file conn-s3-out.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `S3Dest`, the connector of its `S3DestConn` connection.
-   `tdk connection validate` checks YAML syntax only. Connection errors from Amazon S3 surface when the function runs.

## Step 2: Amazon S3 Subscriber Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata subscriber function. The subscriber is where you specify the Tabsdata tables you want to write and which Amazon S3 files you want to write them into.

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.s3 import S3Dest, DestFileFormat

@subscriber(
    destination=S3Dest(
        paths=[
            "exports/orders.parquet",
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
    

`write_orders` writes the `orders` Tabsdata table into S3 as `exports/orders.parquet`.

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your Amazon S3 destination connection:
    
    ```bash
    tdk fn register --coll s3_out --path write_orders.py::write_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into Amazon S3 as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems without having to hardcode secrets directly into functions.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to your Amazon S3 bucket in Tabsdata.
2.  Build a Tabsdata subscriber that uses the Amazon S3 connector and the connection created in the previous step to write into your Amazon S3 bucket.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Amazon S3 Connection

conn-s3-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.s3:S3DestConn
spec:
  bucket: 'acme-export'
  region: 'us-east-1'
  credentials:
    kind: awsAccessSecretKeyCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:AwsAccessSecretKey
    spec:
      access_key_id: 'secret:AWS_ACCESS_KEY_ID'
      secret_access_key: 'secret:AWS_SECRET_ACCESS_KEY'
  base_path: '/hr'
```

### Connection parameters

parameter

`bucket`strrequired

Amazon S3 bucket name. The bucket is where the subscriber writes files.

parameter

`region`strrequired

The AWS region where the S3 bucket is located, such as `us-east-1`.

parameter

AwsAccessSecretKeyrequired

AWS credentials used to access the bucket.

parameter

`credentials.spec.access_key_id`strrequired

AWS access key ID.

parameter

`credentials.spec.secret_access_key`strrequired

AWS secret access key.

parameter

`base_path`stroptionaldefault: /

Base path within the bucket. All paths configured in `S3Dest` are relative to it. The base path starts with `/`, cannot end with `/`, and cannot contain empty path segments.

parameter

`conn_cfg`dictoptional

Connector configuration overrides. Use `obstore.*` keys to configure the object store, such as a custom endpoint. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).

### Subscriber function

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.s3 import S3Dest, DestFileFormat

@subscriber(
    destination=S3Dest(
        paths=["exports/${TRIGGERED_ON}/orders.parquet"],
        format=DestFileFormat.PARQUET,
    ),
    input_tables=["orders"],
)
def write_orders(orders):
    return orders
```

### Subscriber parameters

parameter

`paths`list\[str\]required

Files to write. Each path is relative to the connection's `base_path`. A destination path cannot begin or end with `/`, cannot contain empty path segments, and cannot contain globs. It can contain variables. See [Subscriber Write Behavior](#subscriber-write-behavior).

parameter

`format`DestFileFormatoptional

Output file format.

Options

-   `AUTO`defaultDetermines the format from the destination file's extension.
-   `CSV`CSV files.
-   `JSON`JSON files.
-   `AVRO`Avro files.
-   `PARQUET`Parquet files.

parameter

`format_cfg`dictoptional

Format-specific writer options, keyed by `DestFileFormat`.

parameter

`dest_cfg`dictoptional

Additional destination configuration.

### Subscriber Write Behavior

Each entry in a subscriber's `paths` argument represents one destination slot. Each destination slot maps positionally to a returned value in the function body. Unlike publisher paths, destination paths cannot contain globs. However, they can contain variables that Tabsdata substitutes when the subscriber runs:

| Variable | Value | Example |
| --- | --- | --- |
| `${EXEC_PLAN_ID}` | Execution plan ID. | `06fvd2k8m1q4s7v0b3e6h9j2l5` |
| `${TRX_ID}` | Transaction ID. | `06fvd2k8m3a5c7e9g1i3k5m7o9` |
| `${TRIGGERED_ON}` | Execution timestamp. | `20260604T083428.376Z` |

Use `${EXEC_PLAN_ID}`, `${TRX_ID}`, or `${TRIGGERED_ON}` in a path when every run needs a new object. A dynamic path creates a new object for each execution instead of overwriting an existing object:

Dynamic path example

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.s3 import S3Dest

@subscriber(
    destination=S3Dest(
        paths=["exports/${EXEC_PLAN_ID}/orders.parquet"],
    ),
    input_tables=["orders"],
)
def write_orders(orders):
    return orders
```

Each run writes a new object, such as `exports/06fvd2k8m1q4s7v0b3e6h9j2l5/orders.parquet`.
