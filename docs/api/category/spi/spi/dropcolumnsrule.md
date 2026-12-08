# DropColumnsRule

> Drops every column whose name matches the pattern.

Source: https://docs.tabsdata.com/api/category/spi/spi/dropcolumnsrule

class

```python
class DropColumnsRule(rule: Literal['drop'] = field(default='drop', kw_only=True))
```

Bases: [ColumnsRule](https://docs.tabsdata.com/api/category/spi/spi/columnsrule)

**Categories:** spi

Drops every column whose name matches the pattern.

## Parameters

parameter

`rule`[Literal](https://docs.python.org/3/library/typing.html#typing.Literal)\['drop'\]

Tells a stored drop rule from the other rules.
