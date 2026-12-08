# Reshape Data

Source: https://docs.tabsdata.com/developer/tutorials/transformations/reshape-data

Extract specific data patterns from tables.

## Extract as Columns

Pivot unique values into columns:

Extract unique values from a column as separate columns

extract\_as\_columns.py

```python
from tabsdatak.api import TableFrameSpec, transformer

@transformer(
    input_tables=["metrics"],
    output_tables=["result"],
)
def transform(tf: TableFrameSpec) -> TableFrameSpec:
    result = tf.extract_as_columns(
        column="metric_name",
        value_column="metric_value"
    )
    return result
```

metrics

| host | metric\_name | metric\_value |
| --- | --- | --- |
| web1 | cpu | 80 |
| web1 | mem | 60 |
| web2 | cpu | 35 |
| web2 | mem | 45 |

4 rows

result

| host | cpu | mem |
| --- | --- | --- |
| web1 | 80 | 60 |
| web2 | 35 | 45 |

2 rows

## Extract as Rows

Unpivot columns into rows:

Melt multiple columns into rows

extract\_as\_rows.py

```python
from tabsdatak.api import TableFrameSpec, transformer

@transformer(
    input_tables=["sales"],
    output_tables=["result"],
)
def transform(tf: TableFrameSpec) -> TableFrameSpec:
    result = tf.extract_as_rows(
        columns=["jan_sales", "feb_sales", "mar_sales"],
        variable_name="month",
        value_name="sales"
    )
    return result
```

sales

| region | jan\_sales | feb\_sales | mar\_sales |
| --- | --- | --- | --- |
| east | 10 | 20 | 30 |

1 row

result

| region | month | sales |
| --- | --- | --- |
| east | jan\_sales | 10 |
| east | feb\_sales | 20 |
| east | mar\_sales | 30 |

3 rows

## Unnesting

Flatten nested structures:

Expands struct fields to columns

unnest.py

```python
from tabsdatak.api import TableFrameSpec, transformer

@transformer(
    input_tables=["people"],
    output_tables=["result"],
)
def transform(tf: TableFrameSpec) -> TableFrameSpec:
    result = tf.unnest("address")  # Expands struct fields to columns
    return result
```

people

| name | address |
| --- | --- |
| Ada | {city: Austin, zip: 78701} |
| Grace | {city: Arlington, zip: 22201} |

2 rows

result

| name | city | zip |
| --- | --- | --- |
| Ada | Austin | 78701 |
| Grace | Arlington | 22201 |

2 rows

## Struct Columns

Combine columns into one struct column

struct.py

```python
from tabsdatak.api import TableFrameSpec, transformer
from tabsdatak.tableframe.functions import col, struct

@transformer(
    input_tables=["people"],
    output_tables=["result"],
)
def transform(tf: TableFrameSpec) -> TableFrameSpec:
    result = tf.select(col("name"), struct(col("city"), col("zip")).alias("address"))
    return result
```

people

| name | city | zip |
| --- | --- | --- |
| Ada | Austin | 78701 |
| Grace | Arlington | 22201 |

2 rows

result

| name | address |
| --- | --- |
| Ada | {city: Austin, zip: 78701} |
| Grace | {city: Arlington, zip: 22201} |

2 rows

Read one field of a struct column

struct.py

```python
from tabsdatak.api import TableFrameSpec, transformer
from tabsdatak.tableframe.functions import col

@transformer(
    input_tables=["people"],
    output_tables=["result"],
)
def transform(tf: TableFrameSpec) -> TableFrameSpec:
    expr = col("address").struct.field("city")
    return tf.with_columns(expr)
```

people

| name | address |
| --- | --- |
| Ada | {city: Austin, zip: 78701} |
| Grace | {city: Arlington, zip: 22201} |

2 rows

result

| name | address | city |
| --- | --- | --- |
| Ada | {city: Austin, zip: 78701} | Austin |
| Grace | {city: Arlington, zip: 22201} | Arlington |

2 rows

## List Columns

Combine columns into one list column

concat\_list.py

```python
from tabsdatak.api import TableFrameSpec, transformer
from tabsdatak.tableframe.functions import col, concat_list

@transformer(
    input_tables=["scores"],
    output_tables=["result"],
)
def transform(tf: TableFrameSpec) -> TableFrameSpec:
    result = tf.select(col("student"), concat_list(col("q1"), col("q2"), col("q3")).alias("scores"))
    return result
```

scores

| student | q1 | q2 | q3 |
| --- | --- | --- | --- |
| Ada | 80 | 70 | 90 |
| Grace | 45 | 85 | 60 |

2 rows

result

| student | scores |
| --- | --- |
| Ada | \[80, 70, 90\] |
| Grace | \[45, 85, 60\] |

2 rows

Count the items in each list

list\_len.py

```python
from tabsdatak.api import TableFrameSpec, transformer
from tabsdatak.tableframe.functions import col

@transformer(
    input_tables=["posts"],
    output_tables=["result"],
)
def transform(tf: TableFrameSpec) -> TableFrameSpec:
    expr = col("tags").list.len().alias("tag_count")
    return tf.with_columns(expr)
```

posts

| title | tags |
| --- | --- |
| Intro | \[sql, etl\] |
| Joins | \[python\] |

2 rows

result

| title | tags | tag\_count |
| --- | --- | --- |
| Intro | \[sql, etl\] | 2 |
| Joins | \[python\] | 1 |

2 rows

## Binary Columns

Encode binary values as hexadecimal text

bin\_encode.py

```python
from tabsdatak.api import TableFrameSpec, transformer
from tabsdatak.tableframe.functions import col
from tabsdatak.tableframe.datatypes import Binary

@transformer(
    input_tables=["people"],
    output_tables=["result"],
)
def transform(tf: TableFrameSpec) -> TableFrameSpec:
    expr = col("name").cast(Binary).bin.encode("hex").alias("name_hex")
    return tf.with_columns(expr)
```

people

| nameString |
| --- |
| Ada |
| Grace |

2 rows

result

| nameString | name\_hexString |
| --- | --- |
| Ada | 416461 |
| Grace | 4772616365 |

2 rows

Encode binary values as base64 text

bin\_encode.py

```python
from tabsdatak.api import TableFrameSpec, transformer
from tabsdatak.tableframe.functions import col
from tabsdatak.tableframe.datatypes import Binary

@transformer(
    input_tables=["people"],
    output_tables=["result"],
)
def transform(tf: TableFrameSpec) -> TableFrameSpec:
    expr = col("name").cast(Binary).bin.encode("base64").alias("name_b64")
    return tf.with_columns(expr)
```

people

| nameString |
| --- |
| Ada |
| Grace |

2 rows

result

| nameString | name\_b64String |
| --- | --- |
| Ada | QWRh |
| Grace | R3JhY2U= |

2 rows

See [TableFrame API Guide](https://docs.tabsdata.com/developer/guide/tables) for the whole API in one place.
