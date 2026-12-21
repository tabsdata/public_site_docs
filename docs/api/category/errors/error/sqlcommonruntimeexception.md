# SqlCommonRuntimeException

> Runtime failure inside the shared SQL machinery.

Source: https://docs.tabsdata.com/api/category/errors/error/sqlcommonruntimeexception

class

```python
class SqlCommonRuntimeException
```

Bases: [ConnException](https://docs.tabsdata.com/api/category/errors/error/connexception)

**Categories:** error

Runtime failure inside the shared SQL machinery.

Raised on engine dispatch, retry exhaustion and similar failures in the code shared by every SQL connector. Connector plugins translate it to their own per-connector codes when relevant.
