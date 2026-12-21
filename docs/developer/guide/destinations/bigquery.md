# BigQuery Destination

> Reference for the Tabsdata BigQuery connector.

Source: https://docs.tabsdata.com/developer/guide/destinations/bigquery

Use the `BigQueryDest` connector to write data from a Tabsdata table into BigQuery.

The `BigQueryDest` connector works by staging your Tabsdata Tables as Parquet files into a GCS staging bucket, then calling a BigQuery load job to write data from the staging bucket into your BigQuery Tables.

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.bigquery import BigQueryDest

@subscriber(
    destination=BigQueryDest(
        tables=["orders"],
        if_table_exists="append",
        schema_evolution="strict",
    ),
    input_tables=["orders"],
)
def write_orders(orders):
    return orders
```

[Subscriber Tutorial](https://docs.tabsdata.com/developer/tutorials/subscribers/bigquery)

## Prerequisites

-   Ensure the BigQuery project and dataset already exist. Tabsdata can create new BigQuery Tables if they don't exist but cannot create new projects or datasets.
-   Ensure a GCS staging bucket exists. The connector works by writing your Table data into the GCS staging bucket. GCS then writes the data within that bucket into BigQuery.

## Step 1: BigQuery Connection Setup

In order for a subscriber to successfully write data to BigQuery, Tabsdata needs to know what BigQuery instance to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your subscriber's collection and contains the credentials for your BigQuery instance. Tabsdata functions within that collection use the connection to access your BigQuery instance at runtime.

conn-bigquery.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.bigquery:BigQueryDestConn
spec:
  staging:
    bucket: 'acme-stage'
    credentials:
      kind: gcpJsonCredentials
      apiVersion: '1.0'
      type: tabsdatak.conn.common.types:GCPJson
      spec:
        json: 'secret:{"type": "service_account", ...}'
    base_path: '/bigquery'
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
    tdk connection template --type bigquery-bulk-out --file conn-bigquery.yaml
    ```
    
2.  Edit the file with your BigQuery credentials. Fill in the following fields:
    
    -   `staging`: the GCS location used as the Parquet staging area for load jobs
        -   `bucket`: name of the GCS staging bucket
        -   `credentials`: JSON key of the staging service account, in `json`
        -   `base_path`: path prefix in the bucket. Optional.
        -   `cfg`: `obstore.*` keys that configure the object store. Optional. See [`cfg`](#staging-cfg).
    -   `credentials`: GCP service-account JSON credentials used to run the BigQuery load job
    -   `project` and `dataset`: default project and dataset of table names in the subscriber that leave them out. Optional. `dataset` requires `project`.
    -   `entity_whitelist`: not live yet. Optional.
    -   `conn_cfg`: settings of the BigQuery client, one key per keyword of `google.cloud.bigquery.Client`. Optional. See [`conn_cfg`](#conn_cfg).
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-bigquery.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name bigquery_out --conn-file conn-bigquery.yaml
    
    # update an existing collection
    tdk collection update --name bigquery_out --conn-file conn-bigquery.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name bigquery_out --conn-file conn-bigquery.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   `tdk connection validate` checks YAML syntax only. Connection errors from GCS or BigQuery surface when the subscriber runs.

## Step 2: BigQuery Subscriber Setup

Once your Connection is registered in Tabsdata, the next step is to make a Tabsdata subscriber function. The subscriber is where you specify the Tabsdata Tables you want to write and which BigQuery Tables you want to write them into.

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.bigquery import BigQueryDest

@subscriber(
    destination=BigQueryDest(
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
    
-   optional
    

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your BigQuery Connection:
    
    ```bash
    tdk fn register --coll bigquery_out --path write_orders.py::write_orders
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
2.  Build a Tabsdata subscriber that uses the BigQuery connector and the connection created in the previous step to write into your BigQuery instance.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### BigQuery Connection

conn-bigquery.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.bigquery:BigQueryDestConn
spec:
  staging:
    bucket: 'acme-stage'
    credentials:
      kind: gcpJsonCredentials
      apiVersion: '1.0'
      type: tabsdatak.conn.common.types:GCPJson
      spec:
        json: 'secret:GCS_SA_JSON'
    base_path: '/bigquery'
  credentials:
    kind: gcpJsonCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:GCPJson
    spec:
      json: 'secret:BQ_SA_JSON'
  project: 'acme-project'
  dataset: 'analytics'
```

### Connection parameters

parameter

GCSLocationrequired

GCS location used as the Parquet staging area for load jobs.

parameter

`staging.bucket`strrequired

GCS bucket name.

parameter

GCPJsonrequired

GCP service-account JSON credentials used to upload the Parquet files to the GCS bucket.

parameter

`staging.credentials.json`strrequired

Service-account key as a JSON document.

parameter

`staging.base_path`stroptionaldefault: /

Object-key prefix from the bucket root.

parameter

`staging.cfg`dictoptional

Staging bucket configs. Use `obstore.*` keys to configure the object store the Parquet files are staged through, such as a custom endpoint.

parameter

GCPJsonrequired

GCP service-account JSON credentials used to run the BigQuery load job.

parameter

`credentials.json`strrequired

Service-account key as a JSON document.

parameter

`project`stroptional

Default GCP project id: 6-30 characters of lowercase letters, digits and hyphens, starting with a letter. Required when `dataset` is set.

parameter

`dataset`stroptional

Default BigQuery dataset id: 1-1024 characters of letters, digits and underscores. Requires `project`.

parameter

`entity_whitelist`list\[str\]optional

A YAML list of regular expressions that whitelist the BigQuery Tables Tabsdata has access to (currently not live).

parameter

`conn_cfg`dictoptional

Optional settings of the BigQuery client. Each key is a keyword of `google.cloud.bigquery.Client`, with no prefix, for example `location`, `client_options` or `default_job_creation_mode`.

### Subscriber function

write\_orders.py

```python
import logging

from tabsdatak.api import subscriber
from tabsdatak.conn.bigquery import BigQueryDest, MergeCfg

@subscriber(
    destination=BigQueryDest(
        tables=["orders"],
        if_table_exists="merge",
        merge_cfg=[MergeCfg(on=["order_id"], op_column="op")],
        schema_evolution="update",
        dest_cfg={
            "bigquery.schema_evolution_engine": "iceberg",
            "bigquery.logging_level": logging.INFO,
        },
    ),
    input_tables=["order_changes"],
)
def write_orders(orders):
    return orders
```

### Subscriber parameters

parameter

`tables`list\[str\]required

BigQuery destination tables. Can be passed as a raw table name (`customers`) or prefixed with a project and dataset (`[project].[dataset].customers`). Table names default to the `project` and `dataset` configs provided for the BigQuery connection unless a project or dataset is prefixed in the function. Destination tables positionally match `input_tables`.

parameter

`if_table_exists`stroptional

Subscriber write mode if the BigQuery table already exists.

Options

-   `"append"`defaultAdds rows.
-   `"replace"`Empties the BigQuery table (`TRUNCATE TABLE`) and loads the empty BigQuery table with `TableFrame` rows.
-   `"merge"`Applies inserts, updates, and deletes by key. Needs `merge_cfg`. See [Merge Configuration](#merge-configuration).

parameter

`schema_evolution`stroptional

Write behavior when the Tabsdata table and BigQuery table schemas differ. See [Schema evolution](#schema-evolution).

Options

-   `"strict"`defaultRefuses new columns and wider column types unless all values in the wider column type fit the BigQuery table column.
-   `"update"`Modifies the BigQuery table to match the Tabsdata table.

parameter

list\[MergeCfg\]optional

Required parameter for `if_table_exists="merge"`. Defines the primary key and operation column for the Tabsdata table. See [Merge Configuration](#merge-configuration) for more info.

parameter

`merge_cfg.on`list\[str\]required

Primary key columns that rows are matched by. Each column must exist in both the Tabsdata table and the BigQuery table.

parameter

`merge_cfg.op_column`strrequired

Column holding each row's operation marker. This column is Tabsdata-only and is omitted in the BigQuery table.

Options

-   `i``Insert`. Inserts the row if its key does not exist in the BigQuery table.
-   `u``Update`. Updates the row matching its key.
-   `d``Delete`. Deletes the row matching its key.
-   `l``Load`. Empties the current BigQuery table and inserts the row. Only the first `l` row in a run empties the BigQuery table; subsequent rows only insert the row.
-   `t``Truncate`. Empties the current BigQuery table.

parameter

`watermark_column`stroptional

Enables retry tolerance to avoid duplicate writes to BigQuery tables. Defines the column in the BigQuery table that stores the Tabsdata transaction ID for each write. If the BigQuery table already contains that transaction ID when the function runs, Tabsdata skips the write. Tabsdata adds this column to the BigQuery table even if `schema_evolution` is set to `"strict"`. This option is unavailable in `"replace"` mode.

parameter

`dest_cfg`dictoptional

Accepts `bigquery.logging_level` and `bigquery.schema_evolution_engine`. The `schema_evolution_engine` key enables `schema_evolution="update"` within the merge write mode, where it must be `"iceberg"`.

### Subscriber Write Behavior

The `if_table_exists` argument controls how Tabsdata writes to an existing BigQuery table.

-   `"append"` (default) adds rows to the existing table.
-   `"replace"` empties the existing table, then writes the incoming rows.
-   `"merge"` inserts, updates, deletes, loads, or truncates each row based on the value in an `op_column`. 

If the destination table doesn't exist when the subscriber runs, Tabsdata creates the table using the schema of the incoming TableFrame. Tabsdata makes all columns nullable and does not declare a primary key. To define a primary key, add indexes, or configure partitioning, create the BigQuery table manually before the subscriber's first run.

During runtime, the subscriber stages each Tabsdata table as a Parquet file in the configured GCS staging bucket. A BigQuery load job then loads the staged data into BigQuery. Both the staging write and the load job must succeed for the subscriber run to succeed.

The subscriber stages its files in a folder of its own, `<base_path>/<function id>/`, which it empties before each write. What a failed write left there is removed by the next one.

#### Merge Configuration

`if_table_exists="merge"` can be used to apply inserts, updates, deletes, loads, and truncates row by row when subscribing a Tabsdata Table. Merge mode requires an additional `merge_cfg` argument, which specifies the primary key column used to match rows (`on`) and the column that tells Tabsdata which operation to apply to each row (`op_column`).

```python
from tabsdatak.api import subscriber, TableFrameSpec
from tabsdatak.conn.bigquery import BigQueryDest, MergeCfg

@subscriber(
    destination=BigQueryDest(
        tables=["orders"],
        if_table_exists="merge",
        merge_cfg=[MergeCfg(on=["order_id"], op_column="op")],
    ),
    input_tables=["capture/order_changes"],
)
def load_orders(changes: TableFrameSpec) -> TableFrameSpec:
    return changes
```

When completing a merge operation, Tabsdata first writes the data to a temporary BigQuery table, runs BigQuery’s native `MERGE` statement to apply the changes to the target table, then drops the temporary table. A temporary table left behind by a killed run expires after one day.

If a merge also needs to support schema changes, additional `schema_evolution="update"` and `dest_cfg` arguments need to be passed. The `dest_cfg` sets `bigquery.schema_evolution_engine` to `"iceberg"`. See [Merge configuration](https://docs.tabsdata.com/developer/guide/functions/sql-merge#merge-configuration) and [Merging into SQL destinations](https://docs.tabsdata.com/developer/guide/functions/sql-merge) for more information.

```python
from tabsdatak.api import subscriber, TableFrameSpec
from tabsdatak.conn.bigquery import BigQueryDest, MergeCfg

@subscriber(
    destination=BigQueryDest(
        tables=["orders"],
        if_table_exists="merge",
        merge_cfg=[MergeCfg(on=["order_id"], op_column="op")],
        schema_evolution="update",
        dest_cfg={"bigquery.schema_evolution_engine": "iceberg"},
    ),
    input_tables=["capture/order_changes"],
)
def load_orders(changes: TableFrameSpec) -> TableFrameSpec:
    return changes
```

#### Schema evolution

The `schema_evolution` parameter decides write behavior when the Tabsdata Table and BigQuery Table schemas diverge:

-   `"strict"` mode fails the function run if the table schemas are not identical. There are two exceptions to this rule:
    -   Your Tabsdata Table column is of a wider type than the BigQuery Table column but no values in the Tabsdata Table column are wider than the type of the BigQuery Table column they are being written into.
    -   The `watermark_column` parameter is defined, which creates a new BigQuery Table column that stamps the Tabsdata transaction ID for the row.
-   `"update"` modifies the BigQuery Table schema to match the Tabsdata Table schema.

Tabsdata defers to BigQuery's native schema evolution when possible. This is the case for the `append` and `replace` `if_table_exists` modes.

The `if_table_exists="merge"` mode is not supported by BigQuery's native schema evolution. In order for the merge write mode to support schema evolution, the subscriber needs an additional `dest_cfg` parameter that sets `bigquery.schema_evolution_engine` to `"iceberg"`.

Attempting to register a merge subscriber with schema evolution without the Iceberg schema evolution engine will result in a registration failure. The same is true in reverse. Attempting to register an `append` or `replace` subscriber with the Iceberg schema evolution engine (rather than BigQuery's native schema evolution engine) will also cause a registration failure.
