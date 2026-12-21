# AwsGlueDest

> AWS Glue destination for `@subscriber` -- one output slot per table.

Source: https://docs.tabsdata.com/api/category/connectors/destination/awsgluedest

class

```python
class AwsGlueDest(
    tables: AwsGlueTableNamesSpec,
    if_table_exists: IfTableExistsSpec = 'append',
    schema_evolution: SchemaEvolutionSpec = 'strict',
    dest_cfg: DestCfgSpec | None = None,
)
```

Bases: [Dest](https://docs.tabsdata.com/api/category/connectors/destination/dest)

**Categories:** destination

AWS Glue destination for `@subscriber` -- one output slot per table.

Each table is an Apache Iceberg table on S3, registered in the AWS Glue Data Catalog. Once registered it can be queried with Amazon Athena, and with any other engine that reads the catalog (Amazon Redshift Spectrum, Amazon EMR, AWS Glue jobs, Spark, Trino).

A write is one Iceberg commit per table: readers see either the table as it was or the whole batch, never part of it. The batch is streamed to S3 as one Parquet file in the table's `data` folder and then added to the table. A table that does not exist is created from the batch, under the connection's `bucket` and `base_path`; its database must already exist. Only unpartitioned tables are written.

A write is idempotent. The snapshot it commits records the id of the trx it belongs to, and a rerun that finds a snapshot of that trx in the table writes nothing.

Columns are written in the types Iceberg has: 8- and 16-bit and unsigned integers as the next wider signed integer, timestamps in microseconds (a zoned one in UTC), and categorical and enum values as strings. A time, duration or all-null ([`Null`](https://docs.tabsdata.com/api/module/tabsdatak-tableframe-datatypes#tabsdatak.tableframe.datatypes.Null)) column has no Iceberg type and is refused; cast it in the function.

## Examples

Append each run's rows to an Iceberg table in the `sales` database:

```python
@subscriber(
    input_tables=["mycoll/orders@NEW"],
    destination=AwsGlueDest(tables=["sales.orders"]),
)
def publish(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

Overwrite a table on each run; the name leaves the database out, so the connection's `database` is used:

```python
@subscriber(
    input_tables=["mycoll/daily_totals"],
    destination=AwsGlueDest(
        tables=["daily_totals"],
        if_table_exists="replace",
    ),
)
def publish(totals: TableFrameSpec) -> TableFrameSpec:
    return totals
```

Append rows and let the table gain the new columns of a batch via `schema_evolution`:

```python
@subscriber(
    input_tables=["mycoll/orders_v2@NEW"],
    destination=AwsGlueDest(
        tables=["sales.orders"],
        schema_evolution="update",
    ),
)
def evolve(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders)
```

Write two tables from one function, one output slot each:

```python
@subscriber(
    input_tables=["mycoll/orders@NEW", "mycoll/customers@NEW"],
    destination=AwsGlueDest(
        tables=["sales.orders", "sales.customers"],
    ),
)
def publish(
    orders: TableFramesSpec, customers: TableFramesSpec
) -> tuple[TableFrameSpec, TableFrameSpec]:
    return concat(orders), concat(customers)
```

Query a written table from Amazon Athena:

```python
SELECT * FROM sales.orders LIMIT 10;
```

## Parameters

parameter

`tables`[AwsGlueTableNamesSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-awsglue#tabsdatak.conn.awsglue.AwsGlueTableNamesSpec) ([list](https://docs.python.org/3/library/stdtypes.html#list)\[[str](https://docs.python.org/3/library/stdtypes.html#str)\])

Target table names, one write slot per entry. Each is `table` or `database.table`; a bare `table` is completed from the connection's `database`. Each part is 1-255 characters, lowercase letters, digits and underscores.

parameter

`if_table_exists`[IfTableExistsSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-awsglue#tabsdatak.conn.awsglue.IfTableExistsSpec) (Literal\['append', 'replace'\])

`"append"` (the default) adds rows; `"replace"` empties the table and writes the batch, keeping the table and its columns. The files of the rows a replace removes stay in S3 until the table's old snapshots are expired. A slot returned as `None` leaves its table as it is.

parameter

`schema_evolution`[SchemaEvolutionSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-awsglue#tabsdatak.conn.awsglue.SchemaEvolutionSpec) (Literal\['update', 'strict'\])

What a write does when the batch's columns differ from the table's, a replace included. `"strict"` (the default) refuses a batch with a column the table lacks, and one with a wider type unless its values fit the table's, before a replace empties the table; `"update"` adds the column and widens the type, and refuses a change Iceberg cannot make. A column the batch lacks is read NULL either way.

parameter

`dest_cfg`[DestCfgSpec](https://docs.tabsdata.com/api/module/tabsdatak-conn-awsglue#tabsdatak.conn.awsglue.DestCfgSpec) | None (Mapping\[Literal\['awsglue.logging\_level'\], [Any](https://docs.python.org/3/library/typing.html#typing.Any)\] | None)

Optional connector config; the only supported key is `awsglue.logging_level`.

## Methods

method

`validate`

```python
def validate()
```

Cross-field validation: the disposition and policy form a combination the destination offers.

Called by the framework; raises [`SqlCommonValidateException`](https://docs.tabsdata.com/api/category/errors/error/sqlcommonvalidateexception).
