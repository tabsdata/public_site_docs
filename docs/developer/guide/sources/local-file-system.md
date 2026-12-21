# Local File System Source

> Reference for the Tabsdata Local File System connector.

Source: https://docs.tabsdata.com/developer/guide/sources/local-file-system

Use the `LocalFileSrc` connector to read files from the local file system into Tabsdata tables.

publish\_orders.py

```python
from tabsdatak.api import publisher
from tabsdatak.conn.localfile import LocalFileSrc, SrcFileFormat

@publisher(
    source=LocalFileSrc(
        paths=["incoming/orders.csv"],
        format=SrcFileFormat.CSV,
    ),
    output_tables=["orders"],
)
def publish_orders(orders):
    return orders
```

## Prerequisites

-   A directory on the Tabsdata server that the function worker can read.

## Step 1: Local File System Connection Setup

In order for a publisher to successfully read local files, Tabsdata needs to know what directory to read from. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and sets the directory your files live in. Tabsdata functions within that collection use the connection to read from that directory at runtime. The connection has no credentials. The connector reads the Tabsdata server's own disk.

A publisher uses a `LocalFileSrcConn` connection.

conn-local-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.localfile:LocalFileSrcConn
spec:
```

-   optional
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type local-file-in --file conn-local-in.yaml
    ```
    
2.  Edit the file with your directory. Fill in the following fields:
    
    -   `base_path`: absolute path of the directory the publisher reads from. Optional, defaults to `/`.
    -   `conn_cfg`: connector configuration overrides. Optional. See [`conn_cfg`](#conn_cfg).
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-local-in.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name local_in --conn-file conn-local-in.yaml
    
    # update an existing collection
    tdk collection update --name local_in --conn-file conn-local-in.yaml
    ```
    

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   To update a connection, for example to point it at another directory, run `tdk collection update --name local_in --conn-file conn-local-in.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `LocalFileSrc`, the connector of its `LocalFileSrcConn` connection. Transformers go in a collection of their own.
-   `tdk connection validate` checks YAML syntax only. A missing directory or a permission error surfaces when the function runs.
-   Creating a source or destination collection requires permission to manage the project.

## Step 2: the local file system Publisher Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata publisher function. The publisher is where you specify the files you want to read and which Tabsdata tables you want to write them into.

publish\_orders.py

```python
from tabsdatak.api import publisher
from tabsdatak.conn.localfile import LocalFileSrc, SrcFileFormat

@publisher(
    source=LocalFileSrc(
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
    
2.  Register the publisher in the collection that contains your Local File System source connection:
    
    ```bash
    tdk fn register --coll local_in --path publish_orders.py::publish_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration with the local file system as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems without having to hardcode secrets directly into functions.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to the directory that holds your files.
2.  Build a Tabsdata publisher that uses the Local File System connector and the connection created in the previous step to read your files.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Local File System Connection

conn-local-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.localfile:LocalFileSrcConn
spec:
  base_path: '/data/hr'
```

### Connection parameters

parameter

`base_path`stroptionaldefault: /

Absolute path of the directory the publisher reads from. Every path in `LocalFileSrc` is relative to it. It can be a POSIX path (`/data/hr`) or a Windows drive path (`C:/data/hr`). It cannot end with a separator, other than a bare root, and cannot contain empty path segments. Accepts a plain string or a `secret:` value.

parameter

`conn_cfg`dictoptional

Connector configuration overrides.

### Publisher function

publish\_orders.py

```python
from datetime import datetime, timezone

from tabsdatak.api import publisher
from tabsdatak.conn.localfile import LocalFileSrc, SrcFileFormat
from tabsdatak.tableframe.functions import concat

@publisher(
    source=LocalFileSrc(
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

When `True`, the publisher reads compressed files. See [Compressed files](#compressed-files).

parameter

`purge`booloptional

When `True`, the publisher deletes matched files that the cursor skipped. Requires `initial_last_modified`. See [Purge](#purge).

parameter

`src_cfg`dictoptional

Additional source configuration. Accepts `tabsdata.src_metadata.drop`. When `True`, it excludes the `@td.file.path` metadata column, which contains the file path the row came from. By default, rows read from the local file system include a `@td.file.path` metadata column containing the source file's path.

### Publisher Read Behavior

Each entry in a publisher's `paths` represents one source slot. A source slot can accept a literal path for a single file or a `*` glob string that can wildcard-match multiple files. The source slots map positionally to the publisher function arguments. The publisher function return arguments then positionally map to `output_tables`.

When a literal path is provided, the source slot receives a list with a single `TableFrame` that is passed to the function body argument.

When a glob string is provided, `*` matches any number of wildcard characters. `?` matches a single wildcard character. Glob wildcards only resolve file names and cannot be used to wildcard match directory names. When glob strings are used, the matched files are passed as a list of `TableFrame` objects to the function body argument.

Source slots example

publish\_orders.py

```python
from tabsdatak.api import publisher
from tabsdatak.conn.localfile import LocalFileSrc
from tabsdatak.tableframe.functions import concat

@publisher(
    source=LocalFileSrc(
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

A publisher can read `CSV`, `JSON`, `AVRO`, `PARQUET`, `LOG` and `EXCEL` files from the local file system. A subscriber can write `CSV`, `JSON`, `AVRO` and `PARQUET` files.

Tabsdata uses `AUTO` mode by default. This mode resolves the format for each file automatically using the file's extension. For a compressed file (`customers.csv.gz`), `AUTO` mode uses the extension before the compression extension. Unsupported file formats cause the function run to fail.

To set the format explicitly, pass `format`. Format-specific options go in `format_cfg`. Regardless of the format detection type used, all files passed through a publisher must be of the same file format.

File formats example

publish\_orders.py

```python
from tabsdatak.api import publisher
from tabsdatak.conn.localfile import LocalFileSrc, SrcFileFormat
from tabsdatak.tableframe.functions import concat

@publisher(
    source=LocalFileSrc(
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
from tabsdatak.conn.localfile import LocalFileSrc, SrcFileFormat
from tabsdatak.tableframe.functions import concat

@publisher(
    source=LocalFileSrc(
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
from tabsdatak.conn.localfile import LocalFileSrc, SrcFileFormat
from tabsdatak.tableframe.functions import concat

@publisher(
    source=LocalFileSrc(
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

With `include_compressed=True`, the publisher can read compressed files. Providing a path for a compressed file without this argument will cause a function run failure. Supported compression extensions are `.gz`, `.zlib`, `.zst`, `.zstd`, `.bz2`, `.xz`, `.lz4` and `.br`, plus single-entry `.zip` and `.tar` archives.

Compressed files example

publish\_orders.py

```python
from tabsdatak.api import publisher
from tabsdatak.conn.localfile import LocalFileSrc
from tabsdatak.tableframe.functions import concat

@publisher(
    source=LocalFileSrc(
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

After a path string matches one or multiple files, the `initial_last_modified` argument allows setting a timestamp and only ingesting files that were modified after that timestamp. After a successful function run, Tabsdata advances the cutoff to the most recent modification timestamp among the ingested files.

Read only new files example

publish\_orders.py

```python
from datetime import datetime, timezone

from tabsdatak.api import publisher
from tabsdatak.conn.localfile import LocalFileSrc
from tabsdatak.tableframe.functions import concat

@publisher(
    source=LocalFileSrc(
        paths=["incoming/*.csv"],
        initial_last_modified=datetime(2026, 1, 1, tzinfo=timezone.utc),
    ),
    output_tables=["orders"],
)
def publish_orders(orders):
    return concat(orders)
```

On its first run, `publish_orders` ingests every CSV file in `incoming/` modified on or after January 1, 2026. Each subsequent run only ingests files that were modified after the most recent publisher run.

There are some important notes on cutoff tracking:

-   Cutoffs are tracked by slot position and path string. Reordering `paths` so that a path string moves to a different source slot resets its cutoff tracking.
-   A file whose modification time is older than the cutoff is omitted, even if it was never ingested in a previous function run. This can happen when a file lands in the directory after a function run but has a modification time older than the newest file that run imported.
-   Overlapping glob strings import the same file twice. For example, passing `paths=["incoming/*", "incoming/*.csv"]` to a publisher ingests `incoming/helloworld.csv` twice.

#### Purge

With `purge=True`, the publisher deletes each matched file that the cursor skipped, if its modification time is at or after `initial_last_modified`. `purge` requires the `initial_last_modified` argument.

Purge example

publish\_orders.py

```python
from datetime import datetime, timezone

from tabsdatak.api import publisher
from tabsdatak.conn.localfile import LocalFileSrc
from tabsdatak.tableframe.functions import concat

@publisher(
    source=LocalFileSrc(
        paths=["incoming/*.csv"],
        initial_last_modified=datetime(2026, 1, 1, tzinfo=timezone.utc),
        purge=True,
    ),
    output_tables=["orders"],
)
def publish_orders(orders):
    return concat(orders)
```

On its first run, `publish_orders` ingests every CSV file in `incoming/` modified on or after January 1, 2026. Each subsequent run only ingests files that haven't been ingested yet and deletes all previously ingested files.

warning

`purge` deletes data. Please use this feature responsibly.

#### Incremental Ingestion

`incremental` defines how Tabsdata responds to finding no data during an execution.

-   `True` (default) - Each path's files arrive as a list. A run that finds no file for a path passes a list holding one empty `TableFrame` with the schema of the last run that had data for that path. If no run has had data for it yet, the list is empty.
-   `False` - A run that finds no file for a path passes an empty list. See [None Behavior](https://docs.tabsdata.com/developer/guide/functions/#none-as-input) for more info.

`incremental=True` allows for more fault tolerance when a publisher doesn't find any data. For example, if a publisher is concatenating a list of files, empty `TableFrame` objects can be concatenated without erroring. `concat` of an empty list is `None`, which has no schema.

Tabsdata also behaves differently when a function returns `None` vs. an empty `TableFrame` as output. `None` will create a new table version. However, that version will be a pointer to the most recent available table version. This pointer will still trigger downstream function processing and can lead to duplicated work on already processed data. An empty `TableFrame` will also create a new version. That version will be a 0-row table with a defined schema.

Regardless of whether `incremental` is used, it is useful to add `None` handling in your functions.

Incremental Ingestion example

read\_hr.py

```python
from datetime import datetime, timezone

from tabsdatak.api import publisher
from tabsdatak.conn.localfile import LocalFileSrc
from tabsdatak.tableframe.functions import col, concat

@publisher(
    source=LocalFileSrc(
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
-   Every function in the collection uses the same connection. Use another collection when functions need another directory.
