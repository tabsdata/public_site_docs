# Amazon Redshift

> Reference for the Tabsdata Amazon Redshift connector.

Source: https://docs.tabsdata.com/developer/guide/connectors/redshift

Use the `RedshiftDest` connector to write data from a Tabsdata table into Amazon Redshift.

The Redshift connector is a write-only connector. It stages your Tabsdata tables as Parquet files in an Amazon S3 bucket. Redshift then loads the staged files into your Redshift tables with `COPY`. Rows are loaded in bulk, not inserted one by one. The connector works with both a provisioned cluster and a Redshift Serverless workgroup.

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into Redshift as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function, like a subscriber or a publisher, to read or write data in external systems. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of data integration, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems during execution.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to your Redshift cluster or workgroup in Tabsdata.
2.  Build a Tabsdata subscriber that uses the Redshift connector and the connection created in the previous step to write into Redshift.

## Before you start

-   Ensure the endpoint of the cluster or workgroup is reachable from Tabsdata.
-   Ensure the Redshift database and schema already exist. Tabsdata can create new Redshift tables if they don't exist but cannot create databases or schemas.
-   Ensure an S3 staging bucket exists in the same AWS region as the cluster or workgroup. Redshift loads Parquet files only from a bucket in its own region. The connector checks the bucket's region before it uploads anything. It fails with an error if the regions differ.
-   Ensure you have an AWS access key, made of an access key ID and a secret access key, for an IAM user or role. The connector uses the one key both to sign in to Redshift and to write to the staging bucket.
-   Ensure an IAM role is attached to the cluster or to the Serverless namespace. Redshift reads the staged files with this role.
-   Ensure the permissions in [Permissions](#permissions) are granted.

## Redshift Connection Setup

In order for a subscriber to successfully write data to Redshift, Tabsdata needs to know what Redshift cluster or workgroup to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your subscriber's collection and contains the credentials for your Redshift cluster or workgroup. Tabsdata functions within that collection use the connection to access Redshift at runtime.

conn-redshift.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.redshift:RedshiftDestConn
spec:
  host: 'warehouse.abc123.us-east-1.redshift.amazonaws.com'
  database: 'analytics'
  credentials:
    kind: awsAccessSecretKeyCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:AwsAccessSecretKey
    spec:
      access_key_id: 'secret:AKIAIOSFODNN7EXAMPLE'
      secret_access_key: 'secret:wJalrXUtnFEMI0EXAMPLEKEY'
  staging:
    kind: redshiftS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.redshift:S3Location
    spec:
      bucket: 'acme-stage'
      region: 'us-east-1'
      base_path: '/tabsdata'
  copy_role: 'arn:aws:iam::123456789012:role/redshift-copy'
```

-   required
    
-   optional
    
-   required
    
-   required
    
-   required
    
-   optional
    
-   required
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    

### Provisioned cluster or Serverless workgroup

The connector tells a provisioned cluster from a Serverless workgroup by the host. A host ending in `.redshift-serverless.amazonaws.com` is a Serverless workgroup. Any other host is a provisioned cluster. A provisioned cluster also needs `cluster_identifier` and `db_user`. A Serverless workgroup ignores both.

For a Serverless workgroup behind a custom domain name or a VPC endpoint, mark the connection as Serverless in `conn_cfg`:

```yaml
conn_cfg:
  redshift_connector.is_serverless: true
  redshift_connector.serverless_work_group: my-workgroup
  redshift_connector.serverless_acct_id: '123456789012'
```

### Connection parameters

parameter

`host`strrequired

Endpoint of the cluster or the Serverless workgroup.

parameter

`port`stroptionaldefault: 5439

Port of the endpoint.

parameter

`database`strrequired

Database the connector connects to and writes into. It must exist.

parameter

`credentials`AwsAccessSecretKeyrequired

AWS access key ID and secret access key. The connector uses this one key to sign in to Redshift and to write to the staging bucket. It is the only credential type. There is no user and password sign-in. See [Permissions](#permissions).

For temporary AWS credentials, set the session token in `conn_cfg` twice, once for each library: `redshift_connector.session_token` and `boto3.aws_session_token`.

parameter

S3Locationrequired

S3 location used as the Parquet staging area for `COPY`. It has no credentials of its own. The connector uses the connection's `credentials`.

parameter

`staging.bucket`strrequired

S3 bucket name.

parameter

`staging.region`strrequired

AWS region of the bucket. It must also be the region of the cluster or workgroup.

parameter

`staging.base_path`stroptionaldefault: /

Object-key prefix from the bucket root. It starts with `/` and has no trailing `/`.

parameter

`schema`stroptionaldefault: public

Schema of a table named without one. It must exist.

parameter

`copy_role`strrequired

IAM role Redshift reads the staged files with: its ARN (`arn:aws:iam::<account>:role/<name>`), or `default` for the default role of the cluster or namespace. See [COPY role](#copy-role).

parameter

`cluster_identifier`stroptional

Identifier of the provisioned cluster. Required for a provisioned cluster. Without it, the write fails when it connects, with an error naming the missing field. A Serverless workgroup ignores it. The run then logs a warning.

parameter

`db_user`stroptional

Database user the session signs in as. Required for a provisioned cluster. Without it, the write fails when it connects, with an error naming the missing field. A Serverless workgroup ignores it. The run then logs a warning.

parameter

`entity_whitelist`list\[str\]optional

A YAML list of regular expressions that whitelist the Redshift tables Tabsdata has access to (currently not live).

parameter

`conn_cfg`dictoptional

Settings for the libraries the connector uses. A key starts with the name of the library it is for. The connector removes that prefix before it passes the value on.

| Prefix | Passed to | Typical keys |
| --- | --- | --- |
| `redshift_connector.` | The Redshift driver's `connect` | `timeout`, `sslmode`, `tcp_keepalive`, `application_name`, `session_token`, `is_serverless` |
| `boto3.` | The S3 client | `endpoint_url`, `verify`, `aws_session_token` |
| `botocore.` | The S3 client's `Config` | `retries`, `connect_timeout`, `read_timeout`, `max_pool_connections`, `proxies` |

A key with any other prefix is refused at registration. So is a key for a value the connector sets from the connection's own fields: the host, port, database, access key, region, `cluster_identifier` and `db_user`.

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type redshift-bulk-out --file conn-redshift.yaml
    ```
    
2.  Edit the file with your Redshift details and credentials, then validate the connection details:
    
    ```bash
    tdk connection validate --file conn-redshift.yaml
    ```
    
3.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name redshift_out --conn-file conn-redshift.yaml
    
    # update an existing collection
    tdk collection update --name redshift_out --conn-file conn-redshift.yaml
    ```
    

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name redshift_out --conn-file conn-redshift.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   `tdk connection validate` checks YAML syntax only. The connector does not connect to Redshift or S3 when the collection is created. Connection errors surface when the subscriber runs.

## Redshift Subscriber Setup

Once your Connection is registered in Tabsdata, the next step is to make a Tabsdata subscriber function. The subscriber is where you specify the Tabsdata Tables you want to write and which Redshift Tables you want to write them into.

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.redshift import RedshiftDest

@subscriber(
    destination=RedshiftDest(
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
    
-   optional
    

### Subscriber parameters

parameter

`tables`list\[str\]required

Redshift destination tables, one for each value the function returns, in order. A name is `table` or `schema.table`. A name without a schema uses the connection's `schema`. Every write goes to the connection's database. There is no three-part name.

Double-quote a part that has special characters: `'"my table"'`. Redshift lower-cases every name, quoted or not. `Orders`, `orders` and `"ORDERS"` are the same table. Naming the same table twice is refused at registration. See `redshift.case_sensitive_identifiers` under [`dest_cfg`](#subscriber-parameters) for the exception.

parameter

`if_table_exists`stroptional

Subscriber write mode if the Redshift table already exists. The mode applies to every table in `tables`. To replace some tables and append to others, use two subscribers.

Options

-   `"append"`defaultAdds rows.
-   `"replace"`Deletes the Redshift table's rows and loads the new ones. The table is kept, with its definition, its grants and the views over it.
-   `"merge"`Applies inserts, updates, and deletes by key. Needs `merge_cfg`. See [Merge Configuration](#merge-configuration).

parameter

`schema_evolution`stroptional

Write behavior when the Tabsdata table and Redshift table schemas differ. See [Schema evolution](#schema-evolution).

Options

-   `"strict"`defaultRefuses a batch with a column the Redshift table lacks.
-   `"update"`Adds the new column. A `VARCHAR` column too short for the batch is lengthened to `VARCHAR(65535)`.

parameter

list\[MergeCfg\]optional

Required for `if_table_exists="merge"` and refused with any other mode. A list of `MergeCfg`, one for each table in `tables`, in the same order. See [Merge Configuration](#merge-configuration).

parameter

`merge_cfg.on`list\[str\]required

Key columns that rows are matched by. Each column must exist in both the Tabsdata table and the Redshift table.

parameter

`merge_cfg.op_column`strrequired

Column holding each row's operation marker, in upper or lower case. The connector reads this column but never writes it. The Redshift table does not get it.

Options

-   `i``Insert`. Inserts the row. See [`redshift.merge_mode`](#merge-mode) for a key already in the Redshift table.
-   `u``Update`. Updates the row matching its key. See [`redshift.merge_mode`](#merge-mode) for a key not in the Redshift table.
-   `d``Delete`. Deletes the row matching its key.
-   `l``Load`. Reloads the Redshift table from the rows that follow.
-   `t``Truncate`. Empties the current Redshift table.

parameter

`watermark_column`stroptional

Enables retry tolerance to avoid duplicate writes to Redshift tables. Defines the column in the Redshift table that stores the Tabsdata transaction ID for each written row. If the Redshift table already contains that transaction ID when the function runs, Tabsdata skips the write. Tabsdata adds this column to the Redshift table even if `schema_evolution` is set to `"strict"`. Rows written before the column existed keep `NULL`. This option works with `"append"` and `"merge"`. It is unavailable in `"replace"` mode.

parameter

`transactional`booloptional

Whether the subscriber's tables are written in one transaction.

Options

-   `True`defaultWrites every table of the subscriber in one transaction. Readers see all the tables as they were until all of them are written. A failed write leaves every table as it was, including a table or a column the write created.
-   `False`Commits each statement as it runs. A failure leaves the tables written so far as written. A `"replace"` empties the table with `TRUNCATE`, which is faster and frees the space at once. Readers see the empty table until the load finishes. A failed load leaves the table empty.

parameter

`dest_cfg`dictoptional

Additional destination configuration.

| Key | Default | Meaning |
| --- | --- | --- |
| `redshift.logging_level` | `logging.ERROR` | Logging level of the connector and of the Redshift driver. |
| `redshift.staging_file_mb` | `100` | Size in megabytes, from 1 to 1024, at which a staged Parquet file is closed. Redshift loads a table's files in parallel. Several files load faster than one large file. |
| `redshift.case_sensitive_identifiers` | `False` | Whether table and column names keep their case. |
| `redshift.merge_mode` | `"redshift"` | How a merge writes inserts and updates: `"redshift"` or `"sql"`. See [Merge mode](#merge-mode). |

At the start of every write, the connector sets Redshift's `enable_case_sensitive_identifier` for its own session to the value of `redshift.case_sensitive_identifiers`. The user's or the database's default does not apply.

-   With `False`, every table and column name is lower-cased. A batch column `OrderId` writes to the Redshift column `orderid`. A batch with both `Id` and `ID` is refused, because the two are one column.
-   With `True`, a batch column keeps its case. So does a double-quoted table, schema, merge column or watermark column. A name written without quotes is still lower-cased, as Redshift does itself.

warning

Do not change `redshift.case_sensitive_identifiers` on an existing destination. With `True`, a batch column `OrderId` no longer matches an existing `orderid` column.

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your Redshift Connection:
    
    ```bash
    tdk fn register --coll redshift_out --path write_orders.py::write_orders
    ```
    

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

## Subscriber Write Behavior

The `if_table_exists` argument controls how Tabsdata writes to an existing Redshift table.

-   `"append"` (default) adds rows to the existing table.
-   `"replace"` deletes the existing table's rows, then writes the incoming rows. The table keeps its definition, its grants and the views over it.
-   `"merge"` inserts, updates, deletes, loads, or truncates each row based on the value in an `op_column`. 

If the destination table doesn't exist when the subscriber runs, Tabsdata creates it with no distribution key and no sort key. Every column is nullable. Every text column is `VARCHAR(65535)`. To get keys, encodings, narrower columns or constraints, create the Redshift table manually before the subscriber's first run. Tabsdata writes an existing table by column name and never recreates it.

During runtime, the subscriber stages each Tabsdata table as Parquet files in a staging folder of its own, `<base_path>/<function id>/`. A table's files are named `<transaction id>_<n>_<part>.parquet`. A `<transaction id>_<n>.manifest` file beside them lists them. Redshift then loads the files with `COPY`. Before every write, the staging folder is emptied of anything a failed run left behind. It is emptied again after every write, whether the write succeeded or failed. Nothing else under `base_path` is touched. Several subscribers can share one `base_path`.

A value returned as `None` leaves its Redshift table untouched. A batch with no rows stages nothing. A `"replace"` with an empty batch empties the table.

When Redshift aborts a transaction for a conflict with another writer, the run fails. Tabsdata does not retry it automatically. The run can be rerun.

tip

Each run cleans up the staging folder of the previous one. An S3 lifecycle rule on the staging path also removes files left behind by a crash.

## Merge Configuration

`if_table_exists="merge"` can be used to apply inserts, updates, deletes, loads, and truncates row by row when subscribing a Tabsdata Table. Merge mode requires an additional `merge_cfg` argument, which specifies the primary key column used to match rows (`on`) and the column that tells Tabsdata which operation to apply to each row (`op_column`).

```python
from tabsdatak.api import subscriber, TableFrameSpec
from tabsdatak.conn.redshift import MergeCfg, RedshiftDest


@subscriber(
    destination=RedshiftDest(
        tables=["customers"],
        if_table_exists="merge",
        merge_cfg=[MergeCfg(on=["customer_id"], op_column="op")],
    ),
    input_tables=["capture/customer_changes"],
)
def load_customers(changes: TableFrameSpec) -> TableFrameSpec:
    return changes
```

Redshift does not enforce primary key or unique constraints. A merge matches rows by the keys in `merge_cfg`, not by a table constraint.

A merge evolves the Redshift table with `schema_evolution="update"` and needs no other setting. The connector always evolves the table itself. It has no `schema_evolution_engine` key. A `dest_cfg` that sets one is refused. See [Merging into SQL destinations](https://docs.tabsdata.com/developer/guide/functions/sql-merge) for more information.

### Merge mode

Redshift's `MERGE` cannot tell an insert from an update. The `redshift.merge_mode` key of `dest_cfg` decides how a merge writes the rows marked `i` and `u`:

| Incoming row | `"redshift"` (default) | `"sql"` |
| --- | --- | --- |
| `i`, key not in the table | Inserted | Inserted |
| `i`, key already in the table | Row updated | Skipped |
| `u`, key in the table | Updated | Updated |
| `u`, key not in the table | Row inserted | Skipped |
| `d` | Deleted | Deleted |

-   `"redshift"` runs one `MERGE` statement, which is what AWS recommends.
-   `"sql"` runs an `UPDATE` and an `INSERT` instead. It behaves exactly like a merge on Snowflake, BigQuery or Databricks.

The two modes differ only when the change feed and the Redshift table disagree, for example after a replayed batch. Any other value is refused at registration with `REDSHIFT_31`.

### Schema evolution

The `schema_evolution` parameter decides write behavior when the Tabsdata Table and Redshift Table schemas diverge:

-   `"strict"` mode fails the function run with `SQL_COMMON_10` if the Tabsdata Table has a column the Redshift Table lacks. The `watermark_column` is the exception: Tabsdata adds it under either setting.
-   `"update"` adds the new column. A `VARCHAR` column too short for the batch is lengthened to `VARCHAR(65535)`.

Both settings apply to every `if_table_exists` mode.

Under both settings, a column the Redshift Table has and the Tabsdata Table lacks is written as `NULL`. A merge keeps the stored value in the rows it updates. A column is never dropped, narrowed or reordered. When the Tabsdata Table column has a wider type than the Redshift Table column, such as a 64-bit integer written into an `INTEGER` column, the write goes ahead if every value fits the column. It is refused if one value does not.

Redshift can only change the length of a `VARCHAR`. No other column type is ever widened, under either setting.

Lengthening a `VARCHAR` happens before the write's transaction, because Redshift refuses it inside one. If the write then fails, the column stays lengthened. A new column is added inside the transaction and is rolled back with it.

## Data types

A table the connector creates, and a column it adds, take these Redshift types. An existing table keeps its own types.

| Tabsdata type | Redshift type | Note |
| --- | --- | --- |
| Boolean | `BOOLEAN` |  |
| Int8, Int16 | `SMALLINT` | Redshift has no one-byte integer. |
| Int32 | `INTEGER` |  |
| Int64 | `BIGINT` |  |
| UInt8 | `SMALLINT` | An unsigned integer lands in the next wider signed type. |
| UInt16 | `INTEGER` |  |
| UInt32 | `BIGINT` |  |
| UInt64 | `DECIMAL(20,0)` |  |
| Float32 | `REAL` |  |
| Float64 | `DOUBLE PRECISION` |  |
| Decimal(p, s) | `DECIMAL(p,s)` | Precision up to 38. |
| String, Categorical, Enum | `VARCHAR(65535)` | A value longer than 65535 bytes fails the load. |
| Binary | `VARBYTE(16777216)` |  |
| Date | `DATE` |  |
| Datetime | `TIMESTAMP` | Microseconds. Nanoseconds are cut off. |
| Datetime with time zone | `TIMESTAMPTZ` | Microseconds. |
| Time | `TIMESTAMP` | Redshift cannot load a time of day from Parquet. A time lands on the date 1970-01-01. `09:30:15` reads back as `1970-01-01 09:30:15`. |
| Duration | `BIGINT` | The count of microseconds. |
| List, Struct | `SUPER` | Loaded as JSON, such as `[1,2]` or `{"a":1}`. |

## Permissions

A write involves the IAM identity of the access key, a database user and the COPY role. The IAM identity signs in to Redshift and writes the staged files. The database user runs the write's statements. The COPY role is the IAM role Redshift reads the staged files with.

### Access key

The IAM identity of the access key requests temporary database credentials to sign in to Redshift:

| Target | Action | Resource |
| --- | --- | --- |
| Provisioned cluster | `redshift:GetClusterCredentials` | `arn:aws:redshift:<region>:<account>:dbuser:<cluster>/<db_user>` |
| Provisioned cluster | `redshift:GetClusterCredentials` | `arn:aws:redshift:<region>:<account>:dbname:<cluster>/<database>` |
| Serverless workgroup | `redshift-serverless:GetCredentials` | The workgroup |

The same identity writes to the staging bucket:

| Action | Resource | Needed for |
| --- | --- | --- |
| `s3:PutObject` | `arn:aws:s3:::<bucket>/<base_path>/*` | Uploading the staged files and their manifest |
| `s3:DeleteObject` | `arn:aws:s3:::<bucket>/<base_path>/*` | Cleaning the staging folder |
| `s3:ListBucket` | `arn:aws:s3:::<bucket>` | Listing the staging folder to clean it, and checking the bucket's region |

A minimal policy for a provisioned cluster:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "redshift:GetClusterCredentials",
      "Resource": [
        "arn:aws:redshift:REGION:ACCOUNT:dbuser:CLUSTER/DB_USER",
        "arn:aws:redshift:REGION:ACCOUNT:dbname:CLUSTER/DATABASE"
      ]
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::BUCKET/BASE_PATH/*"
    },
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::BUCKET"
    }
  ]
}
```

For a Serverless workgroup, replace the first statement with `redshift-serverless:GetCredentials` on the workgroup.

No database password is stored anywhere. The Redshift driver asks AWS for temporary database credentials with the access key.

### Database user

On a provisioned cluster, the session signs in as the user named in `db_user`. That user must already exist.

On a Serverless workgroup, Redshift maps the IAM identity to the database user `IAM:<IAM user name>`, such as `IAM:loader@example.com`. This user cannot be chosen. Redshift creates it at the identity's first sign-in. Grants to it can only be given after that first sign-in.

A table the connector creates is owned by the database user.

### COPY role

`copy_role` names the IAM role that Redshift assumes to read the staged files. The role must be attached to the cluster or to the Serverless namespace. It needs `s3:ListBucket` on the bucket and `s3:GetObject` on the objects under the staging path. The AWS managed policy `AmazonS3ReadOnlyAccess` covers both.

`copy_role` is required because the connector never writes an access key into a SQL statement.

## Errors

| Code | When |
| --- | --- |
| `REDSHIFT_5` | The connection failed. |
| `REDSHIFT_6` | A statement or the load failed. |
| `REDSHIFT_11` | A provisioned cluster has no `cluster_identifier` or no `db_user`. |
| `REDSHIFT_20`, `REDSHIFT_21` | The bucket, or the endpoint, is not in the staging region. |
| `REDSHIFT_22` | The files could not be staged in S3. |
| `REDSHIFT_23` | A column type has no Redshift type. |
| `REDSHIFT_24` | Two batch columns have names that differ only in case. |
| `SQL_COMMON_10` | The batch does not match the table and `schema_evolution` does not allow the change. |
| `SQL_COMMON_11` | The connector does not offer that combination of `if_table_exists` and `schema_evolution`. |

## Resources

-   [`RedshiftDest`](https://docs.tabsdata.com/api/category/connectors/destination/redshiftdest), [`RedshiftDestConn`](https://docs.tabsdata.com/api/category/connectors/destination/redshiftdestconn), [`S3Location`](https://docs.tabsdata.com/api/category/connectors/destination/s3location-redshift) and [`MergeCfg`](https://docs.tabsdata.com/api/category/connectors/destination/mergecfg-redshift) in the API reference
-   [Merging into SQL destinations](https://docs.tabsdata.com/developer/guide/functions/sql-merge)
-   [Schema Evolution](https://docs.tabsdata.com/developer/guide/connectors/schema-evolution)
