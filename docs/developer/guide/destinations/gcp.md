# Google Cloud Storage Destination

> Reference for the Tabsdata Google Cloud Storage destination: paths, formats, and the connection.

Source: https://docs.tabsdata.com/developer/guide/destinations/gcp

The `GCSDest` connector can be used by a subscriber function to write data from Tabsdata tables into Google Cloud Storage as files.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.gcs import GCSDest


@subscriber(
    destination=GCSDest(
        paths=["exports/orders.parquet"],
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

## Prerequisites

-   A Google Cloud Storage bucket.
-   A service account that can create and overwrite objects in the bucket.

## Step 1: Google Cloud Storage Connection Setup

In order for a subscriber to write to Google Cloud Storage, Tabsdata needs to know what bucket to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your Google Cloud Storage bucket. Tabsdata functions within that collection use the connection to access your bucket at runtime.

A subscriber uses a `GCSDestConn` connection.

conn-gcs-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.gcs:GCSDestConn
spec:
  bucket: 'acme-export'
  credentials:
    kind: gcpJsonCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:GCPJson
    spec:
      json: 'secret:{"type":"service_account",...}'
```

-   required
    
-   required
    
-   optional
    
-   optional
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type gcs-file-out --file conn-gcs-out.yaml
    ```
    
2.  Edit the file with your Google Cloud Storage credentials. Fill in the following fields:
    
    -   `bucket`: Google Cloud Storage bucket name
    -   `json`: the service-account key document
    
    The optional fields are described in [Connection parameters](#connection-parameters).
    
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-gcs-out.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name gcs_out --conn-file conn-gcs-out.yaml
    
    # update an existing collection
    tdk collection update --name gcs_out --conn-file conn-gcs-out.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name gcs_out --conn-file conn-gcs-out.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `GCSDest`, the connector of its `GCSDestConn` connection. Transformers go in a collection of their own.
-   Tabsdata checks the connection document when the collection is created. It does not contact Google Cloud Storage then. A bad bucket, credential or permission fails when the subscriber runs.
-   Creating a source or destination collection requires permission to manage the project.

## Step 2: Google Cloud Storage Subscriber Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata subscriber function. The subscriber is where you specify the Tabsdata tables you want to write and which Google Cloud Storage files you want to write them into.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.gcs import DestFileFormat, GCSDest


@subscriber(
    destination=GCSDest(
        paths=[
            "exports/orders.parquet",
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
    

`write_orders` writes the `orders` Tabsdata table into the bucket as `exports/orders.parquet`.

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your Google Cloud Storage connection:
    
    ```bash
    tdk fn register --coll gcs_out --path write_orders.py::write_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into Google Cloud Storage as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function, like a subscriber or a publisher, to read or write data in external systems. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems during execution.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to your Google Cloud Storage bucket in Tabsdata.
2.  Build a Tabsdata subscriber that uses the Google Cloud Storage connector and the connection created in the previous step to write into your bucket.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Google Cloud Storage Connection

conn-gcs-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.gcs:GCSDestConn
spec:
  bucket: 'acme-export'
  credentials:
    kind: gcpJsonCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:GCPJson
    spec:
      json: 'secret:{"type": "service_account", ...}'
  project: 'acme-analytics'
  base_path: '/tabsdata'
```

### Connection parameters

parameter

`bucket`strrequired

Name of the Google Cloud Storage bucket the files are written to.

parameter

GCPJsonrequired

Service-account credential Tabsdata writes the files with.

parameter

`credentials.spec.json`strrequired

The service-account key document, as JSON.

parameter

`project`stroptional

GCP project id of the bucket.

parameter

`base_path`stroptionaldefault: /

Folder in the bucket that every path in `paths` is relative to. See [Paths](#paths).

parameter

`conn_cfg`dictoptional

`obstore.*` keys for the object store client. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).

### Subscriber function

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.gcs import DestFileFormat, GCSDest


@subscriber(
    destination=GCSDest(
        paths=["exports/orders.parquet"],
        format=DestFileFormat.PARQUET,
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

### Subscriber parameters

parameter

`paths`list\[str\]required

Files to write, relative to the connection's `base_path`. Each element maps by position to a value the subscriber function returns. See [Paths](#paths).

parameter

`format`DestFileFormatoptionaldefault: AUTO

Output file format. See [Formats](#formats).

parameter

`format_cfg`dictoptional

Writer options for CSV, keyed by `DestFileFormat.CSV`. See [CSV options](#csv-options).

### Subscriber Write Behavior

Each entry in a subscriber's `paths` argument represents one destination slot. Each destination slot maps positionally to a returned value in the function body.

Multiple paths example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.gcs import GCSDest


@subscriber(
    destination=GCSDest(
        paths=[
            "exports/orders.parquet",
            "exports/order_lines.parquet",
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

A Google Cloud Storage subscriber can pass a `TableFrame` or `None` as output. Passing `None` writes no file. Passing an empty `TableFrame` writes a file without rows.

Tabsdata writes the paths one after another. If a write fails, the files written before it stay in the bucket.

#### Paths

Each path is relative to the connection's `base_path`. A destination path cannot begin or end with `/`. It cannot contain empty segments (`//`), or `.` and `..` segments. `base_path` starts with `/` and defaults to `/`.

Unlike publisher paths, destination paths cannot contain globs. However, they can contain variables that Tabsdata substitutes when the subscriber runs:

| Variable | Value | Example |
| --- | --- | --- |
| `${EXEC_PLAN_ID}` | Execution plan ID. | `06fvd2k8m1q4s7v0b3e6h9j2l5` |
| `${TRX_ID}` | Transaction ID. | `06fvd2k8m3a5c7e9g1i3k5m7o9` |
| `${TRIGGERED_ON}` | Execution timestamp. | `20260604T083428.376Z` |

Use `${EXEC_PLAN_ID}`, `${TRX_ID}`, or `${TRIGGERED_ON}` in a path when every run needs a new object. A dynamic path creates a new object for each execution instead of overwriting an existing object:

Dynamic path example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.gcs import GCSDest


@subscriber(
    destination=GCSDest(
        paths=["exports/${EXEC_PLAN_ID}/orders.parquet"],
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

Each run writes a new object, such as `exports/06fvd2k8m1q4s7v0b3e6h9j2l5/orders.parquet`.

#### Formats

With `format=DestFileFormat.AUTO`, the default, Tabsdata picks the format from each path's extension. `.csv` is CSV. `.json`, `.jsonl` and `.ndjson` are JSON. `.avro` is Avro. `.parquet` and `.pq` are Parquet. A path with another extension fails the run. So do paths whose extensions give different formats. Set `format` to write such paths.

JSON is written as newline-delimited JSON, one object per line.

A timestamp with a time zone is written to CSV and JSON in UTC, such as `2026-07-14T09:30:15.000000+0000` in CSV. Parquet keeps the column's own zone. Avro stores the instant, which reads back in UTC. A timestamp without a time zone is written as it is.

#### CSV options

`format_cfg` takes writer options for CSV only, under `DestFileFormat.CSV`. An option for another format is refused.

| Key | Sets |
| --- | --- |
| `separator` | Field separator. Defaults to `,`. |
| `quote_char` | Quote character. Defaults to `"`. |
| `eol_char` | Line terminator. Defaults to `\n`. |
| `include_header` | Whether the first line holds the column names. Defaults to `True`. |
| `quote_style` | When fields are quoted: `"necessary"` (default), `"always"`, `"non_numeric"` or `"never"`. |
| `null_value` | Text written for a null. Defaults to an empty string. |
| `datetime_format`, `date_format`, `time_format` | Layout of timestamps, dates and times, as a `chrono` format string such as `"%Y-%m-%d %H:%M:%S"`. |
| `float_precision` | Number of decimal places written for floats. |
| `float_scientific` | `True` writes floats in scientific notation. `False` never does. |
| `maintain_order` | Whether rows are written in the table's order. Defaults to `True`. |

CSV options example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.gcs import DestFileFormat, GCSDest


@subscriber(
    destination=GCSDest(
        paths=["exports/orders.csv"],
        format=DestFileFormat.CSV,
        format_cfg={
            DestFileFormat.CSV: {
                "separator": ";",
                "include_header": False,
            },
        },
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

### Operational notes

-   Every function in the collection uses the same connection. Use another collection when functions need another bucket or another set of credentials.

### Errors

| Code | When |
| --- | --- |
| `GCS_1` | The connection document is not valid (collection create or update). The message names the field. |
| `GCS_4` | A subscriber setting is not valid (function registration). The message names it. |
| `FILE_COMMON-6` to `FILE_COMMON-27` | A path in `paths` breaks a path rule, such as a leading `/` (`FILE_COMMON-25`) or a glob (`FILE_COMMON-9`) (function registration). |
| `GCS_5` | `format_cfg` has an option the format does not take (function registration). |
| `FILE_FORMAT_4` | `format=DestFileFormat.AUTO` cannot pick a format: a path has no known extension, or the paths give different formats (subscriber run). Set `format`. |
| `GCS_10` | Tabsdata could not resolve the credentials (subscriber run). Check `credentials`. |
| `GCS_8` | Tabsdata could not write a file (subscriber run). The message gives the file. Check the service account's permissions and the network policy. |
