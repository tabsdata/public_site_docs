# ClickHouseDestConn

> ClickHouse connection.

Source: https://docs.tabsdata.com/api/category/connectors/destination/clickhousedestconn

class

```python
class ClickHouseDestConn(
    host: HostSpec,
    port: PortSpec = '8123',
    credentials: CredentialsSpec,
    staging: CloudLocation,
    database: DatabaseSpec = 'default',
    secure: BoolSpec = 'false',
    entity_whitelist: EntityWhitelistSpec | None = None,
    conn_cfg: CfgSpec | None = None,
)
```

Bases: [Conn](https://docs.tabsdata.com/api/category/spi/spi/conn)

**Categories:** destination

ClickHouse connection.

Registered on a collection; the runtime resolves it and hands it to the plugin at run time. Each string field accepts a plain string or a [`Secret`](https://docs.tabsdata.com/api/category/connectors/credentials/secret).

## Parameters

parameter

`host`[HostSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.HostSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

A DNS host name or IPv4 literal for the ClickHouse server.

parameter

`port`[PortSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.PortSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

The HTTP(S) port, 1-65535. Defaults to `"8123"`.

parameter

`credentials`[CredentialsSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-clickhouse#tabsdatak.conn.clickhouse.CredentialsSpec) ([UserPassword](https://docs.tabsdata.com/api/category/connectors/credentials/userpassword))

[`UserPassword`](https://docs.tabsdata.com/api/category/connectors/credentials/userpassword) (user + password).

parameter

`staging`[CloudLocation](https://docs.tabsdata.com/api/category/connectors/destination/cloudlocation-clickhouse)

A `CloudLocation` (`S3Location` / `AzBlobLocation` / `GCSLocation`) where parquet is staged before ingest. Each subscriber stages in a folder of its own, `<base_path>/<function id>/`, and each write in a folder of its own under it, one `<transaction id>_<n>.parquet` per table. A write empties the subscriber's folder before it stages, and deletes its own when it ends; nothing else under `base_path` is touched.

parameter

`database`[DatabaseSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-clickhouse#tabsdatak.conn.clickhouse.DatabaseSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

The default database (a ClickHouse identifier: a letter or underscore, then letters, digits and underscores). Defaults to `"default"`. It must already exist: the connector does not create databases.

parameter

`secure`[BoolSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.BoolSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

`true` for HTTPS, `false` for HTTP (boolean as text). Defaults to `"false"`.

parameter

`entity_whitelist`[EntityWhitelistSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.EntityWhitelistSpec) | None ([list](https://docs.python.org/3/library/stdtypes.html#list)\[[str](https://docs.python.org/3/library/stdtypes.html#str)\] | None)

Optional list of regex patterns narrowing which tables the connector considers; `None` (the default) filters nothing.

parameter

`conn_cfg`[CfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict) | None)

Optional connector-config dict (see [`CfgSpec`](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec)). A key is forwarded, without its prefix, to the library the prefix names: `clickhouse_connect.<name>` is a keyword of `clickhouse_connect.get_client` (`connect_timeout`, `send_receive_timeout`, `settings`, `verify`, `ca_cert`, `https_proxy`, ...). A key with any other prefix, or one the connector sets itself (from the fields above), is refused.

## Methods

method

`validate`

```python
def validate()
```

Field validation: every `conn_cfg` key names a setting the connector does not set itself.

Called by the framework; raises [`ClickHouseValidateException`](https://docs.tabsdata.com/api/category/errors/error/clickhousevalidateexception).

method

`endpoints`

```python
def endpoints() -> set[str]
```
