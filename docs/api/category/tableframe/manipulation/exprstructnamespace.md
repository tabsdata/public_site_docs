# ExprStructNameSpace

> Struct methods, accessed via `Expr.struct`.

Source: https://docs.tabsdata.com/api/category/tableframe/manipulation/exprstructnamespace

class

```python
class ExprStructNameSpace
```

**Categories:** manipulation

Struct methods, accessed via `Expr.struct`.

## Examples

```python
tf.with_columns(col("s").struct.field("x").alias("x"))
```

## Methods

method

`field`

```python
def field(name: str | list[str], *more_names: str = ()) -> Expr
```

Extract one or more fields of each struct as columns.

Each field becomes a column named after it.

**Parameters:**

parameter

`name`[str](https://docs.python.org/3/builtins/stdtypes.html#str) | list\[[str](https://docs.python.org/3/builtins/stdtypes.html#str)\]

A field name, or a list of them. `"*"` extracts every field, and a name wrapped in `^` and `$` is treated as a regular expression.

parameter

`*more_names`[str](https://docs.python.org/3/builtins/stdtypes.html#str)

Additional field names, as positional arguments.

**Example:**

```python
tf.select(col("s").struct.field("x"))
tf.select(col("s").struct.field("x", "y"))
```

method

`json_encode`

```python
def json_encode() -> Expr
```

Encode each struct as a JSON string.

The fields are written in the order of the struct, so the same values always give the same string.

**Example:**

```python
tf.select(col("s").struct.json_encode().alias("json"))
```

A struct of several columns encodes them as one JSON object:

```python
tf.select(struct("id", "g").struct.json_encode().alias("json"))
```
