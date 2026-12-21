# RedshiftDestConn

> Amazon Redshift connection, to a provisioned cluster or a serverless workgroup.

Source: https://docs.tabsdata.com/api/category/connectors/destination/redshiftdestconn

class

```python
class RedshiftDestConn(
    host: HostSpec,
    port: PortSpec = '5439',
    database: IdentifierSpec,
    credentials: CredentialsSpec,
    staging: S3Location,
    schema: IdentifierSpec = 'public',
    copy_role: CopyRoleSpec,
    cluster_identifier: StrOrSecretSpec | None = None,
    db_user: StrOrSecretSpec | None = None,
    entity_whitelist: EntityWhitelistSpec | None = None,
    conn_cfg: CfgSpec | None = None,
)
```

Bases: [Conn](https://docs.tabsdata.com/api/category/spi/spi/conn)

**Categories:** destination

Amazon Redshift connection, to a provisioned cluster or a serverless workgroup.

Registered on a collection; the runtime resolves it and hands it to the plugin at run time. Each string field accepts a plain string or a [`Secret`](https://docs.tabsdata.com/api/category/connectors/credentials/secret).

The session logs in with temporary database credentials that the driver requests from AWS with `credentials`, so no database password is kept. The same access key stages the files in S3.

A host ending in `.redshift-serverless.amazonaws.com` is a serverless workgroup, and any other a provisioned cluster. A workgroup behind a custom domain name or a VPC endpoint says so in `conn_cfg={"redshift_connector.is_serverless": True}`, with `redshift_connector.serverless_work_group` and `redshift_connector.serverless_acct_id` naming it.

## Examples

A provisioned cluster, named with its identifier and the database user to log in as:

```python
RedshiftDestConn(
    host="warehouse.abc123.us-east-1.redshift.amazonaws.com",
    database="analytics",
    credentials=AwsAccessSecretKey(
        access_key_id=Secret("key"),
        secret_access_key=Secret("secret"),
    ),
    cluster_identifier="warehouse",
    db_user="loader",
    staging=S3Location(
        bucket="staging-bucket",
        region="us-east-1",
        base_path="/tabsdata",
    ),
    copy_role="arn:aws:iam::123456789012:role/redshift-copy",
    conn_cfg={
        "redshift_connector.timeout": 30,
        "botocore.retries": {"max_attempts": 10, "mode": "adaptive"},
    },
)
```

A serverless workgroup, which takes neither:

```python
RedshiftDestConn(
    host="wg.123456789012.us-east-1.redshift-serverless.amazonaws.com",
    database="analytics",
    credentials=AwsAccessSecretKey(
        access_key_id=Secret("key"),
        secret_access_key=Secret("secret"),
    ),
    staging=S3Location(bucket="staging-bucket", region="us-east-1"),
    copy_role="default",
)
```

## Parameters

parameter

`host`[HostSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.HostSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

The endpoint of the cluster or workgroup.

parameter

`port`[PortSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.PortSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

The port, 1-65535. Defaults to `"5439"`.

parameter

`database`[IdentifierSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.IdentifierSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

The database to connect to, which is the one written to. It must already exist.

parameter

`credentials`[CredentialsSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.CredentialsSpec) ([AwsAccessSecretKey](https://docs.tabsdata.com/api/category/connectors/credentials/awsaccesssecretkey))

The access key of the IAM identity the temporary database credentials are requested with, and the files are staged with.

parameter

`staging`[S3Location](https://docs.tabsdata.com/api/category/connectors/destination/s3location-redshift)

The `S3Location` where parquet is staged before it is loaded. Each subscriber stages in a folder of its own, `<base_path>/<function id>/`, and each write in a folder of its own under it, the files of a table as `<transaction id>_<n>_<part>.parquet` beside a `<transaction id>_<n>.manifest` listing them. A write empties the subscriber's folder before it stages, and deletes its own when it ends; nothing else under `base_path` is touched.

parameter

`schema`[IdentifierSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.IdentifierSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

The schema of a table named without one (a Redshift identifier). Defaults to `"public"`. It must already exist.

parameter

`copy_role`[CopyRoleSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.CopyRoleSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

The IAM role Redshift reads the staged files with: its ARN, or `"default"` for the default role of the cluster or namespace.

parameter

`cluster_identifier`[StrOrSecretSpec](https://docs.tabsdata.com/api/category/connectors/credentials/strorsecretspec) | None ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret) | None)

The identifier of the cluster. Required for a provisioned cluster; not used for a serverless workgroup.

parameter

`db_user`[StrOrSecretSpec](https://docs.tabsdata.com/api/category/connectors/credentials/strorsecretspec) | None ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret) | None)

The database user the session logs in as. Required for a provisioned cluster; not used for a serverless workgroup, where the database user is the IAM identity's.

parameter

`entity_whitelist`[EntityWhitelistSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.EntityWhitelistSpec) | None ([list](https://docs.python.org/3/library/stdtypes.html#list)\[[str](https://docs.python.org/3/library/stdtypes.html#str)\] | None)

Optional list of regex patterns narrowing which tables the connector considers; `None` (the default) filters nothing.

parameter

`conn_cfg`[CfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict) | None)

Optional connector-config dict (see [`CfgSpec`](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec)). A key is forwarded, without its prefix, to the library the prefix names: `redshift_connector.<name>` is a keyword of `redshift_connector.connect` (`timeout`, `sslmode`, `tcp_keepalive`, `application_name`, `session_token`, `is_serverless`, ...); `boto3.<name>` a keyword of the S3 client (`endpoint_url`, `verify`, `aws_session_token`, ...); and `botocore.<name>` a keyword of the client's `botocore.config.Config` (`retries`, `connect_timeout`, `read_timeout`, `max_pool_connections`, `proxies`, ...). A key with any other prefix, or one the connector sets itself (from the fields above, and `redshift_connector.max_prepared_statements`), is refused. Without a `redshift_connector.timeout`, a login that gets no answer in 60 seconds is tried again, up to three times, and a statement has no limit; with one, it limits every wait for an answer, a statement's included.

## Methods

method

`validate`

```python
def validate()
```

Cross-field validation: every `conn_cfg` key names a library and no value the connector sets.

Called by the framework; raises [`RedshiftValidateException`](https://docs.tabsdata.com/api/category/errors/error/redshiftvalidateexception).

method

`endpoints`

```python
def endpoints() -> set[str]
```
