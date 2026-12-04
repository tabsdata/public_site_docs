# Amazon S3

> Reference for the Tabsdata Amazon S3 connector.

Source: https://docs.tabsdata.com/developer/guide/connectors/amazon-s3

Use the `S3Src` connector to read files from Amazon S3 into Tabsdata tables. Use the `S3Dest` connector to write Tabsdata tables into Amazon S3 as files.

## Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into Amazon S3 as three distinct layers.

### Layer 1: Connector Layer

A connector is a Python object that is passed into a Tabsdata function. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of data integration, defining the logic for transporting data between Tabsdata and other systems.

### Layer 2: Function Layer

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

### Layer 3: Connection Layer

Connections handle security and credentials for functions so that functions can securely access and connect to external systems without having to hardcode secrets directly into functions.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to your Amazon S3 bucket in Tabsdata.
2.  Build a Tabsdata publisher or subscriber that uses the Amazon S3 connector and the connection created in the previous step to read from or write into your Amazon S3 bucket.

[Publisher Tutorial](https://docs.tabsdata.com/developer/tutorials/publishers/amazon-s3) [Subscriber Tutorial](https://docs.tabsdata.com/developer/tutorials/subscribers/amazon-s3)

## Before you start

-   Ensure the S3 bucket exists and is reachable from the Tabsdata server.

## Amazon S3 Publisher Connection Setup

In order for a publisher to successfully read from Amazon S3, Tabsdata needs to know what bucket to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your Amazon S3 bucket. Tabsdata functions within that collection use the connection to access your bucket at runtime.

A publisher uses an `S3SrcConn` connection.

conn-s3-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.s3:S3SrcConn
spec:
  bucket: 'acme-ingest'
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
    

### Connection parameters

parameter

`bucket`strrequired

Amazon S3 bucket name

parameter

`region`strrequired

The AWS region where the S3 bucket is located.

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

Base path within the bucket. Must start with `/`, cannot end with `/`, cannot contain empty path segments.

parameter

`conn_cfg`dictoptional

Connector configuration overrides. Use `obstore.*` keys to configure the object store, such as a custom endpoint. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type s3-file-in --file conn-s3-in.yaml
    ```
    
2.  Edit the file with your Amazon S3 credentials, then validate the connection details:
    
    ```bash
    tdk connection validate --file conn-s3-in.yaml
    ```
    
3.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name s3_in --conn-file conn-s3-in.yaml
    
    # update an existing collection
    tdk collection update --name s3_in --conn-file conn-s3-in.yaml
    ```
    

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name s3_in --conn-file conn-s3-in.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `S3Src`, the connector of its `S3SrcConn` connection.
-   `tdk connection validate` checks YAML syntax only. Connection errors from Amazon S3 surface when the function runs.

## Amazon S3 Publisher Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata publisher function. The publisher is where you specify the Amazon S3 files you want to read and which Tabsdata tables you want to write them into.

publish\_orders.py

```python
from tabsdatak.api import publisher
from tabsdatak.conn.s3 import S3Src, SrcFileFormat

@publisher(
    source=S3Src(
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

Additional source configuration. Accepts `tabsdata.src_metadata.drop`. When `True`, it excludes the `@td.file.path` metadata column, which contains the object path the row came from. By default, rows read from Amazon S3 include a `@td.file.path` metadata column containing the source file's URI.

### Publisher Setup Instructions

1.  Create a new Python file and write your publisher function code.
    
2.  Register the publisher in the collection that contains your Amazon S3 source connection:
    
    ```bash
    tdk fn register --coll s3_in --path publish_orders.py::publish_orders
    ```
    

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

## Publisher Read Behavior

Each entry in a publisher's `paths` represents one source slot. A source slot can accept a literal path for a single object or a `*` glob string that can wildcard-match multiple objects. The source slots map positionally to the publisher function arguments. The publisher function return arguments then positionally map to `output_tables`.

When a literal path is provided, the source slot receives a list with a single `TableFrame` that is passed to the function body argument.

When a glob string is provided, `*` matches any number of wildcard characters. `?` matches a single wildcard character. Glob wildcards only resolve file names and cannot be used to wildcard match directory names. When glob strings are used, the matched objects are passed as a list of `TableFrame` objects to the function body argument.

```python
from tabsdatak.api import publisher
from tabsdatak.conn.s3 import S3Src
from tabsdatak.tableframe.functions import concat

@publisher(
    source=S3Src(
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

### File formats

A publisher can read `CSV`, `JSON`, `AVRO`, `PARQUET`, `LOG` and `EXCEL` files from Amazon S3. A subscriber can write `CSV`, `JSON`, `AVRO` and `PARQUET` files.

Tabsdata uses `AUTO` mode by default. This mode resolves the format for each file automatically using the file's extension. For a compressed file (`customers.csv.gz`), `AUTO` mode uses the extension before the compression extension. Unsupported file formats cause the function run to fail.

To set the format explicitly, pass `format`. Format-specific options go in `format_cfg`. Regardless of the format detection type used, all files passed through a publisher must be of the same file format.

```python
from tabsdatak.api import publisher
from tabsdatak.conn.s3 import S3Src, SrcFileFormat
from tabsdatak.tableframe.functions import concat

@publisher(
    source=S3Src(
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

#### CSV

CSV file ingestion can be configured through the `format_cfg` argument.

```python
from tabsdatak.api import publisher
from tabsdatak.conn.s3 import S3Src, SrcFileFormat
from tabsdatak.tableframe.functions import concat

@publisher(
    source=S3Src(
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

#### EXCEL

`EXCEL` reads `.xlsx` workbooks only. A specific sheet number can be specified with a `#n` suffix on the path, such as `paths=["book.xlsx#2"]`. The sheet number starts at index 1. Hidden sheets are counted. If no sheet number is provided, the first sheet is used.

```python
from tabsdatak.api import publisher
from tabsdatak.conn.s3 import S3Src, SrcFileFormat
from tabsdatak.tableframe.functions import concat

@publisher(
    source=S3Src(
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

### Compressed files

With `include_compressed=True`, the publisher can read compressed objects. Providing a path for a compressed file without this argument will cause a function run failure. Supported compression extensions are `.gz`, `.zlib`, `.zst`, `.zstd`, `.bz2`, `.xz`, `.lz4` and `.br`, plus single-entry `.zip` and `.tar` archives.

```python
from tabsdatak.api import publisher
from tabsdatak.conn.s3 import S3Src
from tabsdatak.tableframe.functions import concat

@publisher(
    source=S3Src(
        paths=["incoming/orders.csv.gz"],
        include_compressed=True,
    ),
    output_tables=["orders"],
)
def publish_orders(orders):
    return concat(orders)
```

Reads `orders.csv.gz` as a gzip-compressed CSV file.

### Read only new files

After a path string matches one or multiple objects, the `initial_last_modified` argument allows setting a timestamp and only ingesting objects that were modified after that timestamp. After a successful function run, Tabsdata advances the cutoff to the most recent modification timestamp among the ingested files.

```python
from datetime import datetime, timezone

from tabsdatak.api import publisher
from tabsdatak.conn.s3 import S3Src
from tabsdatak.tableframe.functions import concat

@publisher(
    source=S3Src(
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

### Purge

With `purge=True`, the publisher deletes each matched object that the cursor skipped, if its modification time is at or after `initial_last_modified`. `purge` requires the `initial_last_modified` argument.

```python
from datetime import datetime, timezone

from tabsdatak.api import publisher
from tabsdatak.conn.s3 import S3Src
from tabsdatak.tableframe.functions import concat

@publisher(
    source=S3Src(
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

### Incremental Ingestion

`incremental` defines how Tabsdata responds to finding no data during an execution.

-   `True` (default) - Empty runs return an empty `TableFrame` using the most recent table version's schema. Returns `None` if no recent version exists.
-   `False` - Empty runs return `None`. See [None Behavior](https://docs.tabsdata.com/developer/guide/functions/#none-as-input) for more info.

`incremental=True` allows for more fault tolerance when a publisher doesn't find any data. For example, if a publisher is concatenating a list of objects, empty `TableFrame` objects can be concatenated without erroring. In contrast, concatenating `None` will cause an error, as `None` does not have a schema.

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
def read_hr(departments, employees):
    if employees is not None:
        employees = employees.filter(td.col("status") == "active")
    return departments, employees
```

Adding `None` handling ensures `TableFrame` expressions are not applied to `None`.

## Amazon S3 Subscriber Connection Setup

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

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type s3-file-out --file conn-s3-out.yaml
    ```
    
2.  Edit the file with your Amazon S3 credentials, then validate the connection details:
    
    ```bash
    tdk connection validate --file conn-s3-out.yaml
    ```
    
3.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name s3_out --conn-file conn-s3-out.yaml
    
    # update an existing collection
    tdk collection update --name s3_out --conn-file conn-s3-out.yaml
    ```
    

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name s3_out --conn-file conn-s3-out.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `S3Dest`, the connector of its `S3DestConn` connection.
-   `tdk connection validate` checks YAML syntax only. Connection errors from Amazon S3 surface when the function runs.

## Amazon S3 Subscriber Setup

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
    
2.  Register the subscriber in the collection that contains your Amazon S3 destination connection:
    
    ```bash
    tdk fn register --coll s3_out --path write_orders.py::write_orders
    ```
    

## Subscriber Write Behavior

Each entry in a subscriber's `paths` argument represents one destination slot. Each destination slot maps positionally to a returned value in the function body. Unlike publisher paths, destination paths cannot contain globs. However, they can contain variables that Tabsdata substitutes when the subscriber runs:

| Variable | Value | Example |
| --- | --- | --- |
| `${EXEC_PLAN_ID}` | Execution plan ID. | `06fvd2k8m1q4s7v0b3e6h9j2l5` |
| `${TRX_ID}` | Transaction ID. | `06fvd2k8m3a5c7e9g1i3k5m7o9` |
| `${TRIGGERED_ON}` | Execution timestamp. | `20260604T083428.376Z` |

Use `${EXEC_PLAN_ID}`, `${TRX_ID}`, or `${TRIGGERED_ON}` in a path when every run needs a new object. A dynamic path creates a new object for each execution instead of overwriting an existing object:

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

## Resources

-   [`S3Src`](https://docs.tabsdata.com/api/category/connectors/source/s3src), [`S3SrcConn`](https://docs.tabsdata.com/api/category/connectors/source/s3srcconn), [`S3Dest`](https://docs.tabsdata.com/api/category/connectors/destination/s3dest), [`S3DestConn`](https://docs.tabsdata.com/api/category/connectors/destination/s3destconn) and [`AwsAccessSecretKey`](https://docs.tabsdata.com/api/category/connectors/credentials/awsaccesssecretkey) in the API reference
-   [Publisher walkthrough](https://docs.tabsdata.com/developer/tutorials/publishers/amazon-s3)
-   [Subscriber walkthrough](https://docs.tabsdata.com/developer/tutorials/subscribers/amazon-s3)
-   [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options)
