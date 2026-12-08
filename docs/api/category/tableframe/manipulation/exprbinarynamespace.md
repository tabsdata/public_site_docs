# ExprBinaryNameSpace

> Binary methods, accessed via `Expr.bin`.

Source: https://docs.tabsdata.com/api/category/tableframe/manipulation/exprbinarynamespace

class

```python
class ExprBinaryNameSpace
```

**Categories:** manipulation

Binary methods, accessed via `Expr.bin`.

## Examples

```python
tf.with_columns(col("name").cast(Binary).bin.encode("hex").alias("hex"))
```

## Methods

method

`encode`

```python
def encode(encoding: TransferEncoding) -> Expr
```

Encode each binary value as a string.

**Parameters:**

parameter

`encoding`TransferEncoding (Literal\['hex', 'base64'\])

The encoding to use: `hex` or `base64`.

**Example:**

```python
tf.select(col("name").cast(Binary).bin.encode("hex").alias("hex"))
```
