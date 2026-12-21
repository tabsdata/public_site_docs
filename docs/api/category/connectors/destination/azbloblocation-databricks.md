# AzBlobLocation

> Azure staging area for `DatabricksSrc` and `DatabricksDest`.

Source: https://docs.tabsdata.com/api/category/connectors/destination/azbloblocation-databricks

class

```python
class AzBlobLocation(
    container: AzContainerSpec,
    credentials: AzureAccountKey,
    base_path: CloudRelativePathSpec = '/',
    cfg: CfgSpec | None = None,
)
```

Bases: [CloudLocation](https://docs.tabsdata.com/api/category/connectors/destination/cloudlocation-databricks)

**Categories:** destination, source

Azure staging area for [`DatabricksSrc`](https://docs.tabsdata.com/api/category/connectors/source/databrickssrc) and [`DatabricksDest`](https://docs.tabsdata.com/api/category/connectors/destination/databricksdest).

The volume's storage location is `abfss://<container>@<account>.dfs.core.windows.net/<base_path>`, or a folder above it, so the storage account is an Azure Data Lake Storage one (hierarchical namespace enabled). The destination uploads parquet to the container, then has Databricks read it in the volume. The source has Databricks write each query's result in the volume, then reads it in the container.

## Parameters

parameter

`container`[AzContainerSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.AzContainerSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

A valid Azure Blob container name.

parameter

`credentials`[AzureAccountKey](https://docs.tabsdata.com/api/category/connectors/credentials/azureaccountkey)

Azure storage account name / key credentials (Tabsdata's own access).

parameter

`base_path`[CloudRelativePathSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CloudRelativePathSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

Blob-name prefix from the container root; starts with `/`, has no trailing `/` and no empty segments (`//`) (the leading `/` is trimmed when forming the blob name). Defaults to `/`.

parameter

`cfg`[CfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict) | None)

Optional config dict; its `obstore.*` keys configure the store parquet is staged through. An endpoint key is refused: Databricks reaches the account at Azure's own endpoint.
