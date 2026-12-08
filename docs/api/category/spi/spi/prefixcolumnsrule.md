# PrefixColumnsRule

> Prepends a prefix to the name of every column whose name matches the pattern.

Source: https://docs.tabsdata.com/api/category/spi/spi/prefixcolumnsrule

class

```python
class PrefixColumnsRule(
    prefix: ColumnsPrefixSpec,
    rule: Literal['prefix'] = field(default='prefix', kw_only=True),
)
```

Bases: [ColumnsRule](https://docs.tabsdata.com/api/category/spi/spi/columnsrule)

**Categories:** spi

Prepends a prefix to the name of every column whose name matches the pattern.

## Parameters

parameter

`prefix`[ColumnsPrefixSpec](https://docs.tabsdata.com/api/module/tabsdatak-spi#tabsdatak.spi.ColumnsPrefixSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str))

Prepended to each matching name. It starts with `_`.

parameter

`rule`[Literal](https://docs.python.org/3/library/typing.html#typing.Literal)\['prefix'\]

Tells a stored prefix rule from the other rules.
