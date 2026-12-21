# CloudLocation

> Abstract base for a Databricks `staging` cloud location.

Source: https://docs.tabsdata.com/api/category/connectors/destination/cloudlocation-databricks

class

```python
class CloudLocation
```

Bases: `DescriptorBase`, [ABC](https://docs.python.org/3/library/abc.html#abc.ABC)

**Categories:** destination, source

Abstract base for a Databricks `staging` cloud location.

Concrete forms are `S3Location` / `AzBlobLocation` / `GCSLocation`; set one as `DatabricksSrcConn.staging` or `DatabricksDestConn.staging`, next to the connection's `volume`.

The location is the storage location of the connection's `volume`, an external Unity Catalog Volume, or a folder under it. Databricks reads and writes the staged parquet at its path in the volume, `/Volumes/<catalog>/<schema>/<volume>/...`, with the storage credential of the external location the volume was created on, so the connection's user needs only `READ VOLUME` on the volume, and `WRITE VOLUME` as well for a source. The credentials of the location are the ones Tabsdata writes, reads, lists and deletes the same files with, in the bucket or container. A location that is not in the volume fails the run.

## Methods

method

`validate`

```python
def validate()
```

Refuse an `obstore.*` key that moves the store elsewhere.

Called by the framework; raises [`DatabricksValidateException`](https://docs.tabsdata.com/api/category/errors/error/databricksvalidateexception).
