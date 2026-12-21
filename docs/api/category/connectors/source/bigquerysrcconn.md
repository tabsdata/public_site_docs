# BigQuerySrcConn

> BigQuery connection used by `BigQuerySrc`.

Source: https://docs.tabsdata.com/api/category/connectors/source/bigquerysrcconn

class

```python
class BigQuerySrcConn(
    staging: GCSLocation,
    credentials: CredentialsSpec,
    project: ProjectSpec | None = None,
    dataset: DatasetSpec | None = None,
    entity_whitelist: EntityWhitelistSpec | None = None,
    conn_cfg: CfgSpec | None = None,
)
```

Bases: [Conn](https://docs.tabsdata.com/api/category/spi/spi/conn)

**Categories:** source

BigQuery connection used by [`BigQuerySrc`](https://docs.tabsdata.com/api/category/connectors/source/bigquerysrc).

Registered on a collection; the runtime resolves it and hands it to the plugin at run time. Each string field accepts a plain string or a [`Secret`](https://docs.tabsdata.com/api/category/connectors/credentials/secret).

Field-identical to [`BigQueryDestConn`](https://docs.tabsdata.com/api/category/connectors/destination/bigquerydestconn) but a distinct class; source and destination connections are separate types and cannot be used in place of one another.

## Parameters

parameter

`staging`[GCSLocation](https://docs.tabsdata.com/api/category/connectors/destination/gcslocation-bigquery)

A `GCSLocation` where BigQuery exports each query's result as parquet, with `EXPORT DATA`. Each publisher exports into a folder of its own, `<base_path>/<function id>/`, and each run into a folder of its own under it, one `<n>/` folder per query. A run empties the publisher's folder before it exports, and deletes its own once it has read the files; nothing else under `base_path` is touched. The bucket must be in a location BigQuery can export the dataset's data to: the dataset's region, or any region of its multi-region.

parameter

`credentials`[CredentialsSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-bigquery#tabsdatak.conn.bigquery.CredentialsSpec) ([GCPJson](https://docs.tabsdata.com/api/category/connectors/credentials/gcpjson))

GCP service-account JSON credentials ([`GCPJson`](https://docs.tabsdata.com/api/category/connectors/credentials/gcpjson)).

parameter

`project`[ProjectSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-bigquery#tabsdatak.conn.bigquery.ProjectSpec) | None ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret) | None)

Optional GCP project id the queries run in and bill to, and the default project of their table names; the service account's own project when left out (6-30 characters, lowercase letters, digits and hyphens, starting with a letter, ending alphanumeric). Required when `dataset` is set.

parameter

`dataset`[DatasetSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-bigquery#tabsdatak.conn.bigquery.DatasetSpec) | None ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret) | None)

Optional default dataset id, for table names without one (1-1024 characters, letters, digits and underscores).

parameter

`entity_whitelist`[EntityWhitelistSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.EntityWhitelistSpec) | None ([list](https://docs.python.org/3/library/stdtypes.html#list)\[[str](https://docs.python.org/3/library/stdtypes.html#str)\] | None)

Optional list of regex patterns narrowing which tables the connector considers; `None` (the default) filters nothing.

parameter

`conn_cfg`[CfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict) | None)

Optional connector-config dict (see [`CfgSpec`](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec)): keyword arguments of `google.cloud.bigquery.Client`, named as they are, without a prefix (`location`, `client_options`, `default_job_creation_mode`, ...).

## Methods

method

`validate`

```python
def validate()
```

Cross-field validation: `dataset` requires `project`.

Called by the framework; raises [`BigQueryValidateException`](https://docs.tabsdata.com/api/category/errors/error/bigqueryvalidateexception).

method

`endpoints`

```python
def endpoints() -> set[str]
```
