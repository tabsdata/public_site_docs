# GCSLocation

> GCS staging area for `DatabricksSrc` and `DatabricksDest`.

Source: https://docs.tabsdata.com/api/category/connectors/destination/gcslocation-databricks

class

```python
class GCSLocation(
    bucket: GCSBucketSpec,
    credentials: GCPJson,
    base_path: CloudRelativePathSpec = '/',
    cfg: CfgSpec | None = None,
)
```

Bases: [CloudLocation](https://docs.tabsdata.com/api/category/connectors/destination/cloudlocation-databricks)

**Categories:** destination, source

GCS staging area for [`DatabricksSrc`](https://docs.tabsdata.com/api/category/connectors/source/databrickssrc) and [`DatabricksDest`](https://docs.tabsdata.com/api/category/connectors/destination/databricksdest).

The volume's storage location is `gs://<bucket>/<base_path>`, or a folder above it. The destination lands parquet in the bucket, then has Databricks read it in the volume. The source has Databricks write each query's result in the volume, then reads it in the bucket.

## Parameters

parameter

`bucket`[GCSBucketSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.GCSBucketSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

A valid GCS bucket name.

parameter

`credentials`[GCPJson](https://docs.tabsdata.com/api/category/connectors/credentials/gcpjson)

GCP service-account JSON credentials (Tabsdata's own access).

parameter

`base_path`[CloudRelativePathSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CloudRelativePathSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

Object-key prefix from the bucket root; starts with `/`, has no trailing `/` and no empty segments (`//`) (the leading `/` is trimmed when forming the key). Defaults to `/`.

parameter

`cfg`[CfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict) | None)

Optional config dict; its `obstore.*` keys configure the store parquet is staged through. An endpoint key is refused: Databricks reaches the bucket at Google's own endpoint.
