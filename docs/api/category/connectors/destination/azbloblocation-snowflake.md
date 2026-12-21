# AzBlobLocation

> Azure Blob staging area for `SnowflakeSrc` and `SnowflakeDest`.

Source: https://docs.tabsdata.com/api/category/connectors/destination/azbloblocation-snowflake

class

```python
class AzBlobLocation(
    container: AzContainerSpec,
    credentials: AzureAccountKey,
    base_path: CloudRelativePathSpec = '/',
    storage_integration: IdentifierSpec | None = None,
    cfg: CfgSpec | None = None,
)
```

Bases: [CloudLocation](https://docs.tabsdata.com/api/category/connectors/destination/cloudlocation-snowflake)

**Categories:** destination, source

Azure Blob staging area for [`SnowflakeSrc`](https://docs.tabsdata.com/api/category/connectors/source/snowflakesrc) and [`SnowflakeDest`](https://docs.tabsdata.com/api/category/connectors/destination/snowflakedest).

The destination uploads parquet to the container, then has Snowflake load it through an external stage over `azure://<account>.blob.core.windows.net/<container>/<base_path>/`. The source has Snowflake export each query's result through that stage, then reads it in the container.

## Parameters

parameter

`container`[AzContainerSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.AzContainerSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

A valid Azure Blob container name.

parameter

`credentials`[AzureAccountKey](https://docs.tabsdata.com/api/category/connectors/credentials/azureaccountkey)

Azure storage account name / key credentials. Tabsdata stages the parquet with them. Unless `storage_integration` is set, Snowflake is given a SAS token signed with the key, for the container only, that expires a day later; the key itself is never sent to Snowflake.

parameter

`base_path`[CloudRelativePathSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CloudRelativePathSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

Blob-name prefix from the container root; starts with `/`, has no trailing `/` and no empty segments (`//`) (the leading `/` is trimmed when forming the blob name). Defaults to `/`.

parameter

`storage_integration`[IdentifierSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-snowflake#tabsdatak.conn.snowflake.IdentifierSpec) | None ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret) | None)

Optional name of a Snowflake storage integration allowed on the location. Snowflake then reaches the container through it, and no SAS token is made.

parameter

`cfg`[CfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict) | None)

Optional config dict; its `obstore.*` keys configure the store parquet is staged through. An endpoint key is refused: Snowflake reaches the account at Azure's own endpoint.
