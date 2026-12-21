# GCSLocation

> GCS staging area for `BigQuerySrc` and `BigQueryDest`.

Source: https://docs.tabsdata.com/api/category/connectors/destination/gcslocation-bigquery

class

```python
class GCSLocation(
    bucket: GCSBucketSpec,
    credentials: GCPJson,
    base_path: CloudRelativePathSpec = '/',
    cfg: CfgSpec | None = None,
)
```

Bases: [CloudLocation](https://docs.tabsdata.com/api/category/connectors/destination/cloudlocation-bigquery)

**Categories:** destination, source

GCS staging area for [`BigQuerySrc`](https://docs.tabsdata.com/api/category/connectors/source/bigquerysrc) and [`BigQueryDest`](https://docs.tabsdata.com/api/category/connectors/destination/bigquerydest).

The destination writes parquet here, then runs a `load_table_from_uri` load job against BigQuery referencing the object. The source has BigQuery export each query's result here with `EXPORT DATA`, then reads it.

## Parameters

parameter

`bucket`[GCSBucketSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.GCSBucketSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

A valid GCS bucket name.

parameter

`credentials`[GCPJson](https://docs.tabsdata.com/api/category/connectors/credentials/gcpjson)

GCP service-account JSON credentials.

parameter

`base_path`[CloudRelativePathSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CloudRelativePathSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

Object-key prefix from the bucket root; starts with `/`, has no trailing `/` and no empty segments (`//`) (the leading `/` is trimmed when forming the key). Defaults to `/`.

parameter

`cfg`[CfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict) | None)

Optional config dict; its `obstore.*` keys configure the object store parquet is staged through (a custom endpoint, `allow_http`, ...). Other keys are ignored.
