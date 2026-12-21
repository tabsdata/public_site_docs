# Google Cloud Storage Source

> Reference for the Tabsdata Google Cloud Storage connector.

Source: https://docs.tabsdata.com/developer/guide/sources/gcp

Use the `GCSSrc` connector to read files from Google Cloud Storage into Tabsdata tables.

publish\_orders.py

```python
from tabsdatak.api import publisher
from tabsdatak.conn.gcs import GCSSrc, SrcFileFormat

@publisher(
    source=GCSSrc(
        paths=["incoming/orders.csv"],
        format=SrcFileFormat.CSV,
    ),
    output_tables=["orders"],
)
def publish_orders(orders):
    return orders
```

## Prerequisites

-   A Google Cloud Storage bucket.
-   A service account that can list the bucket and read every object matched by `paths`.

## Step 1: Google Cloud Storage Connection Setup

In order for a publisher to successfully read from Google Cloud Storage, Tabsdata needs to know what bucket to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your Google Cloud Storage bucket. Tabsdata functions within that collection use the connection to access your bucket at runtime.

A publisher uses a `GCSSrcConn` connection.

conn-gcs-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.gcs:GCSSrcConn
spec:
  bucket: 'acme-ingest'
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
    tdk connection template --type gcs-file-in --file conn-gcs-in.yaml
    ```
    
2.  Edit the file with your Google Cloud Storage credentials. Fill in the following fields:
    
    -   `bucket`: Google Cloud Storage bucket name
    -   `credentials`: `json`, the service-account key document
    -   `project`: GCP project id associated with the bucket. Optional.
    -   `base_path`: base path within the bucket. Optional, defaults to `/`.
    -   `conn_cfg`: `obstore.*` keys that configure the object store. Optional. See [`conn_cfg`](#conn_cfg) and [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-gcs-in.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name gcs_in --conn-file conn-gcs-in.yaml
    
    # update an existing collection
    tdk collection update --name gcs_in --conn-file conn-gcs-in.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name gcs_in --conn-file conn-gcs-in.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `GCSSrc`, the connector of its `GCSSrcConn` connection. Transformers go in a collection of their own.
-   `tdk connection validate` checks YAML syntax only. Connection errors from Google Cloud Storage surface when the function runs.
-   Creating a source or destination collection requires permission to manage the project.

## Step 2: Google Cloud Storage Publisher Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata publisher function. The publisher is where you specify the Google Cloud Storage files you want to read and which Tabsdata tables you want to write them into.

publish\_orders.py

```python
from tabsdatak.api import publisher
from tabsdatak.conn.gcs import GCSSrc, SrcFileFormat

@publisher(
    source=GCSSrc(
        paths=[
            "incoming/orders.csv",
        ],
    ),
    output_tables=["orders"],
)
def publish_orders(orders):
    return orders
```

-   required
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    

`publish_orders` ingests `incoming/orders.csv` and writes it into the `orders` Tabsdata table.

### Publisher Setup Instructions

1.  Create a new Python file and write your publisher function code.
    
2.  Register the publisher in the collection that contains your Google Cloud Storage source connection:
    
    ```bash
    tdk fn register --coll gcs_in --path publish_orders.py::publish_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into Google Cloud Storage as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems without having to hardcode secrets directly into functions.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to your Google Cloud Storage bucket in Tabsdata.
2.  Build a Tabsdata publisher that uses the Google Cloud Storage connector and the connection created in the previous step to read from your Google Cloud Storage bucket.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Google Cloud Storage Connection

conn-gcs-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.gcs:GCSSrcConn
spec:
  bucket: 'acme-ingest'
  credentials:
    kind: gcpJsonCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:GCPJson
    spec:
      json: 'secret:{"type": "service_account", ...}'
  project: 'acme-analytics'
  base_path: '/hr'
```

### Connection parameters

parameter

`bucket`strrequired

Name of the Google Cloud Storage bucket that holds the files to read.

parameter

GCPJsonrequired

Service-account JSON credential used to access the bucket.

parameter

`credentials.spec.json`strrequired

The full service-account key document, as JSON.

parameter

`project`stroptional

GCP project id associated with the bucket.

parameter

`base_path`stroptionaldefault: /

Base path within the bucket. Every path in `GCSSrc` is relative to it. Must start with `/`, cannot end with `/`, cannot contain empty path segments.

parameter

`conn_cfg`dictoptional

Connector configuration overrides. Use `obstore.*` keys to configure the object store, such as a service-account key file on the Tabsdata server. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).

### Publisher function

publish\_orders.py

```python
from datetime import datetime, timezone

from tabsdatak.api import publisher
from tabsdatak.conn.gcs import GCSSrc, SrcFileFormat
from tabsdatak.tableframe.functions import concat

@publisher(
    source=GCSSrc(
        paths=["incoming/orders/*.csv"],
        format=SrcFileFormat.CSV,
        initial_last_modified=datetime(2026, 1, 1, tzinfo=timezone.utc),
    ),
    output_tables=["orders"],
)
def publish_orders(orders):
    return concat(orders)
```

### Publisher parameters

parameter

`paths`list\[str\]required

Files to read. Each path is relative to the connection's `base_path`. A source path cannot begin or end with `/`, cannot contain empty path segments, and cannot be `.` or `..` or contain a `${...}` token. It can contain a `*` glob in the final path segment. See [Publisher Read Behavior](#publisher-read-behavior).

parameter

`format`SrcFileFormatoptional

File format of the files to read. See [File formats](#file-formats).

Options

-   `AUTO`defaultDetermines the format from each file's extension.
-   `CSV`CSV files.
-   `JSON`JSON files.
-   `AVRO`Avro files.
-   `PARQUET`Parquet files.
-   `LOG`Log files.
-   `EXCEL``.xlsx` workbooks only.

parameter

`format_cfg`dictoptional

Format-specific reader options, keyed by `SrcFileFormat`. See [File formats](#file-formats).

parameter

`initial_last_modified`datetimeoptional

The initial cutoff for incremental ingestion. The value must be timezone-aware, for example `datetime(2026, 1, 1, tzinfo=timezone.utc)`. See [Read only new files](#read-only-new-files).

parameter

`incremental`booloptional

How Tabsdata responds to finding no data during an execution. See [Incremental Ingestion](#incremental-ingestion).

Options

-   `True`defaultEmpty runs return an empty `TableFrame` using the most recent table version's schema. Returns `None` if no recent version exists.
-   `False`Empty runs return `None`. See [None Behavior](https://docs.tabsdata.com/developer/guide/functions/#none-as-input) for more info.

parameter

`include_compressed`booloptional

When `True`, the publisher reads compressed objects. See [Compressed files](#compressed-files).

parameter

`purge`booloptional

When `True`, the publisher deletes matched objects that the cursor skipped. Requires `initial_last_modified`. See [Purge](#purge).

parameter

`src_cfg`dictoptional

Additional source configuration. Accepts `tabsdata.src_metadata.drop`. When `True`, it excludes the `@td.file.path` metadata column, which contains the object path the row came from. By default, rows read from Google Cloud Storage include a `@td.file.path` metadata column containing the source file's URI.

### Publisher Read Behavior

Each entry in a publisher's `paths` represents one source slot. A source slot can accept a literal path for a single object or a `*` glob string that can wildcard-match multiple objects. The source slots map positionally to the publisher function arguments. The publisher function return arguments then positionally map to `output_tables`.

When a literal path is provided, the source slot receives a list with a single `TableFrame` that is passed to the function body argument.

When a glob string is provided, `*` matches any number of wildcard characters. `?` matches a single wildcard character. Glob wildcards only resolve file names and cannot be used to wildcard match directory names. When glob strings are used, the matched objects are passed as a list of `TableFrame` objects to the function body argument.

Source slots example

publish\_orders.py

```python
from tabsdatak.api import publisher
from tabsdatak.conn.gcs import GCSSrc
from tabsdatak.tableframe.functions import concat

@publisher(
    source=GCSSrc(
        paths=[
            "orders/2026/*.parquet",
            "customers/customers.parquet",
        ],
    ),
    output_tables=["orders", "customers"],
)
def publish_orders(orders, customers):
    return concat(orders), concat(customers)
```

A Tabsdata publisher with two source slots. The first is a glob string that passes a list of all matching files to the `orders` function parameter. The second slot passes `customers.parquet` to the `customers` function parameter. Both parameters are concatenated into single `TableFrame` objects and written into the `orders` and `customers` Tabsdata tables, respectively.

#### File formats

A publisher can read `CSV`, `JSON`, `AVRO`, `PARQUET`, `LOG` and `EXCEL` files from Google Cloud Storage. A subscriber can write `CSV`, `JSON`, `AVRO` and `PARQUET` files.

Tabsdata uses `AUTO` mode by default. This mode resolves the format for each file automatically using the file's extension. For a compressed file (`customers.csv.gz`), `AUTO` mode uses the extension before the compression extension. Unsupported file formats cause the function run to fail.

To set the format explicitly, pass `format`. Format-specific options go in `format_cfg`. Regardless of the format detection type used, all files passed through a publisher must be of the same file format.

File formats example

publish\_orders.py

```python
from tabsdatak.api import publisher
from tabsdatak.conn.gcs import GCSSrc, SrcFileFormat
from tabsdatak.tableframe.functions import concat

@publisher(
    source=GCSSrc(
        paths=[
            "incoming/orders.csv",
            "incoming/customers.csv",
        ],
        format=SrcFileFormat.CSV,
        format_cfg={SrcFileFormat.CSV: {"has_header": False, "skip_lines": 2}},
    ),
    output_tables=["orders", "customers"],
)
def publish_orders(orders, customers):
    return concat(orders), concat(customers)
```

`orders.csv` and `customers.csv` are ingested with their first two lines skipped. The following row is treated as data instead of as a header.

##### CSV

CSV file ingestion can be configured through the `format_cfg` argument.

CSV example

publish\_orders.py

```python
from tabsdatak.api import publisher
from tabsdatak.conn.gcs import GCSSrc, SrcFileFormat
from tabsdatak.tableframe.functions import concat

@publisher(
    source=GCSSrc(
        paths=["incoming/orders.csv"],
        format=SrcFileFormat.CSV,
        format_cfg={
            SrcFileFormat.CSV: {
                "separator": ";",
                "skip_lines": 2,
                "decimal_comma": True,
            },
        },
    ),
    output_tables=["orders"],
)
def publish_orders(orders):
    return concat(orders)
```

Reads `orders.csv` with `;` as the field separator and `,` as the decimal separator, after skipping the first two lines.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `has_header` | `bool` | `True` | Reads the first row as the header. When `False`, the first row is read as data. The columns are then named `column_0`, `column_1`, and so on. |
| `separator` | `str` | `","` | Field separator. |
| `quote_char` | `str` | `'"'` | Quote character. |
| `eol_char` | `str` | `"\n"` | End-of-line character. |
| `comment_prefix` | `str` |  | Lines that start with this prefix are skipped. |
| `skip_lines` | `int` | `0` | Lines skipped at the start of each file before the header is read. Quoting is not respected. |
| `skip_rows` | `int` | `0` | Rows skipped before the header. Unlike `skip_lines`, a quoted field that spans several lines counts as one row. |
| `skip_rows_after_header` | `int` | `0` | Rows skipped after the header. |
| `encoding` | `str` | `"utf8"` | `"utf8"` and `"utf8-lossy"` are read directly. Other encodings, such as `"latin-1"`, are decoded first. Their separator, quote, end-of-line and comment characters must be the same bytes as in UTF-8. |
| `decimal_comma` | `bool` | `False` | Reads `,` as the decimal separator, as in `1,5`. |
| `try_parse_dates` | `bool` | `False` | Infers date and datetime columns from their text. |
| `truncate_ragged_lines` | `bool` | `False` | When `True`, fields past the header's width are dropped. By default, they are kept in extra columns named `column_<n>`. |
| `missing_is_null` | `bool` |  | Accepted but has no effect. |

##### EXCEL

`EXCEL` reads `.xlsx` workbooks only. A specific sheet number can be specified with a `#n` suffix on the path, such as `paths=["book.xlsx#2"]`. The sheet number starts at index 1. Hidden sheets are counted. If no sheet number is provided, the first sheet is used.

EXCEL example

publish\_q1\_report.py

```python
from tabsdatak.api import publisher
from tabsdatak.conn.gcs import GCSSrc, SrcFileFormat
from tabsdatak.tableframe.functions import concat

@publisher(
    source=GCSSrc(
        paths=["reports/q1.xlsx#2"],
        format=SrcFileFormat.EXCEL,
        format_cfg={SrcFileFormat.EXCEL: {"has_header": False}},
    ),
    output_tables=["q1_report"],
)
def publish_q1_report(q1_report):
    return concat(q1_report)
```

Reads the second sheet of `q1.xlsx`. Its first row is read as data.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `has_header` | `bool` | `True` | Reads the first row as the header. |

#### Compressed files

With `include_compressed=True`, the publisher can read compressed objects. Providing a path for a compressed file without this argument will cause a function run failure. Supported compression extensions are `.gz`, `.zlib`, `.zst`, `.zstd`, `.bz2`, `.xz`, `.lz4` and `.br`, plus single-entry `.zip` and `.tar` archives.

Compressed files example

publish\_orders.py

```python
from tabsdatak.api import publisher
from tabsdatak.conn.gcs import GCSSrc
from tabsdatak.tableframe.functions import concat

@publisher(
    source=GCSSrc(
        paths=["incoming/orders.csv.gz"],
        include_compressed=True,
    ),
    output_tables=["orders"],
)
def publish_orders(orders):
    return concat(orders)
```

Reads `orders.csv.gz` as a gzip-compressed CSV file.

#### Read only new files

After a path string matches one or multiple objects, the `initial_last_modified` argument allows setting a timestamp and only ingesting objects that were modified after that timestamp. After a successful function run, Tabsdata advances the cutoff to the most recent modification timestamp among the ingested files.

Read only new files example

publish\_orders.py

```python
from datetime import datetime, timezone

from tabsdatak.api import publisher
from tabsdatak.conn.gcs import GCSSrc
from tabsdatak.tableframe.functions import concat

@publisher(
    source=GCSSrc(
        paths=["incoming/*.csv"],
        initial_last_modified=datetime(2026, 1, 1, tzinfo=timezone.utc),
    ),
    output_tables=["orders"],
)
def publish_orders(orders):
    return concat(orders)
```

On its first run, `publish_orders` ingests every CSV object in `incoming/` modified on or after January 1, 2026. Each subsequent run only ingests objects that were modified after the most recent publisher run.

There are some important notes on cutoff tracking:

-   Cutoffs are tracked by slot position and path string. Reordering `paths` so that a path string moves to a different source slot resets its cutoff tracking.
-   An object whose modification time is older than the cutoff is omitted, even if it was never ingested in a previous function run. This can happen when an object reaches the bucket after a function run but has a modification time older than the newest object that run imported.
-   Overlapping glob strings import the same object twice. For example, passing `paths=["incoming/*", "incoming/*.csv"]` to a publisher ingests `incoming/helloworld.csv` twice.

#### Purge

With `purge=True`, the publisher deletes each matched object that the cursor skipped, if its modification time is at or after `initial_last_modified`. `purge` requires the `initial_last_modified` argument.

Purge example

publish\_orders.py

```python
from datetime import datetime, timezone

from tabsdatak.api import publisher
from tabsdatak.conn.gcs import GCSSrc
from tabsdatak.tableframe.functions import concat

@publisher(
    source=GCSSrc(
        paths=["incoming/*.csv"],
        initial_last_modified=datetime(2026, 1, 1, tzinfo=timezone.utc),
        purge=True,
    ),
    output_tables=["orders"],
)
def publish_orders(orders):
    return concat(orders)
```

On its first run, `publish_orders` ingests every CSV object in `incoming/` modified on or after January 1, 2026. Each subsequent run only ingests objects that haven't been ingested yet and deletes all previously ingested files.

warning

`purge` deletes data. Please use this feature responsibly.

#### Incremental Ingestion

`incremental` defines how Tabsdata responds to finding no data during an execution.

-   `True` (default) - Each path's files arrive as a list. A run that finds no file for a path passes a list holding one empty `TableFrame` with the schema of the last run that had data for that path. If no run has had data for it yet, the list is empty.
-   `False` - A run that finds no file for a path passes an empty list. See [None Behavior](https://docs.tabsdata.com/developer/guide/functions/#none-as-input) for more info.

`incremental=True` allows for more fault tolerance when a publisher doesn't find any data. For example, if a publisher is concatenating a list of objects, empty `TableFrame` objects can be concatenated without erroring. `concat` of an empty list is `None`, which has no schema.

Tabsdata also behaves differently when a function returns `None` vs. an empty `TableFrame` as output. `None` will create a new table version. However, that version will be a pointer to the most recent available table version. This pointer will still trigger downstream function processing and can lead to duplicated work on already processed data. An empty `TableFrame` will also create a new version. That version will be a 0-row table with a defined schema.

Regardless of whether `incremental` is used, it is useful to add `None` handling in your functions.

Incremental Ingestion example

read\_hr.py

```python
from datetime import datetime, timezone

from tabsdatak.api import publisher
from tabsdatak.conn.gcs import GCSSrc
from tabsdatak.tableframe.functions import col, concat

@publisher(
    source=GCSSrc(
        paths=[
            "hr/departments.csv",
            "hr/employees.csv",
        ],
        initial_last_modified=datetime(2026, 1, 1, tzinfo=timezone.utc),
        incremental=True,
    ),
    output_tables=["departments", "employees"],
)
def read_hr(departments, employees):
    departments = concat(departments)
    employees = concat(employees)
    if employees is not None:
        employees = employees.filter(col("status") == "active")
    return departments, employees
```

Adding `None` handling ensures `TableFrame` expressions are not applied to `None`.

### Operational notes

-   Without `trigger_by`, a publisher runs only when triggered manually. Set `trigger_by` to change when the function runs.
-   Globs are allowed only in the final path segment of a path.
-   Every function in the collection uses the same connection. Use another collection when functions need another bucket or another set of credentials.
