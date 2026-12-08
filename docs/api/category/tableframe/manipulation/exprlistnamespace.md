# ExprListNameSpace

> List methods, accessed via `Expr.list`.

Source: https://docs.tabsdata.com/api/category/tableframe/manipulation/exprlistnamespace

class

```python
class ExprListNameSpace
```

**Categories:** manipulation

List methods, accessed via `Expr.list`.

## Examples

```python
tf.with_columns(concat_list("a", "b").list.len().alias("items"))
```

## Methods

method

`any`

```python
def any(*, ignore_nulls: bool = True) -> Expr
```

Return whether any boolean item of each list is true.

An empty list gives false.

**Parameters:**

parameter

`ignore_nulls`[bool](https://docs.python.org/3/builtins/functions.html#bool)

Ignore null items (default). When false, a list with no true item and a null one gives null.

**Example:**

```python
tf.select(concat_list(col("a") > 2, col("b") > 20).list.any().alias("any"))
```

method

`len`

```python
def len() -> Expr
```

Return the number of items in each list.

Null items are counted. A null list gives null.

**Example:**

```python
tf.select(concat_list("a", "b").list.len().alias("items"))
```

method

`drop_nulls`

```python
def drop_nulls() -> Expr
```

Remove the null items from each list.

**Example:**

```python
tf.select(concat_list("v", "a").list.drop_nulls().alias("known"))
```

method

`eval`

```python
def eval(expr: Expr, *, parallel: bool = False) -> Expr
```

Evaluate an expression on the items of each list.

The expression refers to the items with `element()`, and its results form the new list of each row.

**Parameters:**

parameter

`expr`[Expr](https://docs.tabsdata.com/api/category/tableframe/tableframe/expr)

Expression to run on the items of every list.

parameter

`parallel`[bool](https://docs.python.org/3/builtins/functions.html#bool)

Evaluate the lists in parallel. Worth it only for long lists; the rows are already processed in parallel.

**Example:**

```python
tf.select(concat_list("a", "b").list.eval(element() * 2).alias("doubled"))
```

Together with `list.any`, it tests whether any item matches:

```python
tf.filter(concat_list("a", "b").list.eval(element() > 30).list.any())
```
