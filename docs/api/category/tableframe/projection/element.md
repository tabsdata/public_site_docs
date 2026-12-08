# element

> Refer to each item inside an expression evaluated over a list.

Source: https://docs.tabsdata.com/api/category/tableframe/projection/element

function

```python
def element() -> Expr
```

**Categories:** projection

Refer to each item inside an expression evaluated over a list.

It stands for the items of a list wherever an expression is run on them, as in `list.eval`. It is not a column and cannot be used on its own.

## Examples

```python
tf.select(concat_list("a", "b").list.eval(element() * 2).alias("doubled"))
```
