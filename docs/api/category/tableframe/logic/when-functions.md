# when

> Start a conditional expression: a value per row, chosen by a condition.

Source: https://docs.tabsdata.com/api/category/tableframe/logic/when-functions

function

```python
def when(
    *predicates: IntoExprColumn | Iterable[IntoExprColumn] | bool = (),
    **constraints: Any = {},
) -> When
```

**Categories:** logic

Start a conditional expression: a value per row, chosen by a condition.

Follow it with `then` for the value where the condition holds, and optionally with `otherwise` for the value everywhere else. Without an `otherwise`, the rows where the condition does not hold are null. More `when(...).then(...)` pairs can be chained before the `otherwise`; the first condition that holds decides the value.

## Parameters

parameter

`*predicates`IntoExprColumn | [Iterable](https://docs.python.org/3/library/typing.html#typing.Iterable)\[IntoExprColumn\] | [bool](https://docs.python.org/3/builtins/functions.html#bool) ([Expr](https://docs.tabsdata.com/api/category/tableframe/tableframe/expr) | [str](https://docs.python.org/3/library/stdtypes.html#str) | Iterable\[[Expr](https://docs.tabsdata.com/api/category/tableframe/tableframe/expr) | [str](https://docs.python.org/3/library/stdtypes.html#str)\] | [bool](https://docs.python.org/3/library/functions.html#bool))

One or more boolean expressions. Several are combined with a logical AND.

parameter

`**constraints`[Any](https://docs.python.org/3/library/typing.html#typing.Any)

Column equality conditions given as keyword arguments, `name=value`, combined with a logical AND.

## Returns

A [`When`](https://docs.tabsdata.com/api/category/tableframe/logic/when-whenthen), on which only `then` can be called.

## Examples

```python
tf.with_columns(
    when(col("v") > 100).then(lit("high")).otherwise(lit("low")).alias("size")
)
```

Chained conditions are tried in order, and a missing `otherwise` leaves the remaining rows null:

```python
tf.with_columns(
    when(col("v") > 100)
    .then(lit("high"))
    .when(col("v") > 10)
    .then(lit("medium"))
    .alias("size")
)
```
