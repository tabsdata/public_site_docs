# AwsGlueDestConn

> AWS Glue Data Catalog connection used by `AwsGlueDest`.

Source: https://docs.tabsdata.com/api/category/connectors/destination/awsgluedestconn

class

```python
class AwsGlueDestConn(
    region: AwsRegionSpec,
    credentials: CredentialsSpec,
    bucket: S3BucketSpec,
    base_path: CloudRelativePathSpec = '/',
    database: DatabaseSpec | None = None,
    catalog_id: CatalogIdSpec | None = None,
    entity_whitelist: EntityWhitelistSpec | None = None,
    conn_cfg: CfgSpec | None = None,
)
```

Bases: [Conn](https://docs.tabsdata.com/api/category/spi/spi/conn)

**Categories:** destination

AWS Glue Data Catalog connection used by [`AwsGlueDest`](https://docs.tabsdata.com/api/category/connectors/destination/awsgluedest).

Registered on a collection; the runtime resolves it and hands it to the plugin at run time. Each string field accepts a plain string or a [`Secret`](https://docs.tabsdata.com/api/category/connectors/credentials/secret).

The tables written through this connection are Apache Iceberg tables registered in the AWS Glue Data Catalog, so they can be queried with Amazon Athena and any other engine that reads the catalog.

## Examples

The connection document registered on a collection, with the credentials read from the environment when it is created:

```python
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.awsglue:AwsGlueDestConn
spec:
  region: 'str:us-east-1'
  credentials:
    kind: awsAccessSecretKeyCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:AwsAccessSecretKey
    spec:
      access_key_id: '$secret:AWS_ACCESS_KEY_ID'
      secret_access_key: '$secret:AWS_SECRET_ACCESS_KEY'
  bucket: 'str:my-lake'
  base_path: 'str:/warehouse'
  database: 'str:sales'
```

## Parameters

parameter

`region`[AwsRegionSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.AwsRegionSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

The AWS region of the Glue Data Catalog and of the bucket, e.g. `us-east-1`.

parameter

`credentials`[CredentialsSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-awsglue#tabsdatak.conn.awsglue.CredentialsSpec) ([AwsAccessSecretKey](https://docs.tabsdata.com/api/category/connectors/credentials/awsaccesssecretkey))

AWS [`AwsAccessSecretKey`](https://docs.tabsdata.com/api/category/connectors/credentials/awsaccesssecretkey) credentials, used for both the Glue Data Catalog and the bucket.

parameter

`bucket`[S3BucketSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.S3BucketSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

The S3 bucket the table files are written to.

parameter

`base_path`[CloudRelativePathSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CloudRelativePathSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

Object-key prefix from the bucket root under which the table files are written; starts with `/`, has no trailing `/` and no empty segments (`//`). A table the destination creates is located at `s3://<bucket><base_path>/<database>/<table>`. Defaults to `/`.

parameter

`database`[DatabaseSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-awsglue#tabsdatak.conn.awsglue.DatabaseSpec) | None ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret) | None)

Optional default Glue database, used by the table names that leave the database out. A Glue database name (1-255 characters, lowercase letters, digits and underscores). The database must already exist.

parameter

`catalog_id`[CatalogIdSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-awsglue#tabsdatak.conn.awsglue.CatalogIdSpec) | None ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret) | None)

Optional id of the Glue Data Catalog: the 12-digit id of the AWS account that owns it. Defaults to the catalog of the account the credentials belong to.

parameter

`entity_whitelist`[EntityWhitelistSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.EntityWhitelistSpec) | None ([list](https://docs.python.org/3/library/stdtypes.html#list)\[[str](https://docs.python.org/3/library/stdtypes.html#str)\] | None)

Optional list of regex patterns narrowing which tables the connector considers; `None` (the default) filters nothing.

parameter

`conn_cfg`[CfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict) | None)

Optional connector-config dict (see [`CfgSpec`](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec)). A key prefixed `obstore.` is forwarded, without the prefix, to the object store client that writes the data files (e.g. `"obstore.endpoint"`). A key prefixed `pyiceberg.` is forwarded, without the prefix, to the Iceberg catalog as one of its properties: `glue.*` and `client.*` properties reach the Glue client (e.g. `"pyiceberg.glue.endpoint"`, `"pyiceberg.glue.max-retries"`), and `s3.*` properties reach the client that writes the Iceberg metadata files (e.g. `"pyiceberg.s3.endpoint"`).

## Methods

method

`endpoints`

```python
def endpoints() -> set[str]
```
