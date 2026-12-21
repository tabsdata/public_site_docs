# CloudLocation

> Abstract base for a Snowflake `staging` cloud location.

Source: https://docs.tabsdata.com/api/category/connectors/destination/cloudlocation-snowflake

class

```python
class CloudLocation
```

Bases: `DescriptorBase`, [ABC](https://docs.python.org/3/library/abc.html#abc.ABC)

**Categories:** destination, source

Abstract base for a Snowflake `staging` cloud location.

Concrete forms are `S3Location` / `AzBlobLocation` / `GCSLocation`; set one as `SnowflakeSrcConn.staging`, which needs it, or as `SnowflakeDestConn.staging`, instead of a `stage`.

The connector creates a `TEMPORARY` external stage over the location for the session, which needs `CREATE STAGE` on the schema, and `USAGE` on the storage integration when the location names one.

## Methods

method

`validate`

```python
def validate()
```

Refuse an `obstore.*` key that moves the store elsewhere.

Called by the framework; raises [`SnowflakeValidateException`](https://docs.tabsdata.com/api/category/errors/error/snowflakevalidateexception).
