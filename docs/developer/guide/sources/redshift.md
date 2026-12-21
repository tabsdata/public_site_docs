# Amazon Redshift Source

> Reference for the Tabsdata Amazon Redshift connector.

Source: https://docs.tabsdata.com/developer/guide/sources/redshift

A publisher function can use the `RedshiftSrc` connector to read data from Redshift into a Tabsdata table.

Redshift runs each query with `UNLOAD` and writes the result as Parquet files into the connection's S3 staging bucket. Tabsdata then reads the staged files.

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.redshift import RedshiftSrc


@publisher(
    source=RedshiftSrc(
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

-   Access to AWS IAM.
-   A Redshift provisioned cluster or Serverless workgroup.
-   A Redshift database and schema.
-   The staging bucket is in the same region as the warehouse.

## Step 1: Choose your deployment

The Redshift connector can be used for both Serverless workgroups and provisioned clusters. A host ending in `.redshift-serverless.amazonaws.com` is considered a Serverless workgroup. Any other host is treated as a provisioned cluster.

Select your deployment type before proceeding to ensure correct setup instructions.

I'm using a

## Step 2: Complete AWS Configuration

Before building in Tabsdata, several configuration steps need to be completed within AWS. This includes the following steps:

1.  **IAM identity:** the AWS user for the connection requires s3 read and delete permissions.
2.  **IAM role:** the AWS role attached to the cluster or namespace requires s3 read and write permissions to `UNLOAD` query results as Parquet files into the staging bucket
3.  **Database user:** the Redshift user for the connection requires permissions to run the queries

Please use the following instructions below to do so.

AWS Setup Instructions

### Step 1: Create an IAM user

The connector uses a single AWS access key ID and AWS secret access key for connecting to Redshift and the S3 staging bucket. Create an IAM user with the minimal following policy:

-   Provisioned cluster
-   Serverless

-   `redshift:GetClusterCredentials` on the `dbuser:<cluster>/<db_user>` and `dbname:<cluster>/<database>` resources
-   `s3:ListBucket` on the staging bucket
-   `s3:GetObject` and `s3:DeleteObject` on the objects under the staging `base_path`

The JSON below is a template. Replace each value in angle brackets, such as `<REGION>`, with your own data.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "redshift:GetClusterCredentials",
      "Resource": [
        "arn:aws:redshift:<REGION>:<ACCOUNT_ID>:dbuser:<CLUSTER>/<DB_USER>",
        "arn:aws:redshift:<REGION>:<ACCOUNT_ID>:dbname:<CLUSTER>/<DATABASE>"
      ]
    },
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::<BUCKET>/<BASE_PATH>/*"
    },
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::<BUCKET>"
    }
  ]
}
```

-   `redshift-serverless:GetCredentials` on the workgroup
-   `s3:ListBucket` on the staging bucket
-   `s3:GetObject` and `s3:DeleteObject` on the objects under the staging `base_path`

The following JSON is a template. Replace each value in angle brackets, such as `<REGION>`, with your own data.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "redshift-serverless:GetCredentials",
      "Resource": "arn:aws:redshift-serverless:<REGION>:<ACCOUNT_ID>:workgroup/<WORKGROUP_ID>"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::<BUCKET>/<BASE_PATH>/*"
    },
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::<BUCKET>"
    }
  ]
}
```

### Step 2: Create an IAM role

An IAM role is required for Redshift to `UNLOAD` query results from Redshift into the S3 staging bucket. The role must be attached to the cluster or to the Serverless namespace. It needs:

-   `s3:ListBucket` on the staging bucket
-   `s3:PutObject` and `s3:GetObject` on the objects under the staging `base_path`

It can be the same role a Redshift subscriber uses as its `copy_role`, if that role has both read and write access to the staging path.

The following JSON is a template. Replace each value in angle brackets, such as `<BUCKET>`, with your own data.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {"Effect": "Allow", "Action": "s3:ListBucket", "Resource": "arn:aws:s3:::<BUCKET>"},
    {"Effect": "Allow", "Action": ["s3:PutObject", "s3:GetObject"], "Resource": "arn:aws:s3:::<BUCKET>/<BASE_PATH>/*"}
  ]
}
```

Note the role ARN for now. It goes into your connection's `unload_role` field.

### Step 3: Create the database user

-   Provisioned cluster
-   Serverless

The database user is the Redshift user that runs the queries. It needs `USAGE` on the schemas and `SELECT` on the tables the queries read. Create a new user in Redshift, or use an existing one.

Note the user name for now. It goes into your connection's `db_user` field.

Serverless workgroups automatically create the database user `IAM:<IAM user name>` on first connection. It needs `USAGE` on the schemas and `SELECT` on the tables the queries read.

## Step 3: Redshift Connection Setup

Redshift publishers use `RedshiftSrcConn` to define the endpoint, the database, the credentials, and the S3 location the query results are staged in.

Its fields are those of `RedshiftDestConn`, except that `unload_role` replaces `copy_role`. The two are different types. A source collection and a destination collection each need their own connection file.

conn-redshift-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.redshift:RedshiftSrcConn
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
      bucket: 'acme-staging'
      region: 'us-east-1'
      base_path: '/redshift-in'
  unload_role: 'arn:aws:iam::123456789012:role/redshift-unload'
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
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type redshift-bulk-in --file conn-redshift-in.yaml
    ```
    
2.  Edit the file with your Redshift details and credentials. Fill in the following fields:
    
    -   `host`: endpoint of the cluster or Serverless workgroup
    -   `database`: database the queries read
    -   `credentials`: `access_key_id` and `secret_access_key` from [AWS Setup Instructions](#publisher-aws-setup-instructions)
    -   `staging`: `bucket` and `region` of the S3 staging bucket
    -   `unload_role`: ARN of the role from [AWS Setup Instructions](#publisher-aws-setup-instructions)
    -   `cluster_identifier` and `db_user`, if using a provisioned cluster only. See [AWS Setup Instructions](#publisher-aws-setup-instructions).
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-redshift-in.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name redshift_in --conn-file conn-redshift-in.yaml
    
    # update an existing collection
    tdk collection update --name redshift_in --conn-file conn-redshift-in.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name redshift_in --conn-file conn-redshift-in.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use the connector of its connection: `RedshiftSrc` for a collection created with `RedshiftSrcConn`. Transformers go in a collection of their own.
-   Creating a source or destination collection requires permission to manage the project.
-   `tdk connection validate` checks YAML syntax only. The connector does not connect to Redshift or S3 when the collection is created. Connection errors surface when the publisher runs.

## Step 4: Redshift Publisher Setup

Once your Connection is registered in Tabsdata, the next step is to make a Tabsdata publisher function. The publisher is where you specify the queries you want to run against Redshift and which Tabsdata Tables you want to write the results into.

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.redshift import RedshiftSrc


@publisher(
    source=RedshiftSrc(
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
    
-   optional
    

### Publisher Setup Instructions

1.  Create a new Python file and write your publisher function code.
    
2.  Register the publisher in the collection that contains your Redshift Connection:
    
    ```bash
    tdk fn register --coll redshift_in --path publish_orders.py::publish_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into Redshift as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function, like a subscriber or a publisher, to read or write data in external systems. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems during execution.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to your Redshift cluster or workgroup in Tabsdata.
2.  Build a Tabsdata publisher that uses the Redshift connector and the connection created in the previous step to read from Redshift.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Redshift Connection

conn-redshift-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.redshift:RedshiftSrcConn
spec:
  host: 'warehouse.abc123.us-east-1.redshift.amazonaws.com'
  database: 'analytics'
  credentials:
    kind: awsAccessSecretKeyCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:AwsAccessSecretKey
    spec:
      access_key_id: 'secret:example-access-key'
      secret_access_key: 'secret:example-secret-key'
  staging:
    kind: redshiftS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.redshift:S3Location
    spec:
      bucket: 'acme-staging'
      region: 'us-east-1'
      base_path: '/redshift-in'
  unload_role: 'arn:aws:iam::123456789012:role/redshift-unload'
  cluster_identifier: 'warehouse'
  db_user: 'reader'
```

For a serverless workgroup, leave out `cluster_identifier` and `db_user`.

### Connection parameters

parameter

`host`strrequired

Endpoint of the cluster or the Serverless workgroup.

A host ending in `.redshift-serverless.amazonaws.com` is a serverless workgroup. Any other host is a provisioned cluster. A workgroup behind a custom domain or a VPC endpoint says so with `conn_cfg={"redshift_connector.is_serverless": True}`, plus `redshift_connector.serverless_work_group` and `redshift_connector.serverless_acct_id`.

parameter

`port`stroptionaldefault: 5439

Port of the endpoint.

parameter

`database`strrequired

Database the queries read.

It must already exist.

parameter

`credentials`AwsAccessSecretKeyrequired

AWS access key used to sign in to Redshift and to read the staged files.

The session logs in through IAM: the driver asks AWS for temporary database credentials with this key. The same key lists, reads and deletes the staged files. It needs the permissions in Step 1 of [AWS Setup Instructions](#publisher-aws-setup-instructions).

parameter

S3Locationrequired

S3 location the query results are unloaded to.

parameter

`staging.bucket`strrequired

S3 bucket name.

parameter

`staging.region`strrequired

AWS region of the bucket.

It must also be the region of the cluster or workgroup.

parameter

`staging.base_path`stroptionaldefault: /

Object-key prefix from the bucket root.

A value other than `/` starts with `/` and has no trailing `/`. Each publisher exports into its own folder under it, `<base_path>/<function id>/`.

parameter

`schema`stroptionaldefault: public

Schema of a table named without one.

The source sets the session's search path to this schema only. It replaces Redshift's default `'$user', public`.

parameter

`unload_role`strrequired

IAM role Redshift writes the exported files with.

Set it to the role's ARN, or to `"default"` for the default role of the cluster or the namespace. See Step 2 of [AWS Setup Instructions](#publisher-aws-setup-instructions).

parameter

`cluster_identifier`stroptional

Provisioned cluster identifier.

Required for a provisioned cluster. Not used for a serverless workgroup.

parameter

`db_user`stroptional

Database user the session signs in as.

Required for a provisioned cluster. Not used for a serverless workgroup, where the database user is the IAM identity's own.

parameter

`entity_whitelist`list\[str\]optional

A YAML list of regular expressions.

It must be a YAML list, not a comma-separated string. Tabsdata checks that it is a list of valid regular expressions, but it has no effect yet. Leave it out.

parameter

`conn_cfg`dictoptional

Settings for the Redshift driver and the S3 client, by key prefix.

See [Library settings](#library-settings).

### Library settings

`conn_cfg` passes settings to the libraries the connector uses. Each key is forwarded, without its prefix, to the library the prefix names:

-   `redshift_connector.<name>` goes to `redshift_connector.connect`, for example `sslmode`, `application_name` or `timeout`.
-   `boto3.<name>` goes to the S3 client, for example `endpoint_url`.
-   `botocore.<name>` goes to the client's `botocore.config.Config`, for example `retries`, `connect_timeout` or `proxies`.

##### Refused keys

-   A key with another prefix, or none, is refused (`REDSHIFT_13`).
-   A key the connector sets itself is refused (`REDSHIFT_14`), such as the host, the database, the access key, the region or `max_prepared_statements`.

##### Timeouts

Timeouts are set here, and only here. The function config has none.

-   Without `redshift_connector.timeout`, each login may take 60 seconds and is tried up to 3 times. A statement may run for as long as it needs.
-   With `redshift_connector.timeout`, its value, in seconds, limits every wait on the connection, the statements included. Set it higher than the longest query takes to export.

Library settings example

conn-redshift-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.redshift:RedshiftSrcConn
spec:
  host: 'warehouse.abc123.us-east-1.redshift.amazonaws.com'
  database: 'analytics'
  credentials:
    kind: awsAccessSecretKeyCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:AwsAccessSecretKey
    spec:
      access_key_id: 'secret:example-access-key'
      secret_access_key: 'secret:example-secret-key'
  staging:
    kind: redshiftS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.redshift:S3Location
    spec:
      bucket: 'acme-staging'
      region: 'us-east-1'
      base_path: '/redshift-in'
  unload_role: 'arn:aws:iam::123456789012:role/redshift-unload'
  cluster_identifier: 'warehouse'
  db_user: 'reader'
  conn_cfg:
    redshift_connector.timeout: 600
    redshift_connector.sslmode: 'verify-full'
    redshift_connector.application_name: 'tabsdata'
    boto3.endpoint_url: 'https://s3.us-east-1.amazonaws.com'
    botocore.retries:
      max_attempts: 10
      mode: 'adaptive'
    botocore.connect_timeout: 10
    botocore.proxies:
      https: 'proxy.example.com:3128'
```

### Publisher function

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TransactionCtx, publisher
from tabsdatak.conn.redshift import RedshiftSrc


@publisher(
    source=RedshiftSrc(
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

SQL queries the publisher runs against Redshift, as a list of `SELECT` statements. See [Queries](#queries).

parameter

`transactional_read`booloptionaldefault: False

Whether every query of a run runs in one transaction. See [Transactions](#transactions).

parameter

`initial_values`dictoptional

First-run values of the named parameters in `queries`, written `:name`. See [Named parameters](#named-parameters).

parameter

dictoptional

Additional source configuration.

An unknown key fails registration with `REDSHIFT_33`.

parameter

`redshift.logging_level`intoptionaldefault: logging.ERROR

Log level of the connector and the driver in the function's log.

parameter

`tabsdata.src_metadata.drop`booloptionaldefault: False

When `True`, the table does not get the `@td.sql.query` and `@td.sql.initial_values` columns (see [Query results](#query-results)).

### Publisher Read Behavior

#### Queries

Each element in `queries` represents one source slot and maps by position to an argument of the publisher function.

##### Query format

-   Each query is a `SELECT` statement. Redshift runs it with `UNLOAD` to export the result.
-   A query can start with `WITH` and can end with `LIMIT`.
-   A trailing `;` is accepted.

Query format example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.redshift import RedshiftSrc


@publisher(
    source=RedshiftSrc(
        queries=[
            "WITH big_orders AS (SELECT * FROM sales.orders WHERE amount > 100)"
            " SELECT * FROM big_orders LIMIT 1000;",
        ],
    ),
    output_tables=["big_orders"],
)
def publish_orders(big_orders: TableFrameSpec) -> TableFrameSpec:
    return big_orders
```

##### Table names

-   A table name without a schema uses the connection's `schema`. The source sets the session's search path to it.

Table names example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.redshift import RedshiftSrc


# Connection: schema: 'sales'
@publisher(
    source=RedshiftSrc(
        queries=[
            "SELECT * FROM sales.orders",  # schema in the name
            "SELECT * FROM customers",     # schema from the connection
        ],
    ),
    output_tables=["orders", "customers"],
)
def publish_orders(orders: TableFrameSpec, customers: TableFrameSpec):
    return orders, customers
```

##### Types to convert

`UNLOAD` cannot write some Redshift types to Parquet. A query that returns one of them fails:

-   `TIME`, `TIMETZ`: use `col::VARCHAR`.
-   `VARBYTE`: use `TO_HEX(col)`.
-   `GEOMETRY`: use `ST_AsText(col)`.

Types to convert example

publish\_events.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.redshift import RedshiftSrc


@publisher(
    source=RedshiftSrc(
        queries=[
            "SELECT id, start_time::VARCHAR AS start_time,"
            " TO_HEX(payload) AS payload, ST_AsText(shape) AS shape FROM sales.events",
        ],
    ),
    output_tables=["events"],
)
def publish_events(events: TableFrameSpec) -> TableFrameSpec:
    return events
```

##### Row order

-   `UNLOAD` writes in parallel. Row order is not kept.
-   A query's `ORDER BY` does not order the rows the function gets.

Row order example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.redshift import RedshiftSrc


@publisher(
    source=RedshiftSrc(
        queries=["SELECT * FROM sales.orders"],
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders.sort("id")
```

#### Transactions

`transactional_read` decides whether the queries of a run read one snapshot of the database.

-   `True`: every query of a run runs in one transaction. All the queries read the same snapshot of the database. Use it when the queries read related tables, for example orders and their lines.
-   `False` (the default): each query reads the database as it is when that query runs.

Transactional read example

publish\_orders.py

```python
from tabsdatak.api import publisher
from tabsdatak.conn.redshift import RedshiftSrc


@publisher(
    source=RedshiftSrc(
        queries=[
            "SELECT * FROM sales.orders",
            "SELECT * FROM sales.order_lines",
        ],
        transactional_read=True,
    ),
    output_tables=["orders", "order_lines"],
)
def publish_orders(orders, order_lines):
    return orders, order_lines
```

#### Named parameters

A query names a parameter as `:name`. `initial_values` sets each parameter's first-run value.

##### Values between runs

-   On the first run, each parameter takes its value from `initial_values`.
-   On later runs, each parameter takes the value the publisher stored with `ctx.set_attr(name, value)`.

##### Rules

-   Every parameter a query names must have a value in `initial_values`, except `:td_snapshot_time`. If one is missing, registration fails with `SQL_COMMON_13`.
-   Parameters bind values such as IDs, timestamps and strings, not identifiers. Schema, table and column names have to be written into the query.

Parameter values example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.redshift import RedshiftSrc


@publisher(
    source=RedshiftSrc(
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

-   `::` (a cast, as in `x::int`) is not a parameter.
-   To write a literal `:name` in a query, escape it as `\:name`. This applies inside a string literal as well as anywhere else.

Writing parameters example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.redshift import RedshiftSrc


@publisher(
    source=RedshiftSrc(
        queries=[
            # :last_id is a parameter. id::VARCHAR is a cast, not a parameter.
            "SELECT id::VARCHAR AS id FROM sales.orders WHERE id > :last_id",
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

##### How values are written

`UNLOAD` takes its query as text, with no parameters. The source writes each value into the query as a literal of its type:

| Python value | Written as |
| --- | --- |
| `bool` | `TRUE` or `FALSE` |
| `int` | the number |
| `float` | the number |
| `str` | `FROM_VARBYTE(FROM_HEX('<hex of its UTF-8 bytes>'), 'utf8')` |
| `:td_snapshot_time` | `CAST('<UTC time>+00' AS TIMESTAMPTZ)` |

A string is written as the hex of its UTF-8 bytes. Quotes, backslashes and comment markers in it stay part of the value.

A timestamp watermark is stored as a string. Convert it in the query, for example `WHERE updated_at > CAST(:since AS TIMESTAMP)`.

Timestamp watermark example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TransactionCtx, publisher
from tabsdatak.conn.redshift import RedshiftSrc


@publisher(
    source=RedshiftSrc(
        queries=["SELECT * FROM sales.orders WHERE updated_at > CAST(:since AS TIMESTAMP)"],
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
from tabsdatak.conn.redshift import RedshiftSrc


@publisher(
    source=RedshiftSrc(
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

-   Redshift's `SYSDATE`, read once when the run starts.
-   Every query of the run that names it gets the same value.
-   It cannot be set in `initial_values` (`SQL_COMMON_12`).

##### With and without `transactional_read`

Redshift has no time travel. `:td_snapshot_time` cannot make a query read the data as of a past time.

-   With `transactional_read=True`, the queries already read one snapshot. `:td_snapshot_time` is the time that snapshot's transaction started. It can be recorded, or used to bound a column.
-   Without it, `:td_snapshot_time` gives the queries one upper bound. With a column that records when a row arrived, the queries of a run read the same rows. Rows that arrive while the run exports are left to the next run.

td\_snapshot\_time example

publish\_orders.py

```python
@publisher(
    source=RedshiftSrc(
        queries=[
            "SELECT * FROM sales.orders"
            " WHERE id > :last_id AND created_at <= :td_snapshot_time",
            "SELECT * FROM sales.order_lines WHERE created_at <= :td_snapshot_time",
        ],
        initial_values={"last_id": 0},
    ),
    output_tables=["orders", "order_lines"],
)
def publish_orders(orders, order_lines, ctx):
    ...
```

#### Query results

Each entry in `queries` produces one source slot. The slots map by position to the arguments of the publisher function, and then to `output_tables`.

##### Tables

-   A query that returns rows gives the function a table with the columns and types of its result.
-   A query that returns no rows gives the function an empty table with the result's columns and types.
-   On an empty table, code like `orders.max_for("id")` returns `None`.

##### Empty results

-   `UNLOAD` writes no file for an empty result.
-   To read the column types, the source runs the query once more, joined to a single row. Each empty result costs one more query run.

##### Metadata columns

Every table carries two metadata columns:

-   `@td.sql.query`: the text of the query that produced it.
-   `@td.sql.initial_values`: the parameter values the query ran with, as JSON, including `td_snapshot_time` when the query names it.

`src_cfg={"tabsdata.src_metadata.drop": True}` leaves them out.

Metadata columns example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.redshift import RedshiftSrc


@publisher(
    source=RedshiftSrc(
        queries=["SELECT * FROM sales.orders"],
        src_cfg={"tabsdata.src_metadata.drop": True},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

##### Type mapping

| Redshift | Tabsdata |
| --- | --- |
| `SMALLINT`, `INTEGER`, `BIGINT` | `Int16`, `Int32`, `Int64` |
| `REAL`, `DOUBLE PRECISION` | `Float32`, `Float64` |
| `DECIMAL(p, s)` | `Decimal(p, s)` |
| `BOOLEAN` | `Boolean` |
| `CHAR`, `VARCHAR` | `String` |
| `DATE` | `Date` |
| `TIMESTAMP` | `Datetime` (nanoseconds, no time zone) |
| `TIMESTAMPTZ` | `Datetime` (nanoseconds, no time zone) |
| `SUPER` | `Binary` (the JSON text); use `JSON_SERIALIZE(col)` to get a `String` |
| `TIME`, `TIMETZ` | the query fails; use `col::VARCHAR` |
| `VARBYTE` | the query fails; use `TO_HEX(col)` |
| `GEOMETRY` | the query fails; use `ST_AsText(col)` |

### Operational notes

##### Export

-   A run exports every query before the function gets any table.
-   The publisher reads the staged files, not live query results.
-   Tabsdata reads each staged file where it is, in the staging bucket, without copying it to the run's working directory.

##### Staging folders

-   Each publisher has a folder of its own, `<base_path>/<function id>/`.
-   Each run exports into a folder of its own under it, with a `<n>/` folder per query. `<n>` is the query's position in `queries`.
-   Redshift writes one or more files per query.
-   A Redshift subscriber also stages in a folder named by its function id. Function ids are unique. Several publishers and subscribers can share a `base_path`.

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

##### Region checks

-   Before it exports anything, the source checks that the endpoint's region and the bucket's region match the staging `region` (`REDSHIFT_21`, `REDSHIFT_20`).

## Errors

Tabsdata does not contact Redshift or S3 when the collection is created. Connection, permission and query errors appear when the function runs:

| Code | When |
| --- | --- |
| `REDSHIFT_32` | The connection definition is invalid (collection create or update), for example an `unload_role` that is not an IAM role ARN or `default`. |
| `REDSHIFT_13`, `REDSHIFT_14` | A `conn_cfg` key names no library, or a value the connector sets itself. |
| `REDSHIFT_33` | The `RedshiftSrc` is invalid (function registration). |
| `SQL_COMMON_12` | `initial_values` names `td_snapshot_time`. |
| `SQL_COMMON_13` | A query names a parameter that `initial_values` gives no value for. |
| `SQL_COMMON_14` | A stored parameter value is not a string, a finite number or a boolean (for example, a value set with `ctx.set_attr` to `None` or a list). |
| `REDSHIFT_11` | A provisioned cluster without `cluster_identifier` or `db_user`. |
| `REDSHIFT_20`, `REDSHIFT_21` | The bucket, or the endpoint, is not in the staging region. |
| `REDSHIFT_5` | Redshift cannot be reached, rejects the credentials, or the connection is lost. |
| `REDSHIFT_34` | Redshift could not run query `n` or unload its result. The message names the query's position; the cause carries Redshift's error, such as a syntax error, a missing grant, an `UNLOAD` refused by the role, or a type Parquet cannot hold. |
| `REDSHIFT_35` | Tabsdata could not list, read or delete the staged files. |
