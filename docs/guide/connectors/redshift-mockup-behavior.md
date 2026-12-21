# Amazon Redshift Write Behavior (mockup)

> How the Tabsdata Amazon Redshift subscriber writes into Redshift tables.

Source: https://docs.tabsdata.com/guide/connectors/redshift-mockup-behavior

This page covers how a Redshift subscriber writes into Redshift tables. To set up the connector and for every parameter, see [Amazon Redshift](https://docs.tabsdata.com/guide/connectors/redshift-mockup).

## Subscriber Write Behavior

The `if_table_exists` argument controls how Tabsdata writes to an existing Redshift table.

-   `"append"` (default) adds rows to the existing table.
-   `"replace"` empties the existing table, then writes the incoming rows.
-   `"merge"` inserts, updates, deletes, loads, or truncates each row based on the value in an `op_column`. 

If the destination table doesn't exist when the subscriber runs, Tabsdata creates the table using the schema of the incoming TableFrame. Tabsdata makes all columns nullable, does not declare a primary key, declares no distribution keys nor sort keys. text columns are created as `VARCHAR(65535)`.

To configure keys, encodings, narrower columns or constraints, create the Redshift table manually before the subscriber's first run.

During runtime, the subscriber stages each Tabsdata table as Parquet files in the configured S3 staging bucket. Redshift's `COPY` command then loads the staged data into Redshift. Both the staging write and the `COPY` must succeed for the subscriber run to succeed.

Within S3, several subscribers can share one `base_path` defined in the connection, however each subscriber stages its files in a dedicated S3 folder `<base_path>/<function id>/`. In the folder, a table's files are named `<transaction id>_<n>_<part>.parquet` and `<transaction id>_<n>.manifest` for manifest files. Before and after every write, the staging folder is emptied of any existing files.

A Redshift subscriber can pass a `Tableframe` or `None` as output. Passing `None` implies no data has changed and leaves its Redshift table untouched. Passing an empty `Tableframe` during `append` write modes also leaves the Redshift table untouched. However, passing an empty `Tableframe` during `replace` write modes empties the Redshift table.

Redshift can abort a transaction during a conflict with another writer. In this scenario, Tabsdata fails the run and does not retry it automatically.

### Table and column names

A table name passed into the `tables` parameter has at most two parts, the schema and table (`sales.orders`). The database name is pulled from the connection and must not be passed into the function code (`db.sales.orders` will throw an error). If a schema is not provided (`orders`) within the function, the schema defined within the Redshift connection is used instead.

Redshift accepts unquoted table names only if they contain letters, digits, `_`, `$`, and start with a letter or `_`. Table names that do not meet this criteria must be provided in double quotes. (`"my table"`)

Quoted table names example

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.redshift import RedshiftDest

@subscriber(
    destination=RedshiftDest(
        tables=['"my table"', '"my-schema"."order"'],
    ),
    input_tables=["orders", "order_lines"],
)
def write_orders(orders, order_lines):
    return orders, order_lines
```

`my table` has a space. `my-schema` has a hyphen. `order` is a reserved word. The single quotes are Python's. The double quotes are passed through to Redshift.

By default, Redshift lower-cases every table and column name (`Orders`, `orders` and `"ORDERS"` all refer to the same `orders` table).

Setting `redshift.case_sensitive_identifiers` to `True` allows a column, double-quoted table, or schema to retain its case (unquoted table names are still lower-cased). On every write, Tabsdata uses the value of `redshift.case_sensitive_identifiers`, `False` if it is not passed, to override Redshift's default configuration for the session.

warning

It is not recommended to change `redshift.case_sensitive_identifiers` on an existing destination as this can cause previously matched columns between Redshift and Tabsdata to no longer match.

### Transactions

A single Tabsdata subscriber can run multiple statements within Redshift during a session. The `transactional` parameter allows configuring whether all statements in a Redshift session are run as a single transaction.

With `transactional=True`, the default setting, the entire subscriber runs in a single transaction. If a subscriber fails part way, any edits in Redshift are rolled back.

With `transactional=False`, each statement in Redshift commits as it runs. A failure in the subscriber will not rollback any changes made prior to the failure.

Transactions example

write\_tables.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.redshift import RedshiftDest

@subscriber(
    destination=RedshiftDest(
        tables=["orders", "customers"],
        transactional=False,
    ),
    input_tables=["orders", "customers"],
)
def write_tables(orders, customers):
    return orders, customers
```

If `orders` loads and commits, then the `customers` load fails, the run fails. Redshift keeps the new `orders` rows. A rerun appends `orders` again, which duplicates those rows unless `watermark_column` is set. With `transactional=True`, the failed `customers` load rolls back `orders` too.

### Merge Configuration

`if_table_exists="merge"` can be used to apply inserts, updates, deletes, loads, and truncates row by row when subscribing a Tabsdata Table. Merge mode requires an additional `merge_cfg` argument, which specifies the primary key column used to match rows (`on`) and the column that tells Tabsdata which operation to apply to each row (`op_column`). If multiple tables are being subscribed `merge_cfg` requires a `MergeCfg` object for each table in `tables`. `merge_cfg` can only be passed in `merge` write mode. Passing it with any other `if_table_exists` mode will cause a subscriber failure.

Merge configuration example

```python
from tabsdatak.api import subscriber, TableFrameSpec
from tabsdatak.conn.redshift import MergeCfg, RedshiftDest

@subscriber(
    destination=RedshiftDest(
        tables=["orders", "customers"],
        if_table_exists="merge",
        merge_cfg=[
            MergeCfg(on=["order_id"], op_column="op"),
            MergeCfg(on=["customer_id"], op_column="op"),
        ],
    ),
    input_tables=["capture/order_changes", "capture/customer_changes"],
)
def load_changes(order_changes: TableFrameSpec, customer_changes: TableFrameSpec):
    return order_changes, customer_changes
```

When completing a merge operation, Tabsdata first writes the data to a temporary Redshift table, runs Redshift's native `MERGE` statement to apply the changes to the target table, then drops the temporary table.

A merge uses the column provided for the `on` argument in `merge_cfg` as the primary key for the table, ignoring any existing table constraints within Redshift (Redshift does not enforce primary key or unique constraints).

If a merge also needs to support schema changes, an additional `schema_evolution="update"` argument needs to be passed. See [Schema evolution](#schema-evolution).

Merge with schema evolution example

```python
from tabsdatak.api import subscriber, TableFrameSpec
from tabsdatak.conn.redshift import MergeCfg, RedshiftDest

@subscriber(
    destination=RedshiftDest(
        tables=["orders"],
        if_table_exists="merge",
        merge_cfg=[MergeCfg(on=["order_id"], op_column="op")],
        schema_evolution="update",
    ),
    input_tables=["capture/order_changes"],
)
def load_orders(changes: TableFrameSpec) -> TableFrameSpec:
    return changes
```

#### Merge mode

Redshift's native `MERGE` cannot tell an insert from an update, meaning an insert for an existing row is run as an update rather than being skipped. An update for a missing row is run as an insert. The `redshift.merge_mode` key of `dest_cfg` decides how a merge writes the rows marked `i` and `u` in these scenarios:

| Row operation | Row in table | `"redshift"` | `"sql"` |
| --- | --- | --- | --- |
| `i` | No | Inserted | Inserted |
| `i` | Yes | Updated | Skipped |
| `u` | Yes | Updated | Updated |
| `u` | No | Inserted | Skipped |

`"redshift"` mode runs one `MERGE` statement while `"sql"` mode runs an `UPDATE` and an `INSERT` instead. `sql` mode is intended to behave like a merge on Snowflake, BigQuery or Databricks where improper inserts or updates are skipped. However, `redshift` mode is recommended by AWS.

Merge mode example

```python
from tabsdatak.api import subscriber, TableFrameSpec
from tabsdatak.conn.redshift import MergeCfg, RedshiftDest

@subscriber(
    destination=RedshiftDest(
        tables=["orders"],
        if_table_exists="merge",
        merge_cfg=[MergeCfg(on=["order_id"], op_column="op")],
        dest_cfg={"redshift.merge_mode": "sql"},
    ),
    input_tables=["capture/order_changes"],
)
def load_orders(changes: TableFrameSpec) -> TableFrameSpec:
    return changes
```

### Schema evolution

The `schema_evolution` parameter decides write behavior when the Tabsdata Table and Redshift Table schemas diverge:

-   `"strict"` mode fails the function run if the Tabsdata Table has a column the Redshift Table lacks. The exception is the `watermark_column` parameter, which creates a new Redshift Table column that stamps the Tabsdata transaction ID for the row.
-   `"update"` adds new columns.

When schemas between a Tabsdata Table and Redshift Table diverge, schema evolution only adds or widens columns. Tabsdata never drops, modifies, or narrows columns within the Redshift Table. The only exception is `VARCHAR` columns, which may be widened.

If a Tabsdata Table column has a wider type than the Redshift Table column, (a 64-bit integer written into an `INTEGER` column), Tabsdata will not immediately fail the run as long as all values within the Tabsdata Table column fit the Redshift Table column width.

If `transactional=True` is set, Tabsdata will roll back schema changes to a Redshift table if a subscriber fails during execution. The only exception to this rule is if a `VARCHAR` column is lengthened, as redshift does not allow widening columns within a write transaction. If a `VARCHAR` column is lengthened during a subscriber run that fails, the column stays lengthened.

### Data types Conversion

Below are how Tabsdata converts column types from Tabsdata Tables over to Redshift Tables.

| Tabsdata type | Redshift type | Note |
| --- | --- | --- |
| Boolean | `BOOLEAN` |  |
| Int8, Int16 | `SMALLINT` | Redshift has no one-byte integer. |
| Int32 | `INTEGER` |  |
| Int64 | `BIGINT` |  |
| UInt8 | `SMALLINT` | An unsigned integer lands in the next wider signed type. |
| UInt16 | `INTEGER` |  |
| UInt32 | `BIGINT` |  |
| UInt64 | `DECIMAL(20,0)` |  |
| Float32 | `REAL` |  |
| Float64 | `DOUBLE PRECISION` |  |
| Decimal(p, s) | `DECIMAL(p,s)` | Precision up to 38. |
| String, Categorical, Enum | `VARCHAR(65535)` | A value longer than 65535 bytes fails the load. |
| Binary | `VARBYTE(16777216)` |  |
| Date | `DATE` |  |
| Datetime | `TIMESTAMP` | Microseconds. Nanoseconds are cut off. |
| Datetime with time zone | `TIMESTAMPTZ` | Microseconds. |
| Time | `TIMESTAMP` | Redshift cannot load a time of day from Parquet. A time lands on the date 1970-01-01. `09:30:15` reads back as `1970-01-01 09:30:15`. |
| Duration | `BIGINT` | The count of microseconds. |
| List, Struct | `SUPER` | Loaded as JSON, such as `[1,2]` or `{"a":1}`. |
