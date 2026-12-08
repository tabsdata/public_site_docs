# any_horizontal

> Return whether any given boolean expression holds, row by row.

Source: https://docs.tabsdata.com/api/category/tableframe/logic/any-horizontal

function

```python
def any_horizontal(*exprs: IntoExpr | Iterable[IntoExpr] = ()) -> Expr
```

**Categories:** logic

Return whether any given boolean expression holds, row by row.

A null among the inputs gives null, unless another input is true.

## Parameters

parameter

`*exprs`IntoExpr | [Iterable](https://docs.python.org/3/library/typing.html#typing.Iterable)\[IntoExpr\] ([int](https://docs.python.org/3/library/functions.html#int) | [float](https://docs.python.org/3/library/functions.html#float) | [Decimal](https://docs.tabsdata.com/api/module/tabsdatak-tableframe-datatypes#tabsdatak.tableframe.datatypes.Decimal) | [date](https://docs.python.org/3/library/datetime.html#datetime.date) | [time](https://docs.python.org/3/library/datetime.html#datetime.time) | [datetime](https://docs.python.org/3/library/datetime.html#datetime.datetime) | [timedelta](https://docs.python.org/3/library/datetime.html#datetime.timedelta) | [str](https://docs.python.org/3/library/stdtypes.html#str) | [bool](https://docs.python.org/3/library/functions.html#bool) | [bytes](https://docs.python.org/3/library/stdtypes.html#bytes) | [list](https://docs.python.org/3/library/stdtypes.html#list)\[[Any](https://docs.python.org/3/library/typing.html#typing.Any)\] | [Expr](https://docs.tabsdata.com/api/category/tableframe/tableframe/expr) | [str](https://docs.python.org/3/library/stdtypes.html#str) | None | Iterable\[[int](https://docs.python.org/3/library/functions.html#int) | [float](https://docs.python.org/3/library/functions.html#float) | [Decimal](https://docs.tabsdata.com/api/module/tabsdatak-tableframe-datatypes#tabsdatak.tableframe.datatypes.Decimal) | [date](https://docs.python.org/3/library/datetime.html#datetime.date) | [time](https://docs.python.org/3/library/datetime.html#datetime.time) | [datetime](https://docs.python.org/3/library/datetime.html#datetime.datetime) | [timedelta](https://docs.python.org/3/library/datetime.html#datetime.timedelta) | [str](https://docs.python.org/3/library/stdtypes.html#str) | [bool](https://docs.python.org/3/library/functions.html#bool) | [bytes](https://docs.python.org/3/library/stdtypes.html#bytes) | [list](https://docs.python.org/3/library/stdtypes.html#list)\[[Any](https://docs.python.org/3/library/typing.html#typing.Any)\] | [Expr](https://docs.tabsdata.com/api/category/tableframe/tableframe/expr) | [str](https://docs.python.org/3/library/stdtypes.html#str) | None\])

Boolean columns or expressions, as positional arguments or iterables. A string is read as a column name; `"*"` or a regular expression matches the user and meta columns, never the internal ones, as in [`col`](https://docs.tabsdata.com/api/category/tableframe/projection/col).

## Examples

```python
tf.filter(any_horizontal(col("v").is_null(), col("g").is_null()))
```

A wildcard checks every user and meta column at once:

```python
tf.with_columns(any_horizontal(col("*").is_null()).alias("incomplete"))
```
