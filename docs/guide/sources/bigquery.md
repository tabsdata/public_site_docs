# BigQuery Source

> Reference for the Tabsdata BigQuery connector.

Source: https://docs.tabsdata.com/guide/sources/bigquery

A publisher function can use the `BigQuerySrc` connector to read data from BigQuery into a Tabsdata table.

xBigQuery runs each query as a job, and the job exports the result as Parquet files into the connection's GCS staging bucket with `EXPORT DATA`. Tabsdata then reads the staged files. The rows never pass through the BigQuery API, so a large result does not have to fit in an API response.

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.bigquery import BigQuerySrc


@publisher(
    source=BigQuerySrc(
        queries=[
            "SELECT * FROM sales.orders",
        ],
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

## Prerequisites

-   Access to GCP IAM.
-   A BigQuery project and dataset.
-   A GCS staging bucket that is in a location BigQuery can export the dataset's data to: the dataset's own region, or any region of its multi-region (a `US` dataset can export to a bucket in `US` or in `us-central1`, for example).

## Step 1: Complete GCP Configuration

Before building in Tabsdata, several configuration steps need to be completed within GCP. This includes the following steps:

1.  **Connection service account:** the service account for the connection's `credentials` requires BigQuery permissions to run the queries and GCS permissions to write the exported files
2.  **Staging service account:** the service account for the staging location's `credentials` requires GCS permissions to read and delete the exported files

Please use the following instructions below to do so.

GCP Setup Instructions

### Step 1: Create the connection service account

The service account in the connection's `credentials` runs the queries and writes the exported files. Create a service account with the following permissions:

-   `bigquery.jobs.create` in the project the queries run in (the `BigQuery Job User` role).
-   `bigquery.tables.getData` on every table the queries read (the `BigQuery Data Viewer` role, on the tables or their datasets).
-   `storage.objects.create` and `storage.objects.delete` on the objects under the staging `base_path`.

Note the service account's JSON key for now. It goes into your connection's `credentials` field.

### Step 2: Create the staging service account

The service account in the `credentials` of the `staging` location reads and deletes the exported files. It needs:

-   `storage.objects.list` on the bucket
-   `storage.objects.get` and `storage.objects.delete` on the objects under `base_path`

Both can be the same account. `Storage Object User` on the bucket then covers all the storage permissions.

Note the service account's JSON key for now. It goes into your connection's `staging` `credentials` field.

## Step 2: BigQuery Connection Setup

BigQuery publishers use `BigQuerySrcConn` to define the credentials, the default project and dataset, and the GCS bucket where the query results are staged. Its fields are the same as `BigQueryDestConn`'s. The two are different types. A source collection and a destination collection each need their own connection file.

conn-bigquery-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.bigquery:BigQuerySrcConn
spec:
  staging:
    kind: bigQueryGCSLocation
    apiVersion: '1.0'
    type: tabsdatak.conn.bigquery:GCSLocation
    spec:
      bucket: 'acme-stage'
      credentials:
        kind: gcpJsonCredentials
        apiVersion: '1.0'
        type: tabsdatak.conn.common.types:GCPJson
        spec:
          json: 'secret:{"type": "service_account", ...}'
      base_path: '/bigquery-in'
  credentials:
    kind: gcpJsonCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:GCPJson
    spec:
      json: 'secret:{"type": "service_account", ...}'
```

-   required
    
-   required
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type bigquery-bulk-in --file conn-bigquery-in.yaml
    ```
    
2.  Edit the file with your BigQuery credentials. Fill in the following fields:
    
    -   `staging`: the GCS bucket BigQuery exports the query results to
        -   `bucket`: name of the GCS staging bucket
        -   `credentials`: JSON key of the staging service account, in `json`. See [GCP Setup Instructions](#gcp-setup-instructions).
        -   `base_path`: path prefix in the bucket. Optional.
        -   `cfg`: `obstore.*` keys that configure the object store. Optional. See [`cfg`](#staging-cfg).
    -   `credentials`: JSON key of the connection service account, in `json`. See [GCP Setup Instructions](#gcp-setup-instructions).
    -   `project` and `dataset`: default project and dataset of table names in the queries that leave them out. Optional. `dataset` requires `project`.
    -   `entity_whitelist`: has no effect yet. Leave it out.
    -   `conn_cfg`: settings of the BigQuery client, one key per keyword of `google.cloud.bigquery.Client`. Optional. See [`conn_cfg`](#conn_cfg).
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-bigquery-in.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name bigquery_in --conn-file conn-bigquery-in.yaml
    
    # update an existing collection
    tdk collection update --name bigquery_in --conn-file conn-bigquery-in.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/guide/network-endpoints).

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name bigquery_in --conn-file conn-bigquery-in.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use the connector of its connection: `BigQuerySrc` for a collection created with `BigQuerySrcConn`. Transformers go in a collection of their own.
-   Creating a source or destination collection requires permission to manage the project.
-   `tdk connection validate` checks the file only. Errors from GCS or BigQuery appear when the publisher runs.

## Step 3: BigQuery Publisher Setup

Once your Connection is registered in Tabsdata, the next step is to make a Tabsdata publisher function. The publisher is where you specify the queries you want to run against BigQuery and which Tabsdata Tables you want to write the results into.

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.bigquery import BigQuerySrc


@publisher(
    source=BigQuerySrc(
        queries=[
            "SELECT * FROM sales.orders",
        ],
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

-   required
    
-   optional
    
-   optional
    

### Publisher Setup Instructions

1.  Create a new Python file and write your publisher function code.
    
2.  Register the publisher in the collection that contains your BigQuery Connection:
    
    ```bash
    tdk fn register --coll bigquery_in --path publish_orders.py::publish_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into BigQuery as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function, like a subscriber or a publisher, to read or write data in external systems. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems during execution.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to your BigQuery instance in Tabsdata.
2.  Build a Tabsdata publisher that uses the BigQuery connector and the connection created in the previous step to read from your BigQuery instance.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### BigQuery Connection

conn-bigquery-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.bigquery:BigQuerySrcConn
spec:
  staging:
    kind: bigQueryGCSLocation
    apiVersion: '1.0'
    type: tabsdatak.conn.bigquery:GCSLocation
    spec:
      bucket: 'acme-stage'
      credentials:
        kind: gcpJsonCredentials
        apiVersion: '1.0'
        type: tabsdatak.conn.common.types:GCPJson
        spec:
          json: 'secret:{"type": "service_account", ...}'
      base_path: '/bigquery-in'
  credentials:
    kind: gcpJsonCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:GCPJson
    spec:
      json: 'secret:{"type": "service_account", ...}'
  project: 'acme-analytics'
  dataset: 'sales'
```

### Connection parameters

parameter

GCSLocationrequired

GCS location the query results are exported to.

The bucket must be in a location compatible with the dataset (see [Prerequisites](#prerequisites)). Staging credentials can be a different service account from `credentials`. BigQuery writes the files as the account in `credentials`. That account needs write access to the bucket too.

parameter

`staging.bucket`strrequired

GCS bucket name.

parameter

GCPJsonrequired

GCP service-account JSON credentials used to read and delete the exported files.

This account needs the permissions in Step 2 of [GCP Setup Instructions](#gcp-setup-instructions).

parameter

`staging.credentials.json`strrequired

Service-account key as a JSON document.

parameter

`staging.base_path`stroptionaldefault: /

Object-key prefix from the bucket root.

A value other than `/` starts with `/` and has no trailing `/`. Each publisher exports into its own folder under it, `<base_path>/<function id>/`.

parameter

`staging.cfg`dictoptional

Staging bucket configs.

Keys under `cfg` configure the object store Tabsdata reads the staged files through. See [Object Store Options](https://docs.tabsdata.com/guide/connectors/object-store-options).

parameter

GCPJsonrequired

GCP service-account JSON credentials used to run the BigQuery jobs.

BigQuery also writes the exported files as this account. It needs the permissions in Step 1 of [GCP Setup Instructions](#gcp-setup-instructions).

parameter

`credentials.json`strrequired

Service-account key as a JSON document.

parameter

`project`stroptional

Default GCP project id.

The jobs run in this project and bill to it. It is also the default project of table names without one. It has 6 to 30 characters: lowercase letters, digits and hyphens, starting with a letter. Without it, the service account's own project is used.

parameter

`dataset`stroptional

Default BigQuery dataset id.

It is the default dataset of table names without one. It has 1 to 1024 characters: letters, digits and underscores. It requires `project` (`BIGQUERY_2`).

parameter

`entity_whitelist`list\[str\]optional

A YAML list of regular expressions.

It must be a YAML list, not a comma-separated string. Tabsdata checks that it is a list of valid regular expressions, but it has no effect yet. Leave it out.

parameter

`conn_cfg`dictoptional

Optional settings of the BigQuery client.

Each key is a keyword of `google.cloud.bigquery.Client`, with no prefix, for example `location`, `client_options` or `default_job_creation_mode`.

### Publisher function

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TransactionCtx, publisher
from tabsdatak.conn.bigquery import BigQuerySrc


@publisher(
    source=BigQuerySrc(
        queries=["SELECT * FROM sales.orders WHERE id > :last_id"],
        initial_values={"last_id": 0},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec, ctx: TransactionCtx) -> TableFrameSpec:
    row = orders.max_for("id")
    if row is not None and row["id"] is not None:
        ctx.set_attr("last_id", int(row["id"]))
    return orders
```

### Publisher parameters

parameter

`queries`list\[str\]required

SQL queries the publisher runs against BigQuery, as a list of GoogleSQL `SELECT` statements. See [Queries](#queries).

parameter

`initial_values`dictoptional

First-run values of the named parameters in `queries`, written `:name`. See [Named parameters](#named-parameters).

parameter

dictoptional

Additional source configuration.

An unknown key fails registration with `BIGQUERY_27`.

parameter

`bigquery.logging_level`intoptionaldefault: logging.ERROR

Log level of the connector in the function's log.

parameter

`tabsdata.src_metadata.drop`booloptionaldefault: False

When `True`, the table does not get the `@td.sql.query` and `@td.sql.initial_values` columns (see [Query results](#query-results)).

### Publisher Read Behavior

#### Queries

Each element in `queries` represents one source slot and maps by position to an argument of the publisher function.

##### Query format

-   Each query must be a single GoogleSQL `SELECT` statement. The connector wraps it in an `EXPORT DATA` statement to export the result.
-   A query can start with `WITH`.
-   A trailing `;` is accepted.

Query format example

publish\_big\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.bigquery import BigQuerySrc


@publisher(
    source=BigQuerySrc(
        queries=[
            "WITH big_orders AS (SELECT * FROM sales.orders WHERE amount > 100)"
            " SELECT * FROM big_orders;",
        ],
    ),
    output_tables=["big_orders"],
)
def publish_big_orders(big_orders: TableFrameSpec) -> TableFrameSpec:
    return big_orders
```

##### Table names

-   A table name may be fully qualified (`project.dataset.table`).
-   If it has no project, it uses the connection's `project`.
-   If it has no dataset either, it uses the connection's `dataset`, which must then be set.

Table names example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.bigquery import BigQuerySrc


# Connection: project: 'acme-analytics', dataset: 'sales'
@publisher(
    source=BigQuerySrc(
        queries=[
            "SELECT * FROM acme-analytics.sales.orders",  # fully qualified
            "SELECT * FROM sales.customers",              # project from the connection
            "SELECT * FROM products",                     # project and dataset from the connection
        ],
    ),
    output_tables=["orders", "customers", "products"],
)
def publish_orders(orders: TableFrameSpec, customers: TableFrameSpec, products: TableFrameSpec):
    return orders, customers, products
```

##### Types to convert

-   `JSON`: BigQuery cannot export it to Parquet. Use `TO_JSON_STRING(col)`.
-   `BIGNUMERIC`: BigQuery exports it in a form Tabsdata cannot read. Cast it to `NUMERIC` (up to 38 digits, 9 of them decimals) or to `STRING`.

Types to convert example

publish\_events.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.bigquery import BigQuerySrc


@publisher(
    source=BigQuerySrc(
        queries=[
            "SELECT id, TO_JSON_STRING(payload) AS payload,"
            " CAST(total AS NUMERIC) AS total FROM sales.events",
        ],
    ),
    output_tables=["events"],
)
def publish_events(events: TableFrameSpec) -> TableFrameSpec:
    return events
```

#### Named parameters

A query names a parameter as `:name`. `initial_values` sets each parameter's first-run value.

##### Values between runs

-   On the first run, each parameter takes its value from `initial_values`.
-   On later runs, each parameter takes the value the publisher stored with `ctx.set_attr(name, value)`.

##### Rules

-   Every parameter a query names must have a value in `initial_values`, except `:td_snapshot_time`. If one is missing, registration fails with `SQL_COMMON_13`.
-   Parameters bind values such as IDs, timestamps and strings, not identifiers. Project, dataset, table and column names have to be written into the query.

Parameter values example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.bigquery import BigQuerySrc


@publisher(
    source=BigQuerySrc(
        # The table name is written into the query. Only the value is a parameter.
        queries=["SELECT * FROM sales.orders WHERE region = :region"],
        initial_values={"region": "EU"},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

##### Writing parameters

-   Write a parameter as `:name`. A query cannot name a parameter as `@name`.
-   `::` is not a parameter.
-   To write a literal `:name` in a query, escape it as `\:name`. This applies inside a string literal as well as anywhere else.

Writing parameters example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.bigquery import BigQuerySrc


@publisher(
    source=BigQuerySrc(
        queries=[
            # :last_id is a parameter
            "SELECT * FROM sales.orders WHERE id > :last_id",
            # \:draft is the literal text :draft, not a parameter
            r"SELECT * FROM sales.notes WHERE label = '\:draft'",
        ],
        initial_values={"last_id": 0},
    ),
    output_tables=["orders", "notes"],
)
def publish_orders(orders: TableFrameSpec, notes: TableFrameSpec):
    return orders, notes
```

##### Parameter types

Each parameter is sent to BigQuery as a typed named query parameter (`@name`):

| Python value | BigQuery parameter type |
| --- | --- |
| `bool` | `BOOL` |
| `int` | `INT64` (`BIGNUMERIC` beyond the 64-bit range) |
| `float` | `FLOAT64` |
| `str` | `STRING` |
| `:td_snapshot_time` | `TIMESTAMP` |

A timestamp watermark is stored as a string. Convert it in the query, for example `WHERE updated_at > TIMESTAMP(:since)`.

Timestamp watermark example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TransactionCtx, publisher
from tabsdatak.conn.bigquery import BigQuerySrc


@publisher(
    source=BigQuerySrc(
        queries=["SELECT * FROM sales.orders WHERE updated_at > TIMESTAMP(:since)"],
        initial_values={"since": "2026-01-01 00:00:00"},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec, ctx: TransactionCtx) -> TableFrameSpec:
    row = orders.max_for("updated_at")
    if row is not None and row["updated_at"] is not None:
        ctx.set_attr("since", str(row["updated_at"]))
    return orders
```

##### Incremental reads

1.  Put named parameters such as `:last_id` in a query.
2.  Set their first values with `initial_values`.
3.  After a successful run, save the next values with `ctx.set_attr()`.

Incremental read example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TransactionCtx, publisher
from tabsdatak.conn.bigquery import BigQuerySrc


@publisher(
    source=BigQuerySrc(
        queries=["SELECT * FROM sales.orders WHERE id > :last_id"],
        initial_values={"last_id": 0},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec, ctx: TransactionCtx) -> TableFrameSpec:
    row = orders.max_for("id")
    if row is not None and row["id"] is not None:
        ctx.set_attr("last_id", int(row["id"]))
    return orders
```

#### `:td_snapshot_time`

`:td_snapshot_time` is a parameter the connector sets itself.

##### Value

-   BigQuery's `CURRENT_TIMESTAMP()`, read once when the run starts.
-   Every query of the run that names it gets the same value.
-   It cannot be set in `initial_values` (`SQL_COMMON_12`).

##### Reading the tables as of one moment

-   Add `FOR SYSTEM_TIME AS OF :td_snapshot_time` after every table the queries read. All the queries then read the tables as they were at that moment. Related tables are read consistently. Rows that change while the run exports are left to the next run.
-   Put a table alias before the clause: `FROM t AS x FOR SYSTEM_TIME AS OF ...`, not after it.
-   The dataset's time travel window, 2 to 7 days, must cover the run.

td\_snapshot\_time example

publish\_orders.py

```python
@publisher(
    source=BigQuerySrc(
        queries=[
            "SELECT * FROM sales.orders FOR SYSTEM_TIME AS OF :td_snapshot_time"
            " WHERE id > :since",
            "SELECT c.* FROM sales.customers AS c"
            " FOR SYSTEM_TIME AS OF :td_snapshot_time"
            " JOIN sales.orders AS o FOR SYSTEM_TIME AS OF :td_snapshot_time"
            " ON o.customer_id = c.id WHERE o.id > :since",
        ],
        initial_values={"since": 0},
    ),
    output_tables=["orders", "customers"],
)
def publish_orders(orders, customers, ctx):
    ...
```

#### Query results

Each entry in `queries` produces one source slot. The slots map by position to the arguments of the publisher function, and then to `output_tables`.

##### Tables

-   A query that returns rows gives the function a table with the columns and types of its result.
-   A query that returns no rows gives the function an empty table with the result's columns and types. BigQuery exports the schema of an empty result too.
-   On an empty table, code like `orders.max_for("id")` returns `None`.

##### Metadata columns

Every table carries two metadata columns:

-   `@td.sql.query`: the text of the query that produced it.
-   `@td.sql.initial_values`: the parameter values the query ran with, as JSON, including `td_snapshot_time` when the query names it.

`src_cfg={"tabsdata.src_metadata.drop": True}` leaves them out.

Metadata columns example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.bigquery import BigQuerySrc


@publisher(
    source=BigQuerySrc(
        queries=["SELECT * FROM sales.orders"],
        src_cfg={"tabsdata.src_metadata.drop": True},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

##### Row order

-   BigQuery can write a result in several files. Their rows reach the function in the order of the files' names.
-   A query's `ORDER BY` is not guaranteed to hold in the table. Sort in the function when the order matters.

Row order example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.bigquery import BigQuerySrc


@publisher(
    source=BigQuerySrc(
        queries=["SELECT * FROM sales.orders"],
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders.sort("id")
```

##### Type mapping

The type mapping follows BigQuery's Parquet export:

| BigQuery | Tabsdata |
| --- | --- |
| `INT64` | `Int64` |
| `FLOAT64` | `Float64` |
| `NUMERIC` | `Decimal(38, 9)` |
| `BOOL` | `Boolean` |
| `STRING` | `String` |
| `BYTES` | `Binary` |
| `DATE` | `Date` |
| `TIME` | `Time` |
| `DATETIME` | `Datetime` (microseconds) |
| `TIMESTAMP` | `Datetime` (microseconds, UTC values, no time zone attached) |
| `GEOGRAPHY` | `Binary` (WKB) |
| `ARRAY<T>` | `List` |
| `STRUCT<...>` | `Struct` |
| `JSON`, `BIGNUMERIC` | not readable as they are (see [Queries](#queries)) |

### Operational notes

##### Export

-   A run exports every query before the function gets any table.
-   The publisher reads the staged files, not live query results.

##### Staging folders

-   Each publisher has a folder of its own, `<base_path>/<function id>/`.
-   Each run exports into a folder of its own under it, with a `<n>/` folder per query. `<n>` is the query's position in `queries`.
-   BigQuery may split a large result into several files.
-   A BigQuery subscriber also stages in a folder named by its function id. Function ids are unique. Several publishers and subscribers can share a `base_path`.

Staging layout example

```text
<base_path>/
└── <function id>/      # one folder per publisher
    └── <run>/          # one folder per run
        ├── 0/          # files of the first query
        └── 1/          # files of the second query
```

##### Cleanup

-   A run empties the publisher's folder before it exports.
-   A run deletes its own folder once it has read every table, or when it fails. Nothing else under `base_path` is touched.
-   A run that is killed may leave files. The next run of the same function removes them.
-   If the function will not run again, delete its folder. A bucket lifecycle rule can also expire objects under `base_path` after a day or more.

##### Jobs and billing

-   The queries of a run run one after another, each as its own BigQuery job.
-   Each job is billed for the bytes it scans.
-   The jobs run, and bill, in the connection's `project`. Without `project`, they run in the service account's own project.

## Errors

Tabsdata does not contact BigQuery or GCS when the collection is created. Connection, permission and query errors appear when the function runs:

| Code | When |
| --- | --- |
| `BIGQUERY_26` | The connection definition is invalid (collection create or update). |
| `BIGQUERY_2` | The connection sets `dataset` without `project`. |
| `BIGQUERY_27` | The `BigQuerySrc` is invalid (function registration). |
| `SQL_COMMON_12` | `initial_values` names `td_snapshot_time`. |
| `SQL_COMMON_13` | A query names a parameter that `initial_values` gives no value for. |
| `SQL_COMMON_14` | A stored parameter value is not a string, a finite number or a boolean (for example, a value set with `ctx.set_attr` to `None` or a list). |
| `BIGQUERY_28` | The BigQuery client cannot be created, or the snapshot time cannot be read (bad credentials, no access to the project). |
| `BIGQUERY_29` | BigQuery could not run query `n` or export its result to the staging bucket. The message names the query's position; the cause carries BigQuery's error, such as a syntax error, a missing permission, a `JSON` column or a bucket in the wrong location. |
| `BIGQUERY_30` | Tabsdata could not list or delete the staged files. The message names the folder. Check the bucket, the staging `credentials` and their permissions. |
