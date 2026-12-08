# len

> Return the number of rows.

Source: https://docs.tabsdata.com/api/category/tableframe/aggregation/len

function

```python
def len() -> Expr
```

**Categories:** aggregation

Return the number of rows.

In a `select` it counts the rows of the [`TableFrame`](https://docs.tabsdata.com/api/category/tableframe/tableframe/tableframe), and in an `agg` the rows of each group. Null values are counted.

It shares its name with a Python built-in, so import the module and call it through it, as the examples do.

## Examples

```python
from tabsdatak.tableframe import functions as f

tf.select(f.len().alias("rows"))
tf.group_by("g").agg(f.len().alias("rows"))
```
