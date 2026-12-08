# ChainedThen

> A conditional expression with several conditions, after their `then`.

Source: https://docs.tabsdata.com/api/category/tableframe/logic/chainedthen

class

```python
class ChainedThen
```

Bases: [Expr](https://docs.tabsdata.com/api/category/tableframe/tableframe/expr)

**Categories:** logic

A conditional expression with several conditions, after their `then`.

It is an [`Expr`](https://docs.tabsdata.com/api/category/tableframe/tableframe/expr): rows where no condition held are null unless `otherwise` is called.

## Examples

```python
tf.with_columns(
    when(col("v") > 100)
    .then(lit("high"))
    .when(col("v") > 10)
    .then(lit("medium"))
    .alias("size")
)
```

## Methods

method

`when`

```python
def when(
    *predicates: IntoExpr | Iterable[IntoExpr] = (),
    **constraints: Any = {},
) -> ChainedWhen
```

Add another condition, tried when none of the earlier ones held.

**Parameters:**

parameter

`*predicates`IntoExpr | [Iterable](https://docs.python.org/3/library/typing.html#typing.Iterable)\[IntoExpr\] ([int](https://docs.python.org/3/library/functions.html#int) | [float](https://docs.python.org/3/library/functions.html#float) | [Decimal](https://docs.tabsdata.com/api/module/tabsdatak-tableframe-datatypes#tabsdatak.tableframe.datatypes.Decimal) | [date](https://docs.python.org/3/library/datetime.html#datetime.date) | [time](https://docs.python.org/3/library/datetime.html#datetime.time) | [datetime](https://docs.python.org/3/library/datetime.html#datetime.datetime) | [timedelta](https://docs.python.org/3/library/datetime.html#datetime.timedelta) | [str](https://docs.python.org/3/library/stdtypes.html#str) | [bool](https://docs.python.org/3/library/functions.html#bool) | [bytes](https://docs.python.org/3/library/stdtypes.html#bytes) | [list](https://docs.python.org/3/library/stdtypes.html#list)\[[Any](https://docs.python.org/3/library/typing.html#typing.Any)\] | [Expr](https://docs.tabsdata.com/api/category/tableframe/tableframe/expr) | [str](https://docs.python.org/3/library/stdtypes.html#str) | None | Iterable\[[int](https://docs.python.org/3/library/functions.html#int) | [float](https://docs.python.org/3/library/functions.html#float) | [Decimal](https://docs.tabsdata.com/api/module/tabsdatak-tableframe-datatypes#tabsdatak.tableframe.datatypes.Decimal) | [date](https://docs.python.org/3/library/datetime.html#datetime.date) | [time](https://docs.python.org/3/library/datetime.html#datetime.time) | [datetime](https://docs.python.org/3/library/datetime.html#datetime.datetime) | [timedelta](https://docs.python.org/3/library/datetime.html#datetime.timedelta) | [str](https://docs.python.org/3/library/stdtypes.html#str) | [bool](https://docs.python.org/3/library/functions.html#bool) | [bytes](https://docs.python.org/3/library/stdtypes.html#bytes) | [list](https://docs.python.org/3/library/stdtypes.html#list)\[[Any](https://docs.python.org/3/library/typing.html#typing.Any)\] | [Expr](https://docs.tabsdata.com/api/category/tableframe/tableframe/expr) | [str](https://docs.python.org/3/library/stdtypes.html#str) | None\])

One or more boolean expressions. Several are combined with a logical AND.

parameter

`**constraints`[Any](https://docs.python.org/3/library/typing.html#typing.Any)

Column equality conditions given as keyword arguments, `name=value`, combined with a logical AND.

**Example:**

```python
tf.with_columns(
    when(col("v") > 100)
    .then(lit("high"))
    .when(col("v") > 10)
    .then(lit("medium"))
    .when(col("v") > 0)
    .then(lit("low"))
    .alias("size")
)
```

method

`otherwise`

```python
def otherwise(statement: IntoExpr) -> Expr
```

Give the value of the rows where no condition held.

**Parameters:**

parameter

`statement`IntoExpr ([int](https://docs.python.org/3/library/functions.html#int) | [float](https://docs.python.org/3/library/functions.html#float) | [Decimal](https://docs.tabsdata.com/api/module/tabsdatak-tableframe-datatypes#tabsdatak.tableframe.datatypes.Decimal) | [date](https://docs.python.org/3/library/datetime.html#datetime.date) | [time](https://docs.python.org/3/library/datetime.html#datetime.time) | [datetime](https://docs.python.org/3/library/datetime.html#datetime.datetime) | [timedelta](https://docs.python.org/3/library/datetime.html#datetime.timedelta) | [str](https://docs.python.org/3/library/stdtypes.html#str) | [bool](https://docs.python.org/3/library/functions.html#bool) | [bytes](https://docs.python.org/3/library/stdtypes.html#bytes) | [list](https://docs.python.org/3/library/stdtypes.html#list)\[[Any](https://docs.python.org/3/library/typing.html#typing.Any)\] | [Expr](https://docs.tabsdata.com/api/category/tableframe/tableframe/expr) | [str](https://docs.python.org/3/library/stdtypes.html#str) | None)

The value: an expression, or a literal. A string is read as a column name; wrap it in [`lit`](https://docs.tabsdata.com/api/category/tableframe/generation/lit) for a string value.

**Example:**

```python
tf.with_columns(
    when(col("v") > 100)
    .then(lit("high"))
    .when(col("v") > 10)
    .then(lit("medium"))
    .otherwise(lit("low"))
    .alias("size")
)
```
