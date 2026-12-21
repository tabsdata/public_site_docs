# Conn

> Abstract base for every connection.

Source: https://docs.tabsdata.com/api/category/spi/spi/conn

class

```python
class Conn
```

Bases: `DescriptorBase`, [ABC](https://docs.python.org/3/library/abc.html#abc.ABC)

**Categories:** spi

Abstract base for every connection.

Concrete subclasses live in the connector packages (e.g. [`S3SrcConn`](https://docs.tabsdata.com/api/category/connectors/source/s3srcconn), `MySQLConn`) and declare their own `uri` / `credentials` / `conn_cfg` fields. A connection is never declared on a flow function; it is registered on the function's collection and the runtime resolves it and hands it to the connector's plugin (`read_in` / `write_out` / `run`) at run time. Subclasses share the `"connectionDef"` `__kind__` and must not redefine it (they are told apart by their envelope `type`).

## Methods

method

`endpoints`

```python
def endpoints() -> set[str] | None
```

The endpoints this connection reaches, each `\<host>` or `\<host>:\<port>` (without a port, 443; port 0, any port, where the provider allows it), which a provider that limits outbound traffic lets it through to. Every connector implements it, returning an empty set for a connection that reaches no network: one that does not is refused when a collection is given the connection.
