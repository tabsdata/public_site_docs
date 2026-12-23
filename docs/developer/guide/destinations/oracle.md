# Oracle Destination

> Reference for the Tabsdata Oracle destination: write modes, schema evolution, and the connection.

Source: https://docs.tabsdata.com/developer/guide/destinations/oracle

The `OracleDest` connector can be used by a subscriber function to write data from Tabsdata tables into Oracle tables.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.oracle import OracleDest


@subscriber(
    destination=OracleDest(
        tables=["orders"],
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

## Prerequisites

-   An Oracle database.
-   An Oracle user that can write to the destination schemas. See [Permissions](#permissions).

## Step 1: Oracle Connection Setup

In order for a subscriber to write to Oracle, Tabsdata needs to know what database to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your Oracle database. Tabsdata functions within that collection use the connection to access your database at runtime.

A subscriber uses a `OracleDestConn` connection.

conn-oracle-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.oracle:OracleDestConn
spec:
  uri: 'oracle://db.internal:1521/?service_name=warehouse'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_writer'
      password: 'secret:example-password'
```

-   required
    
-   required
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type oracle-sql-out --file conn-oracle-out.yaml
    ```
    
2.  Edit the file with your Oracle connection details and credentials. Fill in the following fields:
    
    -   `uri`: SQLAlchemy-style URI, `oracle://host:port/?service_name=service`
    -   `user`: Oracle user name
    -   `password`: password of the Oracle user
    
    The optional fields are described in [Connection parameters](#connection-parameters).
    
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-oracle-out.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name oracle_out --conn-file conn-oracle-out.yaml
    
    # update an existing collection
    tdk collection update --name oracle_out --conn-file conn-oracle-out.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a password, run `tdk collection update --name oracle_out --conn-file conn-oracle-out.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `OracleDest`, the connector of its `OracleDestConn` connection. Transformers go in a collection of their own.
-   Tabsdata checks the connection document when the collection is created. It does not connect to Oracle then. A bad host, credential or permission fails when the subscriber runs.
-   Creating a source or destination collection requires permission to manage the project.

## Step 2: Oracle Subscriber Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata subscriber function. The subscriber is where you specify the Tabsdata tables you want to write and which Oracle tables you want to write them into.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.oracle import OracleDest


@subscriber(
    destination=OracleDest(
        tables=[
            "orders",
        ],
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

-   required
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    

`write_orders` writes the `orders` Tabsdata table into the `orders` table of the connection user's schema.

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your Oracle connection:
    
    ```bash
    tdk fn register --coll oracle_out --path write_orders.py::write_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into Oracle as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function, like a subscriber or a publisher, to read or write data in external systems. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems during execution.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to Oracle in Tabsdata.
2.  Build a Tabsdata subscriber that uses the Oracle connector and the connection created in the previous step to write into Oracle.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Oracle Connection

conn-oracle-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.oracle:OracleDestConn
spec:
  uri: 'oracle://db.internal:1521/?service_name=warehouse'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_writer'
      password: 'secret:example-password'
  conn_cfg:
    tcp_connect_timeout: 10
    retry_count: 3
    retry_delay: 5
    expire_time: 5
```

### Connection parameters

parameter

`uri`strrequired

SQLAlchemy-style Oracle URI, `oracle://host:port/?service_name=service`. `oracle://host:port/sid` connects by SID instead. `oracle+oracledb://` is accepted too.

parameter

UserPasswordrequired

User and password Tabsdata connects to Oracle with.

parameter

`credentials.spec.user`strrequired

Oracle user name.

parameter

`credentials.spec.password`strrequired

Password of the Oracle user.

parameter

`conn_cfg`dictoptional

python-oracledb connection keywords: timeouts, retries, keepalive and session settings. See [`conn_cfg` keywords](#conn_cfg-keywords).

#### `conn_cfg` keywords

`conn_cfg` takes keyword arguments of `oracledb.connect`. SQLAlchemy passes them to python-oracledb as `connect_args`. The connector uses python-oracledb in thin mode. It needs no Oracle Client libraries. The host, port, service name or SID, user and password come from `uri` and `credentials`. Keep them out of `conn_cfg`.

| Keyword | Type | Default | Description |
| --- | --- | --- | --- |
| `tcp_connect_timeout` | `float` | `20.0` | Seconds to wait while opening a connection to the database host. |
| `retry_count` | `int` | `0` | Times a failed connection attempt is retried before the connection fails. |
| `retry_delay` | `int` | `1` | Seconds to wait before each retry. |
| `expire_time` | `int` | `0` | Minutes between keepalive probes. `0` turns keepalive off. |
| `sdu` | `int` | `8192` | Requested Session Data Unit size, in bytes. The size used is the lower of this value and the database's own SDU setting. Larger values can speed up large queries at the cost of memory. |
| `stmtcachesize` | `int` | `20` | Number of statements the connection caches. |
| `disable_oob` | `bool` | `false` | When `true`, out-of-band breaks are disabled. It has no effect on Windows. |
| `program` | `str` | Path of the Python executable | Program name Oracle Database records for the session. |
| `edition` | `str` | Not set | Edition the session uses, for edition-based redefinition. |

### Subscriber function

write\_orders.py

```python
import logging

from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.oracle import OracleDest


@subscriber(
    destination=OracleDest(
        tables=["orders"],
        if_table_exists="append",
        schema_evolution="strict",
        transactional=True,
        dest_cfg={
            "oracle.logging_level": logging.INFO,
            "tabsdata.sql.chunk_size": 50000,
        },
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

### Subscriber parameters

parameter

`tables`list\[str\]required

Destination tables, as `table` or `schema.table`. Each element maps by position to a value the subscriber function returns. See [Table names](#table-names).

parameter

`if_table_exists`"append" | "replace"optionaldefault: append

What a write does to a destination table that already exists. See [Subscriber Write Behavior](#subscriber-write-behavior).

parameter

`schema_evolution`"strict" | "update"optionaldefault: strict

What a write does when the returned table has a column the destination table lacks, or a wider number type. See [Schema evolution](#schema-evolution).

parameter

`transactional`booloptionaldefault: True

When `True`, every table write of a run runs in one transaction. See [Transactions](#transactions).

parameter

dictoptional

Additional destination configuration.

parameter

`oracle.logging_level`intoptionaldefault: logging.ERROR

Log level of the connector in the function's log, as a Python logging level.

parameter

`tabsdata.sql.chunk_size`intoptionaldefault: 100000

Number of rows the connector inserts into Oracle at a time.

### Subscriber Write Behavior

The `if_table_exists` argument controls how Tabsdata writes to an existing Oracle table.

-   `"append"` (default) adds rows to the existing table.
-   `"replace"` empties the existing table with `TRUNCATE TABLE`, then writes the incoming rows.

If the destination table doesn't exist when the subscriber runs, Tabsdata creates the table using the schema of the incoming TableFrame. Tabsdata makes all columns nullable and does not declare a primary key.

To configure keys, indexes or partitioning, create the Oracle table manually before the subscriber's first run. Tabsdata writes into an existing table by column name. `"replace"` keeps the table's definition.

During runtime, the subscriber inserts the rows of each Tabsdata table in batches of `tabsdata.sql.chunk_size` rows, 100,000 by default.

An Oracle subscriber can pass a `TableFrame` or `None` as output. Passing `None` implies no data has changed and leaves its Oracle table untouched. Passing an empty `TableFrame` during `append` write modes also leaves the Oracle table untouched. However, passing an empty `TableFrame` during `replace` write modes empties the Oracle table.

`if_table_exists` applies to every table in `tables`. To replace some tables and append to others, use two subscribers.

Multiple tables example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.oracle import OracleDest


@subscriber(
    destination=OracleDest(
        tables=[
            "sales.orders",
            "sales.order_lines",
        ],
    ),
    input_tables=["orders", "order_lines"],
)
def write_orders(
    orders: TableFrameSpec,
    order_lines: TableFrameSpec,
) -> tuple[TableFrameSpec, TableFrameSpec]:
    return orders, order_lines
```

#### Permissions

To write into its own schema, the Oracle user needs the `CREATE TABLE` privilege and a quota on its tablespace. To write into another schema, the user needs `CREATE ANY TABLE` for missing tables and `INSERT` on existing ones. The owner of that schema needs a quota on its tablespace.

In another schema, `if_table_exists="replace"` also needs `DROP ANY TABLE`. Oracle requires it for `TRUNCATE TABLE`. `schema_evolution="update"` also needs `ALTER` on the table.

#### Table names

A table name passed into the `tables` parameter has at most two parts, the schema and table (`sales.orders`). If a schema is not provided (`orders`) within the function, the table is written to the schema of the connection's user.

Oracle stores unquoted names in uppercase. `orders` and `ORDERS` both write to the `ORDERS` table. A mixed-case name (`Orders`) is quoted and creates a separate `Orders` table. A table listed twice in `tables`, also in another case or quoting, is refused.

#### Transactions

With `transactional=True`, the default setting, every table write of a subscriber runs in a single transaction. If a subscriber fails part way, the rows already written to Oracle are rolled back.

Oracle commits the open transaction before it runs `CREATE TABLE`, `ALTER TABLE` or `TRUNCATE TABLE`. These statements cannot be rolled back. If a subscriber that creates a table, adds a column or replaces a table fails part way, the rows written before that statement stay in Oracle. A table emptied by `"replace"` stays empty.

If the connection to Oracle fails during a write, Tabsdata retries the whole write every 5 seconds, for up to 5 minutes.

#### Schema evolution

The `schema_evolution` parameter decides write behavior when the Tabsdata Table and Oracle Table schemas diverge:

-   `"strict"` (default) mode fails the function run if the Tabsdata Table has a column the Oracle Table lacks.
-   `"update"` adds new columns and widens number columns the Tabsdata Table has outgrown: a larger integer, double precision, or a decimal that keeps every digit.

Under `"strict"`, if a Tabsdata Table column has a wider number type than the Oracle Table column (a 64-bit integer written into an `INTEGER` column), Tabsdata will not fail the run as long as all values within the Tabsdata Table column fit the Oracle Table column.

A column the Tabsdata Table lacks stays in the Oracle Table and is written as null under either setting. Other type differences are left to Oracle. A value a column cannot hold fails the write.

Oracle stores unquoted column names in uppercase. A lowercase Tabsdata Table column (`amount`) is written into the Oracle Table column `AMOUNT`. An uppercase Tabsdata Table column (`AMOUNT`) does not match `AMOUNT`. Tabsdata treats it as a new column. A write into an existing table then fails under either setting. Use lowercase column names.

See [Schema Evolution](https://docs.tabsdata.com/developer/guide/connectors/schema-evolution) for how the setting works on every destination.

#### Data types

Column types are picked only when Tabsdata creates a missing table.

Oracle has no time-of-day type. A `Time` value is written as a `TIMESTAMP` on 1970-01-01 (`09:30:15` becomes `1970-01-01 09:30:15`). A `Float32` or `Float64` column is created as `BINARY_FLOAT` or `BINARY_DOUBLE`. A `Datetime` with a time zone is stored without its offset. Oracle stores an empty string as null.

### Operational notes

-   Every function in the collection uses the same connection. Use another collection when functions need another database or another set of credentials.

### Errors

| Code | When |
| --- | --- |
| `ORACLE_1` | The connection document is not valid (collection create or update). The message names the field. |
| `ORACLE-10` | `uri` does not start with `oracle://`, with an optional `+driver` (collection create or update). |
| `ORACLE_4` | A subscriber setting is not valid (function registration). The message names it. |
| `CONN-29` | A table name has more than two parts (function registration). |
| `CONN-37` | A table is listed twice in `tables`, also in another case or quoting (function registration). |
| `ORACLE_8` | Tabsdata could not connect to Oracle after 5 minutes of retries (subscriber run). Check `uri`, `credentials`, `conn_cfg` and the network policy. |
| `ORACLE_9` | A statement failed in Oracle (subscriber run). The message gives the tables of the write and the cause. |
| `SQL_COMMON_10` | Under `schema_evolution="strict"`, a returned table has a column the destination table lacks, or a number that does not fit its column (subscriber run). |
