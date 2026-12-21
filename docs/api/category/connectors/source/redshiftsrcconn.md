# RedshiftSrcConn

> Amazon Redshift connection used by `RedshiftSrc`, to a provisioned cluster or a serverless workgroup.

Source: https://docs.tabsdata.com/api/category/connectors/source/redshiftsrcconn

class

```python
class RedshiftSrcConn(
    host: HostSpec,
    port: PortSpec = '5439',
    database: IdentifierSpec,
    credentials: CredentialsSpec,
    staging: S3Location,
    schema: IdentifierSpec = 'public',
    unload_role: CopyRoleSpec,
    cluster_identifier: StrOrSecretSpec | None = None,
    db_user: StrOrSecretSpec | None = None,
    entity_whitelist: EntityWhitelistSpec | None = None,
    conn_cfg: CfgSpec | None = None,
)
```

Bases: [Conn](https://docs.tabsdata.com/api/category/spi/spi/conn)

**Categories:** source

Amazon Redshift connection used by [`RedshiftSrc`](https://docs.tabsdata.com/api/category/connectors/source/redshiftsrc), to a provisioned cluster or a serverless workgroup.

Registered on a collection; the runtime resolves it and hands it to the plugin at run time. Each string field accepts a plain string or a [`Secret`](https://docs.tabsdata.com/api/category/connectors/credentials/secret).

The fields of [`RedshiftDestConn`](https://docs.tabsdata.com/api/category/connectors/destination/redshiftdestconn), with `unload_role` in place of `copy_role`; a distinct class, so source and destination connections cannot be used in place of one another. The session logs in with temporary database credentials that the driver requests from AWS with `credentials`, so no database password is kept. The same access key reads and deletes the staged files.

A host ending in `.redshift-serverless.amazonaws.com` is a serverless workgroup, and any other a provisioned cluster. A workgroup behind a custom domain name or a VPC endpoint says so in `conn_cfg={"redshift_connector.is_serverless": True}`, with `redshift_connector.serverless_work_group` and `redshift_connector.serverless_acct_id` naming it.

## Examples

```python
RedshiftSrcConn(
    host="warehouse.abc123.us-east-1.redshift.amazonaws.com",
    database="analytics",
    credentials=AwsAccessSecretKey(
        access_key_id=Secret("key"),
        secret_access_key=Secret("secret"),
    ),
    cluster_identifier="warehouse",
    db_user="reader",
    staging=S3Location(
        bucket="staging-bucket",
        region="us-east-1",
        base_path="/redshift-in",
    ),
    unload_role="arn:aws:iam::123456789012:role/redshift-unload",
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

The database to connect to, which the queries read. It must already exist.

parameter

`credentials`[CredentialsSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.CredentialsSpec) ([AwsAccessSecretKey](https://docs.tabsdata.com/api/category/connectors/credentials/awsaccesssecretkey))

The access key of the IAM identity the temporary database credentials are requested with, and the staged files are read and deleted with.

parameter

`staging`[S3Location](https://docs.tabsdata.com/api/category/connectors/destination/s3location-redshift)

The `S3Location` where Redshift exports each query's result. Each publisher exports into a folder of its own, `<base_path>/<function id>/`, and each run into a folder of its own under it, one `<n>/` folder per query. A run empties the publisher's folder before it exports, and deletes its own once it has read the files; nothing else under `base_path` is touched.

parameter

`schema`[IdentifierSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.IdentifierSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

The schema of the session's search path, for table names without one (a Redshift identifier). Defaults to `"public"`.

parameter

`unload_role`[CopyRoleSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.CopyRoleSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

The IAM role Redshift writes the exported files with: its ARN, or `"default"` for the default role of the cluster or namespace.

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

Optional connector-config dict (see [`CfgSpec`](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec)), forwarded as `RedshiftDestConn.conn_cfg` is: `redshift_connector.<name>` to `redshift_connector.connect`, `boto3.<name>` to the S3 client and `botocore.<name>` to its `botocore.config.Config`.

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
