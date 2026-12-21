# S3Location

> S3 staging area for `ClickHouseSrc` and `ClickHouseDest`.

Source: https://docs.tabsdata.com/api/category/connectors/destination/s3location-clickhouse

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

Bases: [CloudLocation](https://docs.tabsdata.com/api/category/connectors/destination/cloudlocation-clickhouse)

**Categories:** destination, source

S3 staging area for [`ClickHouseSrc`](https://docs.tabsdata.com/api/category/connectors/source/clickhousesrc) and [`ClickHouseDest`](https://docs.tabsdata.com/api/category/connectors/destination/clickhousedest).

The destination lands parquet in this bucket, then references the object via ClickHouse's `s3()` table function to ingest it. The source has ClickHouse write each query's result into the bucket through the same table function, then reads it.

## Parameters

parameter

`bucket`[S3BucketSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.S3BucketSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

A valid S3 bucket name.

parameter

`region`[AwsRegionSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.AwsRegionSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

A valid AWS region, e.g. `us-east-1`.

parameter

`credentials`[AwsAccessSecretKey](https://docs.tabsdata.com/api/category/connectors/credentials/awsaccesssecretkey)

AWS access-key / secret-key credentials.

parameter

`base_path`[CloudRelativePathSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CloudRelativePathSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

Object-key prefix from the bucket root; starts with `/`, has no trailing `/` and no empty segments (`//`) (the leading `/` is trimmed when forming the key). Defaults to `/`.

parameter

`cfg`[CfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict) | None)

Optional config dict; its `obstore.*` keys configure the store parquet is staged through. `obstore.endpoint` (an S3-compatible service) also becomes the address ClickHouse reads and writes the staged file at, path-style unless `obstore.virtual_hosted_style_request` is true.
