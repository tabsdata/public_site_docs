# SqlCdcException

> Failure raised by the shared CDC machinery.

Source: https://docs.tabsdata.com/api/category/errors/error/sqlcdcexception

class

```python
class SqlCdcException
```

Bases: [ConnException](https://docs.tabsdata.com/api/category/errors/error/connexception)

**Categories:** error

Failure raised by the shared CDC machinery.

Covers table resolution, schema reflection, buffering / offset handling and spec validation. Connector-specific CDC code can translate it into its own per-connector codes when relevant.
