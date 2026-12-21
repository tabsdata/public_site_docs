# ConnException

> Top-level base exception for the connector hierarchy.

Source: https://docs.tabsdata.com/api/category/errors/error/connexception

class

```python
class ConnException
```

Bases: [TabsdataException](https://docs.tabsdata.com/api/category/errors/error/tabsdataexception)

**Categories:** error

Top-level base exception for the connector hierarchy.

Each connector package defines its own subclasses for the categories it needs (init / validate / runtime).
