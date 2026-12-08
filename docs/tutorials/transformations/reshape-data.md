# Reshape Data

> Covers reshaping Tabsdata tables with transformers: pivoting rows to columns with extract_as_columns(), unpivoting with extract_as_rows(), and expanding structs with unnest().

Source: https://docs.tabsdata.com/tutorials/transformations/reshape-data

## Turn row values into columns

AI agent session

❯make a new table that takes the metrics table and gives one row per host and turns each value of the metric\_name column into its own column

⏺

Needs a transformer. Getting its guide.

Called tabsdata 2 times (ctrl+o to expand)

⏺

Generating — the metric names are values in a column rather than columns, so this is `extract_as_columns()`. It takes the column holding the names and the column holding the numbers, and everything not named becomes the key that rows collapse on.

Called tabsdata 3 times (ctrl+o to expand)

⏺

The transformer, registered in subscriptions:

```python
@transformer(
  input_tables=["metrics"],
  output_tables=["metrics_wide"],
)
def widen_metrics(metrics: TableFrameSpec) -> TableFrameSpec:
  return metrics.extract_as_columns(
      column="metric_name",
      value_column="metric_value",
  )
```

⏺

Execution committed, 0 failures.

⏺

subscriptions/metrics\_wide is live — 4 rows became 2, one per host, with cpu and mem as columns:

```
┌──────┬─────┬─────┐
│ host │ cpu │ mem │
├──────┼─────┼─────┤
│ web1 │ 80  │ 60  │
├──────┼─────┼─────┤
│ web2 │ 35  │ 45  │
└──────┴─────┴─────┘
```

Transformed tables

metrics

| host | metric\_name | metric\_value |
| --- | --- | --- |
| web1 | cpu | 80 |
| web1 | mem | 60 |
| web2 | cpu | 35 |
| web2 | mem | 45 |

4 rows

metrics\_wide

| host | cpu | mem |
| --- | --- | --- |
| web1 | 80 | 60 |
| web2 | 35 | 45 |

2 rows

## Turn columns into rows

AI agent session

❯make a new table that takes the sales table and folds the three month columns into one row each, per region

⏺

Needs a transformer. Getting its guide.

Called tabsdata 2 times (ctrl+o to expand)

⏺

Generating — `extract_as_rows()`, the inverse of extract\_as\_columns. It takes the columns to fold in, plus names for the two columns it produces: one holding the old column name, one holding its value.

Called tabsdata 3 times (ctrl+o to expand)

⏺

The transformer, registered in subscriptions:

```python
@transformer(
  input_tables=["sales"],
  output_tables=["sales_long"],
)
def lengthen_sales(sales: TableFrameSpec) -> TableFrameSpec:
  return sales.extract_as_rows(
      columns=["jan_sales", "feb_sales", "mar_sales"],
      variable_name="month",
      value_name="sales",
  )
```

⏺

Execution committed, 0 failures.

⏺

subscriptions/sales\_long is live — 1 row became 3, and month carries the old column names verbatim:

```
┌────────┬───────────┬───────┐
│ region │   month   │ sales │
├────────┼───────────┼───────┤
│ east   │ jan_sales │ 10    │
├────────┼───────────┼───────┤
│ east   │ feb_sales │ 20    │
├────────┼───────────┼───────┤
│ east   │ mar_sales │ 30    │
└────────┴───────────┴───────┘
```

Transformed tables

sales

| region | jan\_sales | feb\_sales | mar\_sales |
| --- | --- | --- | --- |
| east | 10 | 20 | 30 |

1 row

sales\_long

| region | month | sales |
| --- | --- | --- |
| east | jan\_sales | 10 |
| east | feb\_sales | 20 |
| east | mar\_sales | 30 |

3 rows

## Expand a struct column

AI agent session

❯make a new table that takes the people table and expands the fields inside the address struct column into their own columns

⏺

Needs a transformer. Getting its guide.

Called tabsdata 2 times (ctrl+o to expand)

⏺

Generating — `unnest("address")` replaces the struct column with one column per field, taking the field names as the new column names. The row count does not change.

Called tabsdata 3 times (ctrl+o to expand)

⏺

The transformer, registered in subscriptions:

```python
@transformer(
  input_tables=["people"],
  output_tables=["people_flat"],
)
def flatten_address(people: TableFrameSpec) -> TableFrameSpec:
  return people.unnest("address")
```

⏺

Execution committed, 0 failures.

⏺

subscriptions/people\_flat is live — address is gone, replaced by city and zip:

```
┌───────┬───────────┬───────┐
│ name  │   city    │  zip  │
├───────┼───────────┼───────┤
│ Ada   │ Austin    │ 78701 │
├───────┼───────────┼───────┤
│ Grace │ Arlington │ 22201 │
└───────┴───────────┴───────┘
```

Transformed tables

people

| name | address |
| --- | --- |
| Ada | {city: Austin, zip: 78701} |
| Grace | {city: Arlington, zip: 22201} |

2 rows

people\_flat

| name | city | zip |
| --- | --- | --- |
| Ada | Austin | 78701 |
| Grace | Arlington | 22201 |

2 rows

## Build a struct column

AI agent session

❯make a new table that takes the people table and combines city and zip into one address column

⏺

Needs a transformer. Getting its guide.

Called tabsdata 2 times (ctrl+o to expand)

⏺

Generating — `struct()` packs its columns into one struct column, with a field for each.

Called tabsdata 3 times (ctrl+o to expand)

⏺

The transformer, registered in subscriptions:

```python
@transformer(
  input_tables=["people"],
  output_tables=["people_packed"],
)
def pack_address(people: TableFrameSpec) -> TableFrameSpec:
  return people.select(col("name"), struct(col("city"), col("zip")).alias("address"))
```

⏺

Execution committed, 0 failures.

⏺

subscriptions/people\_packed is live — city and zip are fields of address now:

```
┌───────┬───────────────────────────────┐
│ name  │            address            │
├───────┼───────────────────────────────┤
│ Ada   │ {city: Austin, zip: 78701}    │
├───────┼───────────────────────────────┤
│ Grace │ {city: Arlington, zip: 22201} │
└───────┴───────────────────────────────┘
```

Transformed tables

people

| name | city | zip |
| --- | --- | --- |
| Ada | Austin | 78701 |
| Grace | Arlington | 22201 |

2 rows

people\_packed

| name | address |
| --- | --- |
| Ada | {city: Austin, zip: 78701} |
| Grace | {city: Arlington, zip: 22201} |

2 rows

AI agent session

❯make a new table that takes the people table and adds the city from the address struct as its own column

⏺

Needs a transformer. Getting its guide.

Called tabsdata 2 times (ctrl+o to expand)

⏺

Generating — `struct.field("city")` reads one field out of the struct and keeps the struct as it is. `unnest()` would expand every field instead.

Called tabsdata 3 times (ctrl+o to expand)

⏺

The transformer, registered in subscriptions:

```python
@transformer(
  input_tables=["people"],
  output_tables=["people_city"],
)
def address_city(people: TableFrameSpec) -> TableFrameSpec:
  return people.with_columns(col("address").struct.field("city"))
```

⏺

Execution committed, 0 failures.

⏺

subscriptions/people\_city is live — city next to the address it came from:

```
┌───────┬───────────────────────────────┬───────────┐
│ name  │            address            │   city    │
├───────┼───────────────────────────────┼───────────┤
│ Ada   │ {city: Austin, zip: 78701}    │ Austin    │
├───────┼───────────────────────────────┼───────────┤
│ Grace │ {city: Arlington, zip: 22201} │ Arlington │
└───────┴───────────────────────────────┴───────────┘
```

Transformed tables

people

| name | address |
| --- | --- |
| Ada | {city: Austin, zip: 78701} |
| Grace | {city: Arlington, zip: 22201} |

2 rows

people\_city

| name | address | city |
| --- | --- | --- |
| Ada | {city: Austin, zip: 78701} | Austin |
| Grace | {city: Arlington, zip: 22201} | Arlington |

2 rows

## Build a list column

AI agent session

❯make a new table that takes the scores table and puts q1, q2 and q3 into one list column

⏺

Needs a transformer. Getting its guide.

Called tabsdata 2 times (ctrl+o to expand)

⏺

Generating — `concat_list()` puts its columns' values into one list for each row, in the order given.

Called tabsdata 3 times (ctrl+o to expand)

⏺

The transformer, registered in subscriptions:

```python
@transformer(
  input_tables=["scores"],
  output_tables=["scores_listed"],
)
def collect_scores(scores: TableFrameSpec) -> TableFrameSpec:
  return scores.select(col("student"), concat_list(col("q1"), col("q2"), col("q3")).alias("scores"))
```

⏺

Execution committed, 0 failures.

⏺

subscriptions/scores\_listed is live — one list of three scores per student:

```
┌─────────┬──────────────┐
│ student │    scores    │
├─────────┼──────────────┤
│ Ada     │ [80, 70, 90] │
├─────────┼──────────────┤
│ Grace   │ [45, 85, 60] │
└─────────┴──────────────┘
```

Transformed tables

scores

| student | q1 | q2 | q3 |
| --- | --- | --- | --- |
| Ada | 80 | 70 | 90 |
| Grace | 45 | 85 | 60 |

2 rows

scores\_listed

| student | scores |
| --- | --- |
| Ada | \[80, 70, 90\] |
| Grace | \[45, 85, 60\] |

2 rows

AI agent session

❯make a new table that takes the posts table and counts the tags of each post

⏺

Needs a transformer. Getting its guide.

Called tabsdata 2 times (ctrl+o to expand)

⏺

Generating — the `list` namespace works on list columns. `list.len()` counts the items of each list.

Called tabsdata 3 times (ctrl+o to expand)

⏺

The transformer, registered in subscriptions:

```python
@transformer(
  input_tables=["posts"],
  output_tables=["posts_tag_count"],
)
def count_tags(posts: TableFrameSpec) -> TableFrameSpec:
  return posts.with_columns(col("tags").list.len().alias("tag_count"))
```

⏺

Execution committed, 0 failures.

⏺

subscriptions/posts\_tag\_count is live — a tag count per post:

```
┌───────┬────────────┬───────────┐
│ title │    tags    │ tag_count │
├───────┼────────────┼───────────┤
│ Intro │ [sql, etl] │ 2         │
├───────┼────────────┼───────────┤
│ Joins │ [python]   │ 1         │
└───────┴────────────┴───────────┘
```

Transformed tables

posts

| title | tags |
| --- | --- |
| Intro | \[sql, etl\] |
| Joins | \[python\] |

2 rows

posts\_tag\_count

| title | tags | tag\_count |
| --- | --- | --- |
| Intro | \[sql, etl\] | 2 |
| Joins | \[python\] | 1 |

2 rows

## Encode a binary column

AI agent session

❯make a new table that takes the people table and adds the name as hex-encoded bytes

⏺

Needs a transformer. Getting its guide.

Called tabsdata 2 times (ctrl+o to expand)

⏺

Generating — the `bin` namespace works on binary columns. The name is cast to `Binary` first. `bin.encode("hex")` then writes each value's bytes as hexadecimal text.

Called tabsdata 3 times (ctrl+o to expand)

⏺

The transformer, registered in subscriptions:

```python
@transformer(
  input_tables=["people"],
  output_tables=["people_hex"],
)
def encode_hex(people: TableFrameSpec) -> TableFrameSpec:
  return people.with_columns(col("name").cast(Binary).bin.encode("hex").alias("name_hex"))
```

⏺

Execution committed, 0 failures.

⏺

subscriptions/people\_hex is live — the name's bytes as hex:

```
┌───────┬────────────┐
│ name  │  name_hex  │
├───────┼────────────┤
│ Ada   │ 416461     │
├───────┼────────────┤
│ Grace │ 4772616365 │
└───────┴────────────┘
```

Transformed tables

people

| nameString |
| --- |
| Ada |
| Grace |

2 rows

people\_hex

| nameString | name\_hexString |
| --- | --- |
| Ada | 416461 |
| Grace | 4772616365 |

2 rows

AI agent session

❯make a new table that takes the people table and adds the name as base64-encoded bytes

⏺

Needs a transformer. Getting its guide.

Called tabsdata 2 times (ctrl+o to expand)

⏺

Generating — the name is cast to `Binary` first. `bin.encode("base64")` then writes each value's bytes as base64 text.

Called tabsdata 3 times (ctrl+o to expand)

⏺

The transformer, registered in subscriptions:

```python
@transformer(
  input_tables=["people"],
  output_tables=["people_base64"],
)
def encode_base64(people: TableFrameSpec) -> TableFrameSpec:
  return people.with_columns(col("name").cast(Binary).bin.encode("base64").alias("name_b64"))
```

⏺

Execution committed, 0 failures.

⏺

subscriptions/people\_base64 is live — the name's bytes as base64:

```
┌───────┬──────────┐
│ name  │ name_b64 │
├───────┼──────────┤
│ Ada   │ QWRh     │
├───────┼──────────┤
│ Grace │ R3JhY2U= │
└───────┴──────────┘
```

Transformed tables

people

| nameString |
| --- |
| Ada |
| Grace |

2 rows

people\_base64

| nameString | name\_b64String |
| --- | --- |
| Ada | QWRh |
| Grace | R3JhY2U= |

2 rows
