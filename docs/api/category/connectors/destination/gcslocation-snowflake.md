# GCSLocation

> GCS staging area for `SnowflakeSrc` and `SnowflakeDest`.

Source: https://docs.tabsdata.com/api/category/connectors/destination/gcslocation-snowflake

class

```python
class GCSLocation(
    bucket: GCSBucketSpec,
    credentials: GCPJson,
    storage_integration: IdentifierSpec,
    base_path: CloudRelativePathSpec = '/',
    cfg: CfgSpec | None = None,
)
```

Bases: [CloudLocation](https://docs.tabsdata.com/api/category/connectors/destination/cloudlocation-snowflake)

**Categories:** destination, source

GCS staging area for [`SnowflakeSrc`](https://docs.tabsdata.com/api/category/connectors/source/snowflakesrc) and [`SnowflakeDest`](https://docs.tabsdata.com/api/category/connectors/destination/snowflakedest).

The destination lands parquet in this bucket, then has Snowflake load it through an external stage over `gcs://<bucket>/<base_path>/`. The source has Snowflake export each query's result through that stage, then reads it in the bucket.

## Parameters

parameter

`bucket`[GCSBucketSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.GCSBucketSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

A valid GCS bucket name.

parameter

`credentials`[GCPJson](https://docs.tabsdata.com/api/category/connectors/credentials/gcpjson)

GCP service-account JSON credentials (Tabsdata's own access).

parameter

`storage_integration`[IdentifierSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-snowflake#tabsdatak.conn.snowflake.IdentifierSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

The name of a Snowflake storage integration allowed on the location: the only way Snowflake reaches a GCS bucket.

parameter

`base_path`[CloudRelativePathSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CloudRelativePathSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

Object-key prefix from the bucket root; starts with `/`, has no trailing `/` and no empty segments (`//`) (the leading `/` is trimmed when forming the key). Defaults to `/`.

parameter

`cfg`[CfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict) | None)

Optional config dict; its `obstore.*` keys configure the store parquet is staged through. An endpoint key is refused: Snowflake reaches the bucket at Google's own endpoint.
