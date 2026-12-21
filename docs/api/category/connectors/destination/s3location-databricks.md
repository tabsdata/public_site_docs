# S3Location

> S3 staging area for `DatabricksSrc` and `DatabricksDest`.

Source: https://docs.tabsdata.com/api/category/connectors/destination/s3location-databricks

class

```python
class S3Location(
    bucket: S3BucketSpec,
    region: AwsRegionSpec,
    credentials: AwsAccessSecretKey,
    base_path: CloudRelativePathSpec = '/',
    cfg: CfgSpec | None = None,
)
```

Bases: [CloudLocation](https://docs.tabsdata.com/api/category/connectors/destination/cloudlocation-databricks)

**Categories:** destination, source

S3 staging area for [`DatabricksSrc`](https://docs.tabsdata.com/api/category/connectors/source/databrickssrc) and [`DatabricksDest`](https://docs.tabsdata.com/api/category/connectors/destination/databricksdest).

The volume's storage location is `s3://<bucket>/<base_path>`, or a folder above it. The destination lands parquet in the bucket, then has Databricks read it in the volume. The source has Databricks write each query's result in the volume, then reads it in the bucket.

## Parameters

parameter

`bucket`[S3BucketSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.S3BucketSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

A valid S3 bucket name.

parameter

`region`[AwsRegionSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.AwsRegionSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

A valid AWS region, e.g. `us-east-1`.

parameter

`credentials`[AwsAccessSecretKey](https://docs.tabsdata.com/api/category/connectors/credentials/awsaccesssecretkey)

AWS access-key / secret-key credentials (Tabsdata's own access).

parameter

`base_path`[CloudRelativePathSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CloudRelativePathSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

Object-key prefix from the bucket root; starts with `/`, has no trailing `/` and no empty segments (`//`) (the leading `/` is trimmed when forming the key). Defaults to `/`.

parameter

`cfg`[CfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict) | None)

Optional config dict; its `obstore.*` keys configure the store parquet is staged through. An endpoint key is refused: Databricks reaches the bucket at AWS's own endpoint.
