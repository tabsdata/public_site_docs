# S3Location

> S3 staging area for `RedshiftDest`.

Source: https://docs.tabsdata.com/api/category/connectors/destination/s3location-redshift

class

```python
class S3Location(
    bucket: S3BucketSpec,
    region: AwsRegionSpec,
    base_path: CloudRelativePathSpec = '/',
)
```

Bases: `DescriptorBase`

**Categories:** destination

S3 staging area for [`RedshiftDest`](https://docs.tabsdata.com/api/category/connectors/destination/redshiftdest).

The plugin lands parquet files and a manifest listing them in this bucket, with the connection's own credentials, and Redshift loads the manifest with `COPY`.

## Parameters

parameter

`bucket`[S3BucketSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.S3BucketSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

A valid S3 bucket name.

parameter

`region`[AwsRegionSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.AwsRegionSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

The AWS region of the bucket, e.g. `us-east-1`. It must be the region of the Redshift warehouse too: Redshift loads parquet only from a bucket in its own region. A write checks both before it stages anything.

parameter

`base_path`[CloudRelativePathSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CloudRelativePathSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

Object-key prefix from the bucket root; starts with `/`, has no trailing `/` and no empty segments (`//`) (the leading `/` is trimmed when forming the key). Defaults to `/`.
