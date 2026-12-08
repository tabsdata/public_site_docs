# ChainedWhen

> A further condition of a conditional expression, awaiting its `then`.

Source: https://docs.tabsdata.com/api/category/tableframe/logic/chainedwhen

class

```python
class ChainedWhen
```

**Categories:** logic

A further condition of a conditional expression, awaiting its `then`.

## Examples

```python
when(col("v") > 100).then(lit("high")).when(col("v") > 10)
```

## Methods

method

`then`

```python
def then(statement: IntoExpr) -> ChainedThen
```

Give the value of the rows where this condition is the first to hold.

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
    .alias("size")
)
```
