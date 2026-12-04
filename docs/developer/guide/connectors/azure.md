# Azure Blob Storage

> Reference for the Tabsdata Azure Blob Storage connector.

Source: https://docs.tabsdata.com/developer/guide/connectors/azure

Use the `AzureBlobSrc` connector to read files from Azure Blob Storage into Tabsdata tables. Use the `AzureBlobDest` connector to write Tabsdata tables into Azure Blob Storage as files.

## Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into Azure Blob Storage as three distinct layers.

### Layer 1: Connector Layer

A connector is a Python object that is passed into a Tabsdata function. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of data integration, defining the logic for transporting data between Tabsdata and other systems.

### Layer 2: Function Layer

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

### Layer 3: Connection Layer

Connections handle security and credentials for functions so that functions can securely access and connect to external systems without having to hardcode secrets directly into functions.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to your Azure Blob Storage container in Tabsdata.
2.  Build a Tabsdata publisher or subscriber that uses the Azure Blob Storage connector and the connection created in the previous step to read from or write into your Azure Blob Storage container.

[Publisher Tutorial](https://docs.tabsdata.com/developer/tutorials/publishers/azure) [Subscriber Tutorial](https://docs.tabsdata.com/developer/tutorials/subscribers/azure)

## Before you start

-   Ensure the Azure blob container exists and is reachable from the Tabsdata server.

## Azure Blob Storage Publisher Connection Setup

In order for a publisher to successfully read from Azure Blob Storage, Tabsdata needs to know what container to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your Azure Blob Storage container. Tabsdata functions within that collection use the connection to access your container at runtime.

A publisher uses an `AzureBlobSrcConn` connection.

conn-azure-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.azureblob:AzureBlobSrcConn
spec:
  container: 'acme-ingest'
  credentials:
    kind: azureAccountKeyCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:AzureAccountKey
    spec:
      account_name: 'secret:mystorageaccount'
      account_key: 'secret:8Zs0RExAmPlEkEy0000=='
```

-   required
    
-   required
    
-   optional
    
-   optional
    

### Connection parameters

parameter

`container`strrequired

Azure Blob Storage container name. The container holds the files the publisher reads.

parameter

AzureAccountKeyrequired

Azure storage-account credentials used to access the container.

parameter

`credentials.spec.account_name`strrequired

Azure storage account name.

parameter

`credentials.spec.account_key`strrequired

Access key for the storage account.

parameter

`base_path`stroptionaldefault: /

Base path within the container. All paths configured in `AzureBlobSrc` are relative to it. The base path starts with `/`, cannot end with `/`, and cannot contain empty path segments.

parameter

`conn_cfg`dictoptional

Connector configuration overrides. Use `obstore.*` keys to configure the object store, such as a custom endpoint. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type az-file-in --file conn-azure-in.yaml
    ```
    
2.  Edit the file with your Azure Blob Storage credentials, then validate the connection details:
    
    ```bash
    tdk connection validate --file conn-azure-in.yaml
    ```
    
3.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name azure_in --conn-file conn-azure-in.yaml
    
    # update an existing collection
    tdk collection update --name azure_in --conn-file conn-azure-in.yaml
    ```
    

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name azure_in --conn-file conn-azure-in.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `AzureBlobSrc`, the connector of its `AzureBlobSrcConn` connection.
-   `tdk connection validate` checks YAML syntax only. Connection errors from Azure Blob Storage surface when the function runs.

## Azure Blob Storage Publisher Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata publisher function. The publisher is where you specify the Azure Blob Storage files you want to read and which Tabsdata tables you want to write them into.

publish\_orders.py

```python
from tabsdatak.api import publisher
from tabsdatak.conn.azureblob import AzureBlobSrc, SrcFileFormat

@publisher(
    source=AzureBlobSrc(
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

When `True`, the publisher reads compressed blobs. See [Compressed files](#compressed-files).

parameter

`purge`booloptional

When `True`, the publisher deletes matched blobs that the cursor skipped. Requires `initial_last_modified`. See [Purge](#purge).

parameter

`src_cfg`dictoptional

Additional source configuration. Accepts `tabsdata.src_metadata.drop`. When `True`, it excludes the `@td.file.path` metadata column, which contains the blob path the row came from. By default, rows read from Azure Blob Storage include a `@td.file.path` metadata column containing the source file's URI.

### Publisher Setup Instructions

1.  Create a new Python file and write your publisher function code.
    
2.  Register the publisher in the collection that contains your Azure Blob Storage source connection:
    
    ```bash
    tdk fn register --coll azure_in --path publish_orders.py::publish_orders
    ```
    

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

## Publisher Read Behavior

Each entry in a publisher's `paths` represents one source slot. A source slot can accept a literal path for a single blob or a `*` glob string that can wildcard-match multiple blob files. The source slots map positionally to the publisher function arguments. The publisher function return arguments then positionally map to `output_tables`.

When a literal path is provided, the source slot receives a list with a single `TableFrame` that is passed to the function body argument.

When a glob string is provided, `*` matches any number of wildcard characters. `?` matches a single wildcard character. Glob wildcards only resolve file names and cannot be used to wildcard match directory names. When glob strings are used, the matched blob files are passed as a list of `TableFrame` objects to the function body argument.

```python
AzureBlobSrc(
    paths=[
        "orders/2026/*.parquet",
        "customers/customers.parquet",
    ]
)
```

### File formats

A publisher can read `CSV`, `JSON`, `AVRO`, `PARQUET`, `LOG` and `EXCEL` files from Azure Blob Storage. A subscriber can write `CSV`, `JSON`, `AVRO` and `PARQUET` files.

Tabsdata uses `AUTO` mode by default. This mode resolves the format for each file automatically using the file's extension. For a compressed file (`customers.csv.gz`), `AUTO` mode uses the extension before the compression extension. Unsupported file formats cause the function run to fail.

To set the format explicitly, pass `format`. Format-specific options go in `format_cfg`. Regardless of the format detection type used, all files passed through a publisher must be of the same file format.

```python
AzureBlobSrc(
    paths=[
        "incoming/orders.csv",
        "incoming/customers.csv",
    ],
    format=SrcFileFormat.CSV,
    format_cfg={SrcFileFormat.CSV: {"has_header": False, "skip_lines": 2}},
)
```

#### CSV

CSV file ingestion can be configured through the `format_cfg` argument.

```python
AzureBlobSrc(
    paths=["incoming/orders.csv"],
    format=SrcFileFormat.CSV,
    format_cfg={
        SrcFileFormat.CSV: {
            "separator": ";",
            "skip_lines": 2,
            "decimal_comma": True,
        },
    },
)
```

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

#### EXCEL

`EXCEL` reads `.xlsx` workbooks only. A specific sheet number can be specified with a `#n` suffix on the path, such as `paths=["book.xlsx#2"]`. The sheet number starts at index 1. Hidden sheets are counted. If no sheet number is provided, the first sheet is used.

```python
AzureBlobSrc(
    paths=["reports/q1.xlsx#2"],
    format=SrcFileFormat.EXCEL,
    format_cfg={SrcFileFormat.EXCEL: {"has_header": False}},
)
```

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `has_header` | `bool` | `True` | Reads the first row as the header. |

### Compressed files

With `include_compressed=True`, the publisher can read compressed blobs. Providing a path for a compressed file without this argument will cause a function run failure. Supported compression extensions are `.gz`, `.zlib`, `.zst`, `.zstd`, `.bz2`, `.xz`, `.lz4` and `.br`, plus single-entry `.zip` and `.tar` archives.

```python
AzureBlobSrc(
    paths=["incoming/orders.csv.gz"],
    include_compressed=True,
)
```

### Read only new files

After a path string matches one or multiple blobs, the `initial_last_modified` argument allows setting a timestamp and only ingesting blobs that were modified after that timestamp. After a successful function run, Tabsdata advances the cutoff to the most recent modification timestamp among the ingested files.

```python
from datetime import datetime, timezone

from tabsdatak.api import publisher, TableFrameSpec, TableFramesSpec
from tabsdatak.conn.azureblob import AzureBlobSrc
from tabsdatak.tableframe.functions import concat

@publisher(
    source=AzureBlobSrc(
        paths=["incoming/*.csv"],
        initial_last_modified=datetime(2026, 1, 1, tzinfo=timezone.utc),
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

On its first run, `publish_orders` ingests every CSV blob in `incoming/` modified on or after January 1, 2026. Each subsequent run only ingests blobs that were modified after the most recent publisher run.

There are some important notes on cutoff tracking:

-   Cutoffs are tracked by slot position and path string. Reordering `paths` so that a path string moves to a different source slot resets its cutoff tracking.
-   A blob whose modification time is older than the cutoff is omitted, even if it was never ingested in a previous function run. This can happen when a blob reaches the container after a function run but has a modification time older than the newest blob that run imported.
-   Overlapping glob strings import the same blob twice. For example, passing `paths=["incoming/*", "incoming/*.csv"]` to a publisher ingests `incoming/helloworld.csv` twice.

### Purge

With `purge=True`, the publisher deletes each matched blob that the cursor skipped, if its modification time is at or after `initial_last_modified`. `purge` requires the `initial_last_modified` argument.

```python
from datetime import datetime, timezone

from tabsdatak.api import publisher, TableFrameSpec, TableFramesSpec
from tabsdatak.conn.azureblob import AzureBlobSrc
from tabsdatak.tableframe.functions import concat

@publisher(
    source=AzureBlobSrc(
        paths=["incoming/*.csv"],
        initial_last_modified=datetime(2026, 1, 1, tzinfo=timezone.utc),
        purge=True,
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

warning

`purge` deletes data. Please use this feature responsibly.

### Incremental Ingestion

`incremental` defines how Tabsdata responds to finding no data during an execution.

-   `True` (default) - Empty runs return an empty `TableFrame` using the most recent table version's schema. Returns `None` if no recent version exists.
-   `False` - Empty runs return `None`. See [None Behavior](https://docs.tabsdata.com/developer/guide/functions/#none-as-input) for more info.

`incremental=True` allows for more fault tolerance when a publisher doesn't find any data. For example, if a publisher is concatenating a list of blobs, empty `TableFrame` objects can be concatenated without erroring. In contrast, receiving `None` will cause an error, as `None` does not have a schema.

Tabsdata also behaves differently when a function returns `None` vs. an empty `TableFrame` as output. `None` will create a new table version. However, that version will be a pointer to the most recent available table version. This pointer will still trigger downstream function processing and can lead to duplicated work on already processed data. An empty `TableFrame` will also create a new version. That version will be a 0-row table with a defined schema.

Regardless of whether `incremental` is used, it is useful to add `None` handling in your functions.

```python
import tabsdata as td

@td.publisher(
    source=td.LocalFileSource(
        [
            "/users/username/opt/hr/departments.csv",
            "/users/username/opt/hr/employees.csv",
        ],
        initial_last_modified="2021-01-01",
        incremental=True,
    ),
    tables=["departments", "employees"],
)
def read_hr(departments: td.TableFrame | None, employees: td.TableFrame | None):
    if employees is not None:
        employees = employees.filter(td.col("status") == "active")
    return departments, employees
```

## Azure Blob Storage Subscriber Connection Setup

In order for a subscriber to successfully write to Azure Blob Storage, Tabsdata needs to know what container to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your Azure Blob Storage container. Tabsdata functions within that collection use the connection to access your container at runtime.

A subscriber uses an `AzureBlobDestConn` connection.

conn-azure-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.azureblob:AzureBlobDestConn
spec:
  container: 'acme-export'
  credentials:
    kind: azureAccountKeyCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:AzureAccountKey
    spec:
      account_name: 'secret:mystorageaccount'
      account_key: 'secret:8Zs0RExAmPlEkEy0000=='
```

-   required
    
-   required
    
-   optional
    
-   optional
    

### Connection parameters

parameter

`container`strrequired

Azure Blob Storage container name. The container is where the subscriber writes files.

parameter

AzureAccountKeyrequired

Azure storage-account credentials used to access the container.

parameter

`credentials.spec.account_name`strrequired

Azure storage account name.

parameter

`credentials.spec.account_key`strrequired

Access key for the storage account.

parameter

`base_path`stroptionaldefault: /

Base path within the container. All paths configured in `AzureBlobDest` are relative to it. The base path starts with `/`, cannot end with `/`, and cannot contain empty path segments.

parameter

`conn_cfg`dictoptional

Connector configuration overrides. Use `obstore.*` keys to configure the object store, such as a custom endpoint. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type az-file-out --file conn-azure-out.yaml
    ```
    
2.  Edit the file with your Azure Blob Storage credentials, then validate the connection details:
    
    ```bash
    tdk connection validate --file conn-azure-out.yaml
    ```
    
3.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name azure_out --conn-file conn-azure-out.yaml
    
    # update an existing collection
    tdk collection update --name azure_out --conn-file conn-azure-out.yaml
    ```
    

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name azure_out --conn-file conn-azure-out.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `AzureBlobDest`, the connector of its `AzureBlobDestConn` connection.
-   `tdk connection validate` checks YAML syntax only. Connection errors from Azure Blob Storage surface when the function runs.

## Azure Blob Storage Subscriber Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata subscriber function. The subscriber is where you specify the Tabsdata tables you want to write and which Azure Blob Storage files you want to write them into.

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.azureblob import AzureBlobDest, DestFileFormat

@subscriber(
    destination=AzureBlobDest(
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

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your Azure Blob Storage destination connection:
    
    ```bash
    tdk fn register --coll azure_out --path write_orders.py::write_orders
    ```
    

## Subscriber Write Behavior

Each entry in a subscriber's `paths` argument represents one destination slot. Each destination slot maps positionally to a returned value in the function body. Unlike publisher paths, destination paths cannot contain globs. However, they can contain variables that Tabsdata substitutes when the subscriber runs:

| Variable | Value | Example |
| --- | --- | --- |
| `${EXEC_PLAN_ID}` | Execution plan ID. | `06fvd2k8m1q4s7v0b3e6h9j2l5` |
| `${TRX_ID}` | Transaction ID. | `06fvd2k8m3a5c7e9g1i3k5m7o9` |
| `${TRIGGERED_ON}` | Execution timestamp. | `20260604T083428.376Z` |

Use `${EXEC_PLAN_ID}`, `${TRX_ID}`, or `${TRIGGERED_ON}` in a path when every run needs a new blob. A dynamic path creates a new object for each execution instead of overwriting an existing object:

```python
AzureBlobDest(
    paths=[
        "exports/${EXEC_PLAN_ID}/orders.parquet",
    ]
)
```

## Resources

-   [`AzureBlobSrc`](https://docs.tabsdata.com/api/category/connectors/source/azureblobsrc), [`AzureBlobSrcConn`](https://docs.tabsdata.com/api/category/connectors/source/azureblobsrcconn), [`AzureBlobDest`](https://docs.tabsdata.com/api/category/connectors/destination/azureblobdest), [`AzureBlobDestConn`](https://docs.tabsdata.com/api/category/connectors/destination/azureblobdestconn) and [`AzureAccountKey`](https://docs.tabsdata.com/api/category/connectors/credentials/azureaccountkey) in the API reference
-   [Publisher walkthrough](https://docs.tabsdata.com/developer/tutorials/publishers/azure)
-   [Subscriber walkthrough](https://docs.tabsdata.com/developer/tutorials/subscribers/azure)
-   [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options)
