# Amazon Redshift Destination

> Reference for the Tabsdata Amazon Redshift connector.

Source: https://docs.tabsdata.com/developer/guide/destinations/redshift

Use the `RedshiftDest` connector to write data from a Tabsdata table into Amazon Redshift.

The `RedshiftDest` connector stages your Tabsdata tables as Parquet files in an Amazon S3 bucket. Redshift then loads the staged files into your Redshift tables with `COPY`.

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.redshift import RedshiftDest

@subscriber(
    destination=RedshiftDest(
        tables=["orders"],
        if_table_exists="append",
        schema_evolution="strict",
    ),
    input_tables=["orders"],
)
def write_orders(orders):
    return orders
```

## Prerequisites

-   Access to AWS IAM.
-   A Redshift provisioned cluster or Serverless workgroup.
-   A Redshift database and schema (Tabsdata can create new Redshift tables if they don't exist but cannot create databases or schemas).

## Step 1: Choose your deployment

The Redshift connector can be used for both Serverless workgroups and provisioned clusters. A host ending in `.redshift-serverless.amazonaws.com` is considered a Serverless workgroup. Any other host is treated as a provisioned cluster.

Select your deployment type before proceeding to ensure correct setup instructions.

I'm using a

## Step 2: Complete AWS Configuration

Before building in Tabsdata, several configuration steps need to be completed within AWS. This includes the following steps:

1.  **IAM identity:** the AWS user for the connection requires s3 read and write permissions.
2.  **IAM role:** the AWS role attached to the cluster or namespace requires s3 read permissions to `COPY` staged Parquet files into Redshift tables
3.  **Database user:** the Redshift user for the connection requires permissions to run SQL

Please use the following instructions below to do so.

AWS Setup Instructions

### Step 1: Create an IAM user

The connector uses a single AWS access key ID and AWS secret access key for connecting to Redshift and the S3 staging bucket. Create an IAM user with the minimal following policy:

-   Provisioned cluster
-   Serverless

-   `redshift:GetClusterCredentials` on the database user and the database
-   `s3:PutObject` and `s3:DeleteObject` on the objects under the staging path
-   `s3:ListBucket` on the staging bucket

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
      "Action": ["s3:PutObject", "s3:DeleteObject"],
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
-   `s3:PutObject` and `s3:DeleteObject` on the objects under the staging path
-   `s3:ListBucket` on the staging bucket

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
      "Action": ["s3:PutObject", "s3:DeleteObject"],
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

An IAM role is required for Redshift to `COPY` data from the S3 staging bucket into Redshift. The role must be attached to the cluster or to the Serverless namespace. The AWS managed policy `AmazonS3ReadOnlyAccess` is required, which allows:

-   `s3:ListBucket` on the staging bucket
-   `s3:GetObject` on the objects under the staging path

The following JSON is a template. Replace each value in angle brackets, such as `<BUCKET>`, with your own data.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {"Effect": "Allow", "Action": "s3:ListBucket", "Resource": "arn:aws:s3:::<BUCKET>"},
    {"Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::<BUCKET>/<BASE_PATH>/*"}
  ]
}
```

Note the role ARN for now. It goes into your connection's `copy_role` field.

### Step 3: Create the database user

-   Provisioned cluster
-   Serverless

The database user is the Redshift user that runs SQL against Redshift, such as `CREATE`, `COPY` and `MERGE`. Create a new user in Redshift, or use an existing one.

Note the user name for now. It goes into your connection's `db_user` field.

Serverless workgroups automatically create the database user `IAM:<IAM user name>` on first connection. No action required.

## Step 3: Redshift Connection Setup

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
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type redshift-bulk-out --file conn-redshift.yaml
    ```
    
2.  Edit the file with your Redshift details and credentials. Fill in the following fields:
    
    -   `host`: endpoint of the cluster or Serverless workgroup
    -   `database`: database the connector writes into
    -   `credentials`: `access_key_id` and `secret_access_key` from [AWS Setup Instructions](#subscriber-aws-setup-instructions)
    -   `staging`: `bucket` and `region` of the S3 staging bucket
    -   `copy_role`: ARN of the role from [AWS Setup Instructions](#subscriber-aws-setup-instructions)
    -   `cluster_identifier` and `db_user`, if using a provisioned cluster only. See [AWS Setup Instructions](#subscriber-aws-setup-instructions).
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-redshift.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name redshift_out --conn-file conn-redshift.yaml
    
    # update an existing collection
    tdk collection update --name redshift_out --conn-file conn-redshift.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name redshift_out --conn-file conn-redshift.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   `tdk connection validate` checks YAML syntax only. The connector does not connect to Redshift or S3 when the collection is created. Connection errors surface when the subscriber runs.

## Step 4: Redshift Subscriber Setup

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
    

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your Redshift Connection:
    
    ```bash
    tdk fn register --coll redshift_out --path write_orders.py::write_orders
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
2.  Build a Tabsdata subscriber that uses the Redshift connector and the connection created in the previous step to write into Redshift.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Redshift Connection

conn-redshift.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.redshift:RedshiftDestConn
spec:
  host: 'warehouse.abc123.us-east-1.redshift.amazonaws.com'
  port: '5439'
  database: 'analytics'
  credentials:
    kind: awsAccessSecretKeyCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:AwsAccessSecretKey
    spec:
      access_key_id: 'secret:AWS_ACCESS_KEY_ID'
      secret_access_key: 'secret:AWS_SECRET_ACCESS_KEY'
  staging:
    kind: redshiftS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.redshift:S3Location
    spec:
      bucket: 'acme-stage'
      region: 'us-east-1'
      base_path: '/tabsdata'
  schema: 'public'
  copy_role: 'arn:aws:iam::123456789012:role/redshift-copy'
  cluster_identifier: 'warehouse'
  db_user: 'loader'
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

AWS access key ID and secret access key.

parameter

S3Locationrequired

S3 location used as the Parquet staging area for `COPY`.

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

IAM role Redshift reads the staged files with. See [AWS Setup Instructions](#subscriber-aws-setup-instructions).

parameter

`cluster_identifier`stroptional

Provisioned cluster identifier. Required when using a provisioned cluster.

parameter

`db_user`stroptional

Database user the session signs in as. Required when using a provisioned cluster.

parameter

`entity_whitelist`list\[str\]optional

A YAML list of regular expressions that whitelist the Redshift tables Tabsdata has access to (currently not live).

parameter

`conn_cfg`dictoptional

Settings for the libraries the connector uses. See [Library settings](#library-settings).

### Credentials

The connector uses a single AWS access key ID and AWS secret access key for connecting to RedShift and the S3 staging bucket. Fill in the following fields under `credentials`:

-   `access_key_id`: the AWS access key ID from [AWS Setup Instructions](#subscriber-aws-setup-instructions)
-   `secret_access_key`: the AWS secret access key from [AWS Setup Instructions](#subscriber-aws-setup-instructions)

Access key example

conn-redshift.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.redshift:RedshiftDestConn
spec:
  host: 'warehouse.abc123.us-east-1.redshift.amazonaws.com'
  port: '5439'
  database: 'analytics'
  credentials:
    kind: awsAccessSecretKeyCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:AwsAccessSecretKey
    spec:
      access_key_id: 'secret:AWS_ACCESS_KEY_ID'
      secret_access_key: 'secret:AWS_SECRET_ACCESS_KEY'
  staging:
    kind: redshiftS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.redshift:S3Location
    spec:
      bucket: 'acme-stage'
      region: 'us-east-1'
      base_path: '/tabsdata'
  schema: 'public'
  copy_role: 'arn:aws:iam::123456789012:role/redshift-copy'
  cluster_identifier: 'warehouse'
  db_user: 'loader'
```

To set a temporary AWS session token on top of the access key, fill in the following fields under `conn_cfg`. Both fields take the same session token. See [AWS Setup Instructions](#subscriber-aws-setup-instructions).

-   `redshift_connector.session_token`
-   `boto3.aws_session_token`

Session token example

conn-redshift.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.redshift:RedshiftDestConn
spec:
  host: 'warehouse.abc123.us-east-1.redshift.amazonaws.com'
  port: '5439'
  database: 'analytics'
  credentials:
    kind: awsAccessSecretKeyCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:AwsAccessSecretKey
    spec:
      access_key_id: 'secret:AWS_ACCESS_KEY_ID'
      secret_access_key: 'secret:AWS_SECRET_ACCESS_KEY'
  staging:
    kind: redshiftS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.redshift:S3Location
    spec:
      bucket: 'acme-stage'
      region: 'us-east-1'
      base_path: '/tabsdata'
  schema: 'public'
  copy_role: 'arn:aws:iam::123456789012:role/redshift-copy'
  cluster_identifier: 'warehouse'
  db_user: 'loader'
  conn_cfg:
    redshift_connector.session_token: '<session-token>'
    boto3.aws_session_token: '<session-token>'
```

### Provisioned cluster or Serverless workgroup

The Redshift connector can be used for both serverless workgroups and provisioned clusters. A host ending in `.redshift-serverless.amazonaws.com` is considered a Serverless workgroup. Any other host is treated as a provisioned cluster.

If using a provisioned cluster, fill in the following additional fields:

-   `cluster_identifier`: identifier of the cluster
-   `db_user`: the user name from [AWS Setup Instructions](#subscriber-aws-setup-instructions)

Provisioned cluster example

conn-redshift.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.redshift:RedshiftDestConn
spec:
  host: 'warehouse.abc123.us-east-1.redshift.amazonaws.com'
  port: '5439'
  database: 'analytics'
  credentials:
    kind: awsAccessSecretKeyCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:AwsAccessSecretKey
    spec:
      access_key_id: 'secret:AWS_ACCESS_KEY_ID'
      secret_access_key: 'secret:AWS_SECRET_ACCESS_KEY'
  staging:
    kind: redshiftS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.redshift:S3Location
    spec:
      bucket: 'acme-stage'
      region: 'us-east-1'
      base_path: '/tabsdata'
  schema: 'public'
  copy_role: 'arn:aws:iam::123456789012:role/redshift-copy'
  cluster_identifier: 'warehouse'
  db_user: 'loader'
```

The host does not end in `.redshift-serverless.amazonaws.com`. The connector treats it as a provisioned cluster. It signs in to the cluster `warehouse` as the database user `loader`.

For a Serverless workgroup behind a custom domain name or a VPC endpoint, mark the connection as Serverless in `conn_cfg`. Fill in the following fields under `conn_cfg`:

-   `redshift_connector.is_serverless`: `true`
-   `redshift_connector.serverless_work_group`: name of the workgroup
-   `redshift_connector.serverless_acct_id`: AWS account ID of the workgroup

Serverless workgroup example

conn-redshift.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.redshift:RedshiftDestConn
spec:
  host: 'redshift.acme.example.com'
  port: '5439'
  database: 'analytics'
  credentials:
    kind: awsAccessSecretKeyCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:AwsAccessSecretKey
    spec:
      access_key_id: 'secret:AWS_ACCESS_KEY_ID'
      secret_access_key: 'secret:AWS_SECRET_ACCESS_KEY'
  staging:
    kind: redshiftS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.redshift:S3Location
    spec:
      bucket: 'acme-stage'
      region: 'us-east-1'
      base_path: '/tabsdata'
  schema: 'public'
  copy_role: 'arn:aws:iam::123456789012:role/redshift-copy'
  conn_cfg:
    redshift_connector.is_serverless: true
    redshift_connector.serverless_work_group: my-workgroup
    redshift_connector.serverless_acct_id: '123456789012'
```

The host is a custom domain name. `redshift_connector.is_serverless` marks the connection as Serverless. The other two keys name the workgroup and the AWS account it belongs to. `cluster_identifier` and `db_user` are left out.

### Library settings

`conn_cfg` allows further configuration for the libraries used by the connector. `redshift_connector.` goes to the Redshift driver's `connect`. `boto3.` goes to the S3 client. `botocore.` goes to the S3 client's `Config`.

Library settings example

conn-redshift.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.redshift:RedshiftDestConn
spec:
  host: 'redshift.acme.example.com'
  port: '5439'
  database: 'analytics'
  credentials:
    kind: awsAccessSecretKeyCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:AwsAccessSecretKey
    spec:
      access_key_id: 'secret:AWS_ACCESS_KEY_ID'
      secret_access_key: 'secret:AWS_SECRET_ACCESS_KEY'
  staging:
    kind: redshiftS3Location
    apiVersion: '1.0'
    type: tabsdatak.conn.redshift:S3Location
    spec:
      bucket: 'acme-stage'
      region: 'us-east-1'
      base_path: '/tabsdata'
  schema: 'public'
  copy_role: 'arn:aws:iam::123456789012:role/redshift-copy'
  conn_cfg:
    redshift_connector.timeout: 30
    redshift_connector.sslmode: 'verify-full'
    redshift_connector.tcp_keepalive: true
    redshift_connector.application_name: 'tabsdata'
    redshift_connector.session_token: '<session-token>'
    redshift_connector.is_serverless: true
    redshift_connector.serverless_work_group: 'my-workgroup'
    redshift_connector.serverless_acct_id: '123456789012'
    boto3.endpoint_url: 'https://s3.us-east-1.amazonaws.com'
    boto3.verify: true
    boto3.aws_session_token: '<session-token>'
    botocore.retries:
      max_attempts: 10
      mode: 'adaptive'
    botocore.connect_timeout: 10
    botocore.read_timeout: 60
    botocore.max_pool_connections: 10
    botocore.proxies:
      https: 'proxy.example.com:3128'
```

| Key | Type | Description |
| --- | --- | --- |
| `redshift_connector.timeout` | `int` | Seconds before a connection attempt to Redshift times out. |
| `redshift_connector.sslmode` | `str` | How the driver verifies the server's SSL certificate: `verify-ca` or `verify-full`. |
| `redshift_connector.tcp_keepalive` | `bool` | Whether the driver sends TCP keepalive packets on the connection. |
| `redshift_connector.application_name` | `str` | Application name the session reports to Redshift. |
| `redshift_connector.session_token` | `str` | Session token for temporary AWS credentials. Set it together with `boto3.aws_session_token`. |
| `redshift_connector.is_serverless` | `bool` | Marks the connection as a Serverless workgroup. |
| `redshift_connector.serverless_work_group` | `str` | Name of the Serverless workgroup. |
| `redshift_connector.serverless_acct_id` | `str` | AWS account ID of the Serverless workgroup. |
| `boto3.endpoint_url` | `str` | S3 endpoint to use instead of the default AWS endpoint. |
| `boto3.verify` | `bool` or `str` | Whether the S3 client verifies SSL certificates, or the path of a CA bundle to verify them with. |
| `boto3.aws_session_token` | `str` | Session token for temporary AWS credentials. Set it together with `redshift_connector.session_token`. |
| `botocore.retries` | `dict` | Retry settings for S3 requests, such as `max_attempts` and `mode`. |
| `botocore.connect_timeout` | `int` or `float` | Seconds to wait for a connection to S3. |
| `botocore.read_timeout` | `int` or `float` | Seconds to wait for a response from S3. |
| `botocore.max_pool_connections` | `int` | Maximum number of connections in the S3 client's connection pool. |
| `botocore.proxies` | `dict` | Proxy servers by protocol, such as `{'https': 'proxy.example.com:3128'}`. |

### Subscriber function

write\_orders.py

```python
import logging

from tabsdatak.api import subscriber
from tabsdatak.conn.redshift import RedshiftDest

@subscriber(
    destination=RedshiftDest(
        tables=["orders"],
        if_table_exists="append",
        schema_evolution="strict",
        transactional=True,
        dest_cfg={
            "redshift.logging_level": logging.INFO,
            "redshift.staging_file_mb": 256,
            "redshift.case_sensitive_identifiers": False,
            "redshift.merge_mode": "redshift",
        },
    ),
    input_tables=["orders"],
)
def write_orders(orders):
    return orders
```

### Subscriber parameters

parameter

`tables`list\[str\]required

Redshift destination tables. Can be passed as a raw table name (`customers`) or prefixed with schema (`[schema].customers`). Table names default to the `schema` config provided for the Redshift connection unless a schema is prefixed in the function. Destination tables positionally match `input_tables`. See [Table and column names](#table-and-column-names).

parameter

`if_table_exists`stroptional

Subscriber write mode if the Redshift table already exists.

Options

-   `"append"`defaultAdds rows.
-   `"replace"`Deletes the Redshift table's rows and loads the new ones.
-   `"merge"`Applies inserts, updates, and deletes by key. Needs `merge_cfg`. See [Merge Configuration](#merge-configuration).

parameter

`schema_evolution`stroptional

Write behavior when the Tabsdata table and Redshift table schemas differ. See [Schema evolution](#schema-evolution).

Options

-   `"strict"`defaultRefuses new columns.
-   `"update"`Adds new columns to the Redshift table.

parameter

list\[MergeCfg\]optional

Required parameter for `if_table_exists="merge"`. Defines the primary key and operation column for the Tabsdata table. See [Merge Configuration](#merge-configuration) for more info.

parameter

`merge_cfg.on`list\[str\]required

Primary key columns that rows are matched by. Each column must exist in both the Tabsdata table and the Redshift table.

parameter

`merge_cfg.op_column`strrequired

Column holding each row's operation marker. This column is Tabsdata-only and is omitted in the Redshift table.

Options

-   `i``Insert`. Inserts the row if its key does not exist in the Redshift table.
-   `u``Update`. Updates the row matching its key.
-   `d``Delete`. Deletes the row matching its key.
-   `l``Load`. Reloads the Redshift table from the rows that follow.
-   `t``Truncate`. Empties the current Redshift table.

parameter

`watermark_column`stroptional

Enables retry tolerance to avoid duplicate writes to Redshift tables. Defines the column in the Redshift table that stores the Tabsdata transaction ID for each written row. If the Redshift table already contains that transaction ID when the function runs, Tabsdata skips the write. Tabsdata adds this column to the Redshift table even if `schema_evolution` is set to `"strict"`. This option is unavailable in `"replace"` mode.

parameter

`transactional`booloptional

Defines whether the subscriber is executed as a single transaction. See [Transactions](#transactions).

Options

-   `True`defaultEntire function is executed as one transaction. Failure rolls back Redshift state to before function run.
-   `False`Function is executed over multiple transactions.

parameter

dictoptional

Additional Redshift configuration. See [Destination settings](#destination-settings).

parameter

`redshift.logging_level`intoptionaldefault: logging.ERROR

Logging level of the connector and of the Redshift driver.

parameter

`redshift.staging_file_mb`intoptionaldefault: 100

Size in megabytes, from 1 to 1024, at which a staged Parquet file is closed.

parameter

`redshift.case_sensitive_identifiers`booloptionaldefault: False

Whether table and column names keep their case. See [Table and column names](#table-and-column-names).

parameter

`redshift.merge_mode`stroptionaldefault: "redshift"

How a merge writes inserts and updates. See [Merge mode](#merge-mode).

Options

-   `"redshift"`defaultRuns one `MERGE` statement.
-   `"sql"`Runs an `UPDATE` and an `INSERT`.

### Destination settings

Additional configuration settings can be passed into the `dest_cfg` parameter

Destination settings example

write\_orders.py

```python
import logging

from tabsdatak.api import subscriber
from tabsdatak.conn.redshift import RedshiftDest

@subscriber(
    destination=RedshiftDest(
        tables=["orders"],
        dest_cfg={
            "redshift.logging_level": logging.INFO,
            "redshift.staging_file_mb": 256,
            "redshift.case_sensitive_identifiers": False,
            "redshift.merge_mode": "redshift",
        },
    ),
    input_tables=["orders"],
)
def write_orders(orders):
    return orders
```

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `redshift.logging_level` | `int` | `logging.ERROR` | Logging level of the connector and of the Redshift driver. |
| `redshift.staging_file_mb` | `int` | `100` | Size in megabytes, from 1 to 1024, at which a staged Parquet file is closed. Redshift loads a table's files in parallel. Several files load faster than one large file. |
| `redshift.case_sensitive_identifiers` | `bool` | `False` | Whether table and column names keep their case. See [Table and column names](#table-and-column-names). |
| `redshift.merge_mode` | `str` | `"redshift"` | How a merge writes inserts and updates: `"redshift"` or `"sql"`. See [Merge mode](#merge-mode). |

### Subscriber Write Behavior

The `if_table_exists` argument controls how Tabsdata writes to an existing Redshift table.

-   `"append"` (default) adds rows to the existing table.
-   `"replace"` empties the existing table, then writes the incoming rows.
-   `"merge"` inserts, updates, deletes, loads, or truncates each row based on the value in an `op_column`. 

If the destination table doesn't exist when the subscriber runs, Tabsdata creates the table using the schema of the incoming TableFrame. Tabsdata makes all columns nullable, does not declare a primary key, declares no distribution keys nor sort keys. text columns are created as `VARCHAR(65535)`.

To configure keys, encodings, narrower columns or constraints, create the Redshift table manually before the subscriber's first run.

During runtime, the subscriber stages each Tabsdata table as Parquet files in the configured S3 staging bucket. Redshift's `COPY` command then loads the staged data into Redshift. Both the staging write and the `COPY` must succeed for the subscriber run to succeed.

Within S3, several subscribers can share one `base_path` defined in the connection, however each subscriber stages its files in a dedicated S3 folder `<base_path>/<function id>/`. In the folder, a table's files are named `<transaction id>_<n>_<part>.parquet` and `<transaction id>_<n>.manifest` for manifest files. Before and after every write, the staging folder is emptied of any existing files.

A Redshift subscriber can pass a `Tableframe` or `None` as output. Passing `None` implies no data has changed and leaves its Redshift table untouched. Passing an empty `Tableframe` during `append` write modes also leaves the Redshift table untouched. However, passing an empty `Tableframe` during `replace` write modes empties the Redshift table.

Redshift can abort a transaction during a conflict with another writer. In this scenario, Tabsdata fails the run and does not retry it automatically.

#### Table and column names

A table name passed into the `tables` parameter has at most two parts, the schema and table (`sales.orders`). The database name is pulled from the connection and must not be passed into the function code (`db.sales.orders` will throw an error). If a schema is not provided (`orders`) within the function, the schema defined within the Redshift connection is used instead.

Redshift accepts unquoted table names only if they contain letters, digits, `_`, `$`, and start with a letter or `_`. Table names that do not meet this criteria must be provided in double quotes. (`"my table"`)

Quoted table names example

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.redshift import RedshiftDest

@subscriber(
    destination=RedshiftDest(
        tables=['"my table"', '"my-schema"."order"'],
    ),
    input_tables=["orders", "order_lines"],
)
def write_orders(orders, order_lines):
    return orders, order_lines
```

`my table` has a space. `my-schema` has a hyphen. `order` is a reserved word. The single quotes are Python's. The double quotes are passed through to Redshift.

By default, Redshift lower-cases every table and column name (`Orders`, `orders` and `"ORDERS"` all refer to the same `orders` table).

Setting `redshift.case_sensitive_identifiers` to `True` allows a column, double-quoted table, or schema to retain its case (unquoted table names are still lower-cased). On every write, Tabsdata uses the value of `redshift.case_sensitive_identifiers`, `False` if it is not passed, to override Redshift's default configuration for the session.

warning

It is not recommended to change `redshift.case_sensitive_identifiers` on an existing destination as this can cause previously matched columns between Redshift and Tabsdata to no longer match.

#### Transactions

A single Tabsdata subscriber can run multiple statements within Redshift during a session. The `transactional` parameter allows configuring whether all statements in a Redshift session are run as a single transaction.

With `transactional=True`, the default setting, the entire subscriber runs in a single transaction. If a subscriber fails part way, any edits in Redshift are rolled back.

With `transactional=False`, each statement in Redshift commits as it runs. A failure in the subscriber will not rollback any changes made prior to the failure.

Transactions example

write\_tables.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.redshift import RedshiftDest

@subscriber(
    destination=RedshiftDest(
        tables=["orders", "customers"],
        transactional=False,
    ),
    input_tables=["orders", "customers"],
)
def write_tables(orders, customers):
    return orders, customers
```

If `orders` loads and commits, then the `customers` load fails, the run fails. Redshift keeps the new `orders` rows. A rerun appends `orders` again, which duplicates those rows unless `watermark_column` is set. With `transactional=True`, the failed `customers` load rolls back `orders` too.

#### Merge Configuration

`if_table_exists="merge"` can be used to apply inserts, updates, deletes, loads, and truncates row by row when subscribing a Tabsdata Table. Merge mode requires an additional `merge_cfg` argument, which specifies the primary key column used to match rows (`on`) and the column that tells Tabsdata which operation to apply to each row (`op_column`). If multiple tables are being subscribed `merge_cfg` requires a `MergeCfg` object for each table in `tables`. `merge_cfg` can only be passed in `merge` write mode. Passing it with any other `if_table_exists` mode will cause a subscriber failure.

Merge configuration example

```python
from tabsdatak.api import subscriber, TableFrameSpec
from tabsdatak.conn.redshift import MergeCfg, RedshiftDest

@subscriber(
    destination=RedshiftDest(
        tables=["orders", "customers"],
        if_table_exists="merge",
        merge_cfg=[
            MergeCfg(on=["order_id"], op_column="op"),
            MergeCfg(on=["customer_id"], op_column="op"),
        ],
    ),
    input_tables=["capture/order_changes", "capture/customer_changes"],
)
def load_changes(order_changes: TableFrameSpec, customer_changes: TableFrameSpec):
    return order_changes, customer_changes
```

When completing a merge operation, Tabsdata first writes the data to a temporary Redshift table, runs Redshift's native `MERGE` statement to apply the changes to the target table, then drops the temporary table.

A merge uses the column provided for the `on` argument in `merge_cfg` as the primary key for the table, ignoring any existing table constraints within Redshift (Redshift does not enforce primary key or unique constraints).

If a merge also needs to support schema changes, an additional `schema_evolution="update"` argument needs to be passed. See [Schema evolution](#schema-evolution).

Merge with schema evolution example

```python
from tabsdatak.api import subscriber, TableFrameSpec
from tabsdatak.conn.redshift import MergeCfg, RedshiftDest

@subscriber(
    destination=RedshiftDest(
        tables=["orders"],
        if_table_exists="merge",
        merge_cfg=[MergeCfg(on=["order_id"], op_column="op")],
        schema_evolution="update",
    ),
    input_tables=["capture/order_changes"],
)
def load_orders(changes: TableFrameSpec) -> TableFrameSpec:
    return changes
```

##### Merge mode

Redshift's native `MERGE` cannot tell an insert from an update, meaning an insert for an existing row is run as an update rather than being skipped. An update for a missing row is run as an insert. The `redshift.merge_mode` key of `dest_cfg` decides how a merge writes the rows marked `i` and `u` in these scenarios:

| Row operation | Row in table | `"redshift"` | `"sql"` |
| --- | --- | --- | --- |
| `i` | No | Inserted | Inserted |
| `i` | Yes | Updated | Skipped |
| `u` | Yes | Updated | Updated |
| `u` | No | Inserted | Skipped |

`"redshift"` mode runs one `MERGE` statement while `"sql"` mode runs an `UPDATE` and an `INSERT` instead. `sql` mode is intended to behave like a merge on Snowflake, BigQuery or Databricks where improper inserts or updates are skipped. However, `redshift` mode is recommended by AWS.

Merge mode example

```python
from tabsdatak.api import subscriber, TableFrameSpec
from tabsdatak.conn.redshift import MergeCfg, RedshiftDest

@subscriber(
    destination=RedshiftDest(
        tables=["orders"],
        if_table_exists="merge",
        merge_cfg=[MergeCfg(on=["order_id"], op_column="op")],
        dest_cfg={"redshift.merge_mode": "sql"},
    ),
    input_tables=["capture/order_changes"],
)
def load_orders(changes: TableFrameSpec) -> TableFrameSpec:
    return changes
```

#### Schema evolution

The `schema_evolution` parameter decides write behavior when the Tabsdata Table and Redshift Table schemas diverge:

-   `"strict"` mode fails the function run if the Tabsdata Table has a column the Redshift Table lacks. The exception is the `watermark_column` parameter, which creates a new Redshift Table column that stamps the Tabsdata transaction ID for the row.
-   `"update"` adds new columns.

When schemas between a Tabsdata Table and Redshift Table diverge, schema evolution only adds or widens columns. Tabsdata never drops, modifies, or narrows columns within the Redshift Table. The only exception is `VARCHAR` columns, which may be widened.

If a Tabsdata Table column has a wider type than the Redshift Table column, (a 64-bit integer written into an `INTEGER` column), Tabsdata will not immediately fail the run as long as all values within the Tabsdata Table column fit the Redshift Table column width.

If `transactional=True` is set, Tabsdata will roll back schema changes to a Redshift table if a subscriber fails during execution. The only exception to this rule is if a `VARCHAR` column is lengthened, as redshift does not allow widening columns within a write transaction. If a `VARCHAR` column is lengthened during a subscriber run that fails, the column stays lengthened.

#### Data types Conversion

Below are how Tabsdata converts column types from Tabsdata Tables over to Redshift Tables.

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
