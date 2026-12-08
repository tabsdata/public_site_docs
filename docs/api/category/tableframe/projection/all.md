# all

> Select every user and meta column, or AND the given boolean columns.

Source: https://docs.tabsdata.com/api/category/tableframe/projection/all

function

```python
def all(*names: str = (), ignore_nulls: bool = True) -> Expr
```

**Categories:** projection

Select every user and meta column, or AND the given boolean columns.

Without names it is `col("*")`: every user and `@td.*` meta column, never the `$td.*` internal columns. With names it reduces each of those boolean columns to whether all of its values are true.

It shares its name with a Python built-in, so import the module and call it through it, as the examples do.

## Parameters

parameter

`*names`[str](https://docs.python.org/3/builtins/stdtypes.html#str)

Boolean columns to reduce. When given, the result is an aggregation of each of them.

parameter

`ignore_nulls`[bool](https://docs.python.org/3/builtins/functions.html#bool)

With names, ignore null values (default). When false, a null among otherwise true values gives null.

## Examples

```python
from tabsdatak.tableframe import functions as f

tf.select(f.all())
tf.with_columns(f.struct(f.all()).alias("row"))
```

With names, it reduces boolean columns:

```python
from tabsdatak.tableframe import functions as f

tf.with_columns((f.col("v") > 0).alias("positive")).select(f.all("positive"))
```
