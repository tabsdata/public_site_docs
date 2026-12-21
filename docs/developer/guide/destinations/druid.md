# Apache Druid Destination

> Reference for the Tabsdata Apache Druid destination connector, cloud staging, and subscriber configuration.

Source: https://docs.tabsdata.com/developer/guide/destinations/druid

Use the `DruidDest` connector to write data from a Tabsdata table into Apache Druid.

The Druid connector is a write-only connector that works by staging your Tabsdata Tables as Parquet files in an S3 or Azure staging location, then submitting a Druid ingestion task to write the data from the staging location into your Druid datasources.

write\_events.py

```python
from tabsdatak.api import subscriber, TableFrameSpec
from tabsdatak.conn.druid import DruidDest

@subscriber(
    destination=DruidDest(
        tables=["events"],
        if_table_exists="replace",
        time_column="created_at",
        segment_granularity="DAY",
    ),
    input_tables=["events"],
)
def write_events(events: TableFrameSpec) -> TableFrameSpec:
    return events
```

## Prerequisites

-   Ensure the Overlord credentials can submit and inspect ingestion tasks.
-   In Druid, load the `druid-parquet-extensions` extension, plus the S3 or Azure extension for the staging location.
-   In S3 or Azure, create the staging location. Tabsdata must be able to write to it. Druid must be able to read the staged Parquet files.

## Step 1: Druid Connection Setup

In order for a subscriber to successfully write data to Druid, Tabsdata needs to know what Druid Overlord to connect to, what credentials to use and where to stage the data. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your subscriber's collection and contains the credentials for your Druid Overlord and staging location. Tabsdata functions within that collection use the connection to access Druid at runtime. The connection is to the Overlord API, not a SQL endpoint.

conn-druid.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.druid:DruidDestConn
spec:
  overlord_url: 'http://druid-overlord.internal:8081'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_writer'
      password: 'secret:example-password'
  staging:
    kind: druidS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.druid:S3Location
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
      base_path: '/druid'
```

-   required
    
-   required
    
-   required
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type druid-bulk-out --file conn-druid.yaml
    ```
    
2.  Edit the file with your Druid details and credentials. Fill in the following fields:
    
    -   `overlord_url`: `http://` or `https://` URL of the Druid Overlord
    -   `credentials`: `user` and `password` for HTTP basic authentication with the Overlord
    -   `staging`: the S3 or Azure Blob Storage location the Parquet files are staged in
        -   For S3: `bucket`, `region`, `credentials` (`access_key_id` and `secret_access_key`) and `base_path`
        -   For Azure: `container`, `credentials` (`account_name` and `account_key`) and `base_path`
    -   `conn_cfg`: additional connection configuration. Optional. See [`conn_cfg`](#conn_cfg).
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-druid.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name druid_out --conn-file conn-druid.yaml
    
    # update an existing collection
    tdk collection update --name druid_out --conn-file conn-druid.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command. If `--group` is passed, it must be `destinations`.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. The stored connection only shows a placeholder. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a password, run `tdk collection update --name druid_out --conn-file conn-druid.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation. To use another connector, create another collection.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `DruidDest`, the connector of its `DruidDestConn` connection. Transformers must be registered in a separate collection.
-   Creating a source or destination collection requires permission to manage the project.
-   `tdk connection validate` checks YAML syntax only. The connector does not connect to Druid or the staging location when the collection is created. Connection errors surface when the subscriber runs.

## Step 2: Druid Subscriber Setup

Once your Connection is registered in Tabsdata, the next step is to make a Tabsdata subscriber function. The subscriber is where you specify the Tabsdata Tables you want to write and which Druid datasources you want to write them into.

write\_events.py

```python
from tabsdatak.api import subscriber, TableFrameSpec
from tabsdatak.conn.druid import DruidDest

@subscriber(
    destination=DruidDest(
        tables=[
            "events",
        ],
    ),
    input_tables=["events"],
)
def write_events(events: TableFrameSpec) -> TableFrameSpec:
    return events
```

-   required
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your Druid Connection:
    
    ```bash
    tdk fn register --coll druid_out --path write_events.py::write_events
    ```
    

## Reference

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Druid Connection

conn-druid.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.druid:DruidDestConn
spec:
  overlord_url: 'http://druid-overlord.internal:8081'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_writer'
      password: 'secret:example-password'
  staging:
    kind: druidS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.druid:S3Location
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
      base_path: '/druid'
```

### Connection parameters

parameter

`overlord_url`strrequired

URL of the Druid Overlord, starting with `http://` or `https://` (`http://druid.example:8081`). Accepts `secret:` values.

parameter

UserPasswordrequired

Username and password for HTTP basic authentication with the Overlord. Cloud storage credentials are set separately under `staging`.

parameter

`credentials.spec.user`strrequired

Username.

parameter

`credentials.spec.password`strrequired

Password.

parameter

S3Location | AzBlobLocationrequired

S3 or Azure Blob Storage location where the Parquet files are staged before ingestion, passed as an `S3Location` or `AzBlobLocation` from `tabsdatak.conn.druid`. Keys under `cfg` on the location configure the upload. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).

parameter

`staging.spec.bucket`strrequired

S3 bucket name. S3 only.

parameter

`staging.spec.region`strrequired

AWS region of the bucket, such as `us-east-1`. S3 only.

parameter

`staging.spec.container`strrequired

Azure Blob Storage container name. Azure only.

parameter

AwsAccessSecretKey | AzureAccountKeyrequired

Credentials for the staging location: an `AwsAccessSecretKey` for S3 or an `AzureAccountKey` for Azure.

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

`staging.spec.base_path`stroptionaldefault: /

Path prefix from the bucket or container root, such as `/staging/druid`. It starts with `/`. It has no trailing `/` and no empty segments (`//`).

parameter

`staging.spec.cfg`dictoptional

Configuration for the S3 or Azure Blob Storage client. See [Object Store Options](https://docs.tabsdata.com/developer/guide/connectors/object-store-options).

parameter

`conn_cfg`dictoptional

Additional connection configuration. It only affects the explorer, not writes.

### Subscriber function

write\_events.py

```python
from tabsdatak.api import subscriber, TableFrameSpec
from tabsdatak.conn.druid import DruidDest

@subscriber(
    destination=DruidDest(
        tables=["events"],
        if_table_exists="append",
        time_column="created_at",
        segment_granularity="HOUR",
        max_rows_per_segment=1000000,
        http_timeout_sec=600,
    ),
    input_tables=["events"],
)
def write_events(events: TableFrameSpec) -> TableFrameSpec:
    return events
```

### Subscriber parameters

parameter

`tables`list\[str\]required

Druid destination datasources. Destination datasources positionally match the values returned by the subscriber function. See [Datasource names](#datasource-names).

parameter

`if_table_exists`stroptional

Subscriber write mode if the Druid datasource already exists.

Options

-   `"append"`defaultAdds rows.
-   `"replace"`Overwrites the datasource.

parameter

`schema_evolution`stroptionaldefault: "update"

Write behavior when the Tabsdata table and Druid datasource schemas differ. `"update"` is the only accepted value. See [Schema evolution](#schema-evolution).

parameter

`time_column`stroptional

Column Druid uses as its primary `__time` field. See [Time column](#time-column).

parameter

`segment_granularity`stroptionaldefault: "ALL"

Time span of each Druid segment: `ALL`, `NONE`, `SECOND`, `MINUTE`, `FIFTEEN_MINUTE`, `THIRTY_MINUTE`, `HOUR`, `SIX_HOUR`, `DAY`, `WEEK`, `MONTH`, `QUARTER` or `YEAR`.

parameter

`max_concurrent_subtasks`intoptionaldefault: 1

Ingestion task concurrency.

parameter

`max_rows_per_segment`intoptionaldefault: 5000000

Maximum number of rows per segment.

parameter

`max_rows_in_memory`intoptionaldefault: 1000000

Maximum number of rows held in memory per task.

parameter

`http_timeout_sec`intoptionaldefault: 300

Timeout in seconds for each HTTP request.

parameter

`dest_cfg`dictoptional

Additional Druid configuration. See [Destination settings](#destination-settings).

### Destination settings

Additional configuration settings can be passed into the `dest_cfg` parameter. `druid.logging_level` is the only key that takes effect. The keys `druid.poll_interval_seconds`, `druid.retry_attempts` and `druid.retry_backoff_seconds` are accepted but have no effect.

The connector polls the ingestion task every 2 seconds. On 429, 502, 503 and 504 responses, and on connection or timeout errors, it makes 3 attempts with a 2-second exponential backoff.

### Subscriber Write Behavior

The `if_table_exists` argument controls how Tabsdata writes to an existing Druid datasource.

-   `"append"` (default) adds rows to the existing datasource.
-   `"replace"` overwrites the existing datasource. The ingestion task drops the existing segments between 1970-01-01 and 2100-01-01. Rows outside that range are discarded.

Each datasource in `tables` maps by position to a value returned by the subscriber function. Datasources are written one after another. Returning `None` for a datasource skips its write.

During runtime, the subscriber stages each Tabsdata table as Parquet files in the configured S3 or Azure staging location. A Druid ingestion task then loads the staged data into Druid. Both the staging write and the ingestion task must succeed for the subscriber run to succeed.

A write only finishes after its ingestion task finishes. The task is polled with no overall timeout. `http_timeout_sec` limits each HTTP request, not the whole wait. `segment_granularity` and the row limit parameters configure the ingestion task and do not change the Tabsdata input table.

Staged files are deleted when the ingestion task ends, whether it succeeds or fails with `DRUID_9`. If the outcome is unknown, the files are kept. A lifecycle rule on the staging prefix can clear them. The staging credentials need delete permission.

#### Datasource names

A datasource name passed into the `tables` parameter must be 1 to 128 characters long. It cannot start with `.` or `_`, and cannot contain `/`, backslash or NUL.

#### Time column

Druid requires a time column on every datasource, which it uses as its primary `__time` field. The `time_column` parameter defines which Tabsdata Table column is used. If `time_column` is not set, every row is given the fixed timestamp `2000-01-01T00:00:00Z`. It is recommended to set `time_column` to a column that holds a timestamp for every row.

#### Schema evolution

Druid cannot enforce a schema. `"update"` is the only `schema_evolution` value and the default. Passing `"strict"` causes a registration failure.

In `"append"` and `"replace"` modes, Druid's native schema discovery adds new columns to the datasource. Columns missing from the Tabsdata Table read as NULL.

Druid has no keyed upsert. The `"merge"` write mode is not supported.
