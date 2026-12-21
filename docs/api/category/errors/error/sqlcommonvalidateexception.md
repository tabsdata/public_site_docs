# SqlCommonValidateException

> Cross-field validation failure in a shared SQL descriptor.

Source: https://docs.tabsdata.com/api/category/errors/error/sqlcommonvalidateexception

class

```python
class SqlCommonValidateException
```

Bases: [ConnException](https://docs.tabsdata.com/api/category/errors/error/connexception)

**Categories:** error

Cross-field validation failure in a shared SQL descriptor.

Raised by the `validate()` hook of a descriptor defined here (e.g. `MergeCfg`), so the invariant is reported the same way whichever SQL connector's dest carries it.
