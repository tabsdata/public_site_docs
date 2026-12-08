# ColumnsRule

> A rule applied to the columns of a frame when it is served: one of `DropColumnsRule` or `PrefixColumnsRule`.

Source: https://docs.tabsdata.com/api/category/spi/spi/columnsrule

class

```python
class ColumnsRule(pattern: ColumnsPatternSpec)
```

Bases: [ABC](https://docs.python.org/3/library/abc.html#abc.ABC)

**Categories:** spi

A rule applied to the columns of a frame when it is served: one of [`DropColumnsRule`](https://docs.tabsdata.com/api/category/spi/spi/dropcolumnsrule) or [`PrefixColumnsRule`](https://docs.tabsdata.com/api/category/spi/spi/prefixcolumnsrule).

## Parameters

parameter

`pattern`[ColumnsPatternSpec](https://docs.tabsdata.com/api/module/tabsdatak-spi#tabsdatak.spi.ColumnsPatternSpec) ([str](https://docs.python.org/3/library/stdtypes.html#str))

Regular expression matched against the whole name of each column.
