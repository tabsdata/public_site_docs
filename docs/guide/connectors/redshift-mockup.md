# Amazon Redshift (mockup)

> Set up the Tabsdata Amazon Redshift connector.

Source: https://docs.tabsdata.com/guide/connectors/redshift-mockup

Use the `RedshiftDest` connector to write data from a Tabsdata table into Amazon Redshift.

The Redshift connector is a write-only connector. It stages your Tabsdata tables as Parquet files in an Amazon S3 bucket. Redshift then loads the staged files into your Redshift tables with `COPY`.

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

For how a subscriber writes into Redshift tables, see [Redshift Write Behavior](https://docs.tabsdata.com/guide/connectors/redshift-mockup-behavior).

## Prerequisites

-   Access to AWS IAM to create a user, a policy and a role.
-   A Redshift provisioned cluster or Serverless workgroup whose endpoint is reachable from Tabsdata.
-   The Redshift database and schema already exist. Tabsdata can create new Redshift tables if they don't exist but cannot create databases or schemas.
-   For a provisioned cluster, access to create a database user in Redshift.

## Step 1: Choose your deployment

The Redshift connector can be used for both Serverless workgroups and provisioned clusters. A host ending in `.redshift-serverless.amazonaws.com` is considered a Serverless workgroup. Any other host is treated as a provisioned cluster.

Select your deployment type before proceeding to ensure correct setup instructions.

I'm using a

## Step 2: Complete AWS Setup Instructions

Before building in Tabsdata, several configuration steps need to be completed within AWS. This includes the following steps:

1.  **IAM identity:** the AWS user or role behind the AWS secret access key.
2.  **IAM role:** Required for `COPY` of parquet files from the staging S3 bucket to Redshift tables.
3.  **Database user:** the Redshift user that runs SQL against RedShift.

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

## Step 3: Create a Tabsdata Connection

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
    

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type redshift-bulk-out --file conn-redshift.yaml
    ```
    
2.  Fill in the following fields:
    
    -   `host`: endpoint of the cluster or Serverless workgroup
    -   `database`: database the connector writes into
    -   `credentials`: `access_key_id` and `secret_access_key` from [AWS Setup Instructions](#aws-setup-instructions)
    -   `staging`: `bucket`, `region` and `base_path` of the S3 staging bucket
    -   `copy_role`: the role ARN from [AWS Setup Instructions](#aws-setup-instructions)
    -   `cluster_identifier` and `db_user`, for a provisioned cluster only. `db_user` is the user name from [AWS Setup Instructions](#aws-setup-instructions).
    
    The other fields are optional. See [Connection parameters](#connection-parameters) for every field and its default.
    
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
    

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a key, run `tdk collection update --name redshift_out --conn-file conn-redshift.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   `tdk connection validate` checks YAML syntax only. The connector does not connect to Redshift or S3 when the collection is created. Connection errors surface when the subscriber runs.

### Credentials

The connector uses a single AWS access key ID and AWS secret access key for connecting to RedShift and the S3 staging bucket. Fill in the following fields under `credentials`:

-   `access_key_id`: the AWS access key ID from [IAM Identity Setup](#aws-setup-instructions)
-   `secret_access_key`: the AWS secret access key from [IAM Identity Setup](#aws-setup-instructions)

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

To set a temporary AWS session token on top of the access key, fill in the following fields under `conn_cfg`. Both fields take the same session token. See [Permissions](#aws-setup-instructions).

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

-   Provisioned cluster
-   Serverless

If using a provisioned cluster, fill in the following additional fields:

-   `cluster_identifier`: identifier of the cluster
-   `db_user`: the user name from [Database User Setup](#aws-setup-instructions)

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

No other fields are needed when the host ends in `.redshift-serverless.amazonaws.com`.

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

IAM role Redshift reads the staged files with. See [IAM Role Setup](#aws-setup-instructions).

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

## Step 4: Write and register the subscriber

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
    

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your Redshift Connection:
    
    ```bash
    tdk fn register --coll redshift_out --path write_orders.py::write_orders
    ```
    

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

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
| `redshift.case_sensitive_identifiers` | `bool` | `False` | Whether table and column names keep their case. See [Table and column names](https://docs.tabsdata.com/guide/connectors/redshift-mockup-behavior#table-and-column-names). |
| `redshift.merge_mode` | `str` | `"redshift"` | How a merge writes inserts and updates: `"redshift"` or `"sql"`. See [Merge mode](https://docs.tabsdata.com/guide/connectors/redshift-mockup-behavior#merge-mode). |

### Subscriber parameters

parameter

`tables`list\[str\]required

Redshift destination tables. Can be passed as a raw table name (`customers`) or prefixed with schema (`[schema].customers`). Table names default to the `schema` config provided for the Redshift connection unless a schema is prefixed in the function. Destination tables positionally match `input_tables`. See [Table and column names](https://docs.tabsdata.com/guide/connectors/redshift-mockup-behavior#table-and-column-names).

parameter

`if_table_exists`stroptional

Subscriber write mode if the Redshift table already exists.

Options

-   `"append"`defaultAdds rows.
-   `"replace"`Deletes the Redshift table's rows and loads the new ones.
-   `"merge"`Applies inserts, updates, and deletes by key. Needs `merge_cfg`. See [Merge Configuration](https://docs.tabsdata.com/guide/connectors/redshift-mockup-behavior#merge-configuration).

parameter

`schema_evolution`stroptional

Write behavior when the Tabsdata table and Redshift table schemas differ. See [Schema evolution](https://docs.tabsdata.com/guide/connectors/redshift-mockup-behavior#schema-evolution).

Options

-   `"strict"`defaultRefuses new columns.
-   `"update"`Adds new columns to the Redshift table.

parameter

list\[MergeCfg\]optional

Required parameter for `if_table_exists="merge"`. Defines the primary key and operation column for the Tabsdata table. See [Merge Configuration](https://docs.tabsdata.com/guide/connectors/redshift-mockup-behavior#merge-configuration) for more info.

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

Defines whether the subscriber is executed as a single transaction. See [Transactions](https://docs.tabsdata.com/guide/connectors/redshift-mockup-behavior#transactions).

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

Whether table and column names keep their case. See [Table and column names](https://docs.tabsdata.com/guide/connectors/redshift-mockup-behavior#table-and-column-names).

parameter

`redshift.merge_mode`stroptionaldefault: "redshift"

How a merge writes inserts and updates. See [Merge mode](https://docs.tabsdata.com/guide/connectors/redshift-mockup-behavior#merge-mode).

Options

-   `"redshift"`defaultRuns one `MERGE` statement.
-   `"sql"`Runs an `UPDATE` and an `INSERT`.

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
