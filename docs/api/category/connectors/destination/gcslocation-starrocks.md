# GCSLocation

> GCS staging area for `StarRocksSrc` and `StarRocksDest`.

Source: https://docs.tabsdata.com/api/category/connectors/destination/gcslocation-starrocks

class

```python
class GCSLocation(
    bucket: GCSBucketSpec,
    credentials: GCPJson,
    hmac_credentials: GCPHmac,
    base_path: CloudRelativePathSpec = '/',
    cfg: CfgSpec | None = None,
)
```

Bases: [CloudLocation](https://docs.tabsdata.com/api/category/connectors/destination/cloudlocation-starrocks)

**Categories:** destination, source

GCS staging area for [`StarRocksSrc`](https://docs.tabsdata.com/api/category/connectors/source/starrockssrc) and [`StarRocksDest`](https://docs.tabsdata.com/api/category/connectors/destination/starrocksdest).

Carries two credentials, one per code path (mirroring ClickHouse): `credentials` (GCP service-account JSON) is what Tabsdata reads, writes and deletes the staged files with through the native GCS API, while `hmac_credentials` (GCS HMAC keys) let StarRocks' `FILES()` table function read the destination's staged file, and write the source's, through the S3-compatible endpoint (`https://storage.googleapis.com`, the only protocol StarRocks speaks to GCS). Both are required.

## Parameters

parameter

`bucket`[GCSBucketSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.GCSBucketSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

A valid GCS bucket name.

parameter

`credentials`[GCPJson](https://docs.tabsdata.com/api/category/connectors/credentials/gcpjson)

GCP service-account JSON credentials (Tabsdata's own access).

parameter

`hmac_credentials`[GCPHmac](https://docs.tabsdata.com/api/category/connectors/credentials/gcphmac)

GCS HMAC access-key / secret-key credentials (StarRocks' S3-compatible access).

parameter

`base_path`[CloudRelativePathSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CloudRelativePathSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

Object-key prefix from the bucket root; starts with `/`, has no trailing `/` and no empty segments (`//`) (the leading `/` is trimmed when forming the key). Defaults to `/`.

parameter

`cfg`[CfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict) | None)

Optional connector-config dict for the GCS client.
