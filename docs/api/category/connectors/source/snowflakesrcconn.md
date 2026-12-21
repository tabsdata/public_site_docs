# SnowflakeSrcConn

> Snowflake account connection used by `SnowflakeSrc`.

Source: https://docs.tabsdata.com/api/category/connectors/source/snowflakesrcconn

class

```python
class SnowflakeSrcConn(
    account: AccountSpec,
    credentials: CredentialsSpec,
    staging: CloudLocation,
    role: NameSpec | None = None,
    database: NameSpec | None = None,
    schema: NameSpec | None = None,
    warehouse: NameSpec | None = None,
    conn_cfg: CfgSpec | None = None,
)
```

Bases: [Conn](https://docs.tabsdata.com/api/category/spi/spi/conn)

**Categories:** source

Snowflake account connection used by [`SnowflakeSrc`](https://docs.tabsdata.com/api/category/connectors/source/snowflakesrc).

The fields of [`SnowflakeDestConn`](https://docs.tabsdata.com/api/category/connectors/destination/snowflakedestconn) without `stage`, and with `staging` required; a distinct class, so source and destination connections cannot be used in place of one another. The database and schema must already exist.

Registered on a collection; the runtime resolves it and hands it to the plugin at run time. Each string field accepts a plain string or a [`Secret`](https://docs.tabsdata.com/api/category/connectors/credentials/secret). `role` / `database` / `schema` / `warehouse` are Snowflake identifiers.

## Parameters

parameter

`account`[AccountSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-snowflake#tabsdatak.conn.snowflake.AccountSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret))

A valid Snowflake account identifier / locator, e.g. `ABCDEFG-XY12345` (alphanumerics with dots, hyphens and underscores; starts and ends alphanumeric).

parameter

`credentials`[CredentialsSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-snowflake#tabsdatak.conn.snowflake.CredentialsSpec) ([UserPassword](https://docs.tabsdata.com/api/category/connectors/credentials/userpassword))

[`UserPassword`](https://docs.tabsdata.com/api/category/connectors/credentials/userpassword) (user + password or PAT).

parameter

`staging`[CloudLocation](https://docs.tabsdata.com/api/category/connectors/destination/cloudlocation-snowflake)

The `CloudLocation` each query's result is exported to.

parameter

`role`[NameSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-snowflake#tabsdatak.conn.snowflake.NameSpec) | None ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret) | None)

Optional default role to `USE` before reading.

parameter

`database`[NameSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-snowflake#tabsdatak.conn.snowflake.NameSpec) | None ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret) | None)

Optional default database. Required when `schema` is set.

parameter

`schema`[NameSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-snowflake#tabsdatak.conn.snowflake.NameSpec) | None ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret) | None)

Optional default schema, for table names without one. Requires `database`. The session's temporary stage is made in it: without it, in the database's `PUBLIC` schema, and without a `database` either, in the default namespace of the Snowflake user, which must then have one.

parameter

`warehouse`[NameSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-snowflake#tabsdatak.conn.snowflake.NameSpec) | None ([str](https://docs.python.org/3/library/stdtypes.html#str) | [Secret](https://docs.tabsdata.com/api/category/connectors/credentials/secret) | None)

Optional default warehouse the queries run on.

parameter

`conn_cfg`[CfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec) | None ([dict](https://docs.python.org/3/library/stdtypes.html#dict) | None)

Optional connector-config dict (see [`CfgSpec`](https://docs.tabsdata.com/api/module/tabsdatak-conn-common-types#tabsdatak.conn.common.types.CfgSpec)). A key is forwarded, without its prefix, to the library the prefix names: `snowflake.connector.<name>` is a keyword of `snowflake.connector.connect` (`login_timeout`, `network_timeout`, `session_parameters`, `proxy_host`, `authenticator`, ...). A key with any other prefix, or one the connector sets itself (from the fields above, and `autocommit` and `paramstyle`, which its statements count on), is refused.

## Methods

method

`validate`

```python
def validate()
```

Cross-field validation: `schema` requires `database`, and every `conn_cfg` key names a setting the connector does not set itself.

Called by the framework; raises [`SnowflakeValidateException`](https://docs.tabsdata.com/api/category/errors/error/snowflakevalidateexception).

method

`endpoints`

```python
def endpoints() -> set[str]
```
