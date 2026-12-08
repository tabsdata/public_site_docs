# int_range

> Generate a column of consecutive integers.

Source: https://docs.tabsdata.com/api/category/tableframe/generation/int-range

function

```python
def int_range(
    start: int | IntoExprColumn = 0,
    end: int | IntoExprColumn | None = None,
    step: int = 1,
    *,
    dtype: PolarsIntegerType = Int64,
) -> Expr
```

**Categories:** generation

Generate a column of consecutive integers.

With a single argument the range starts at 0 and ends before it, so a range up to `len()` numbers the rows from 0.

## Parameters

parameter

`start`[int](https://docs.python.org/3/builtins/functions.html#int) | IntoExprColumn ([int](https://docs.python.org/3/library/functions.html#int) | [Expr](https://docs.tabsdata.com/api/category/tableframe/tableframe/expr) | [str](https://docs.python.org/3/library/stdtypes.html#str))

First value, or the end when it is the only argument.

parameter

`end`[int](https://docs.python.org/3/builtins/functions.html#int) | IntoExprColumn | None ([int](https://docs.python.org/3/library/functions.html#int) | [Expr](https://docs.tabsdata.com/api/category/tableframe/tableframe/expr) | [str](https://docs.python.org/3/library/stdtypes.html#str) | None)

Value the range stops before.

parameter

`step`[int](https://docs.python.org/3/builtins/functions.html#int)

Distance between consecutive values.

parameter

`dtype`PolarsIntegerType ([type](https://docs.python.org/3/library/functions.html#type)\[[Any](https://docs.python.org/3/library/typing.html#typing.Any)\])

Integer data type of the result.

## Examples

```python
from tabsdatak.tableframe import functions as f

tf.with_columns(f.int_range(f.len()).alias("position"))
```
