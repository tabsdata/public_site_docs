# MSSQL Destination

> Reference for the Tabsdata MSSQL destination: write modes, schema evolution, and the connection.

Source: https://docs.tabsdata.com/developer/guide/destinations/mssql

The `MSSQLDest` connector can be used by a subscriber function to write data from Tabsdata tables into MSSQL tables.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.mssql import MSSQLDest


@subscriber(
    destination=MSSQLDest(
        tables=["orders"],
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

## Prerequisites

-   An MSSQL database.
-   An MSSQL user that can write to the destination schemas. See [Permissions](#permissions).
-   The Microsoft ODBC Driver 18 for SQL Server, installed on the Tabsdata server. See [Installing Third-Party Database Drivers](https://docs.tabsdata.com/developer/server-admin/third-party-database-drivers).

## Step 1: MSSQL Connection Setup

In order for a subscriber to write to MSSQL, Tabsdata needs to know what database to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your MSSQL database. Tabsdata functions within that collection use the connection to access your database at runtime.

A subscriber uses a `MSSQLDestConn` connection.

conn-mssql-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.mssql:MSSQLDestConn
spec:
  uri: 'mssql+pyodbc://db.internal:1433/warehouse?driver=ODBC+Driver+18+for+SQL+Server'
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
    tdk connection template --type mssql-sql-out --file conn-mssql-out.yaml
    ```
    
2.  Edit the file with your MSSQL connection details and credentials. Fill in the following fields:
    
    -   `uri`: SQLAlchemy-style URI, `mssql+pyodbc://host:port/database?driver=ODBC+Driver+18+for+SQL+Server`
    -   `user`: MSSQL user name
    -   `password`: password of the MSSQL user
    
    The optional fields are described in [Connection parameters](#connection-parameters).
    
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-mssql-out.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name mssql_out --conn-file conn-mssql-out.yaml
    
    # update an existing collection
    tdk collection update --name mssql_out --conn-file conn-mssql-out.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a password, run `tdk collection update --name mssql_out --conn-file conn-mssql-out.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `MSSQLDest`, the connector of its `MSSQLDestConn` connection. Transformers go in a collection of their own.
-   Tabsdata checks the connection document when the collection is created. It does not connect to MSSQL then. A bad host, credential or permission fails when the subscriber runs.
-   Creating a source or destination collection requires permission to manage the project.

## Step 2: MSSQL Subscriber Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata subscriber function. The subscriber is where you specify the Tabsdata tables you want to write and which MSSQL tables you want to write them into.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.mssql import MSSQLDest


@subscriber(
    destination=MSSQLDest(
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
    

`write_orders` writes the `orders` Tabsdata table into the `orders` table of the connection user's default schema.

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your MSSQL connection:
    
    ```bash
    tdk fn register --coll mssql_out --path write_orders.py::write_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into MSSQL as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function, like a subscriber or a publisher, to read or write data in external systems. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems during execution.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to MSSQL in Tabsdata.
2.  Build a Tabsdata subscriber that uses the MSSQL connector and the connection created in the previous step to write into MSSQL.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### MSSQL Connection

conn-mssql-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.mssql:MSSQLDestConn
spec:
  uri: 'mssql+pyodbc://db.internal:1433/warehouse?driver=ODBC+Driver+18+for+SQL+Server'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_writer'
      password: 'secret:example-password'
  conn_cfg:
    timeout: 30
    Encrypt: 'yes'
    HostNameInCertificate: 'db.internal.example.com'
```

### Connection parameters

parameter

`uri`strrequired

SQLAlchemy-style MSSQL URI, `mssql+pyodbc://host:port/database?driver=ODBC+Driver+18+for+SQL+Server`. The `driver` value names the ODBC driver installed on the Tabsdata server. A raw ODBC connection string, `DRIVER=...;SERVER=...;DATABASE=...`, is accepted too.

parameter

UserPasswordrequired

User and password Tabsdata connects to MSSQL with.

parameter

`credentials.spec.user`strrequired

MSSQL user name.

parameter

`credentials.spec.password`strrequired

Password of the MSSQL user.

parameter

`conn_cfg`dictoptional

Keyword arguments of the `pyodbc` driver. See [`conn_cfg` keywords](#conn_cfg-keywords).

#### `conn_cfg` keywords

`conn_cfg` passes its keys to `pyodbc.connect`, the driver the connector uses. Apart from `timeout`, every key is added to the ODBC connection string as `key=value`. Use the connection string keywords of the Microsoft ODBC Driver 18 for SQL Server.

| Key | Sets |
| --- | --- |
| `timeout` | Seconds to wait for the login. `0`, the default, uses the database's default timeout. |
| `Encrypt` | `'yes'` (the driver's default), `'no'` or `'strict'`. |
| `TrustServerCertificate` | `'yes'` accepts the server's certificate without checking it. Defaults to `'no'`. |
| `HostNameInCertificate` | Host name the server's certificate must carry, when it differs from the host in `uri`. |
| `MultiSubnetFailover` | `'yes'` for an Always On availability group listener whose replicas are in several subnets. |

The other keywords are listed in [Microsoft's connection string keywords](https://learn.microsoft.com/en-us/sql/connect/odbc/dsn-connection-string-attribute).

### Subscriber function

write\_orders.py

```python
import logging

from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.mssql import MSSQLDest


@subscriber(
    destination=MSSQLDest(
        tables=["orders"],
        if_table_exists="append",
        schema_evolution="strict",
        transactional=True,
        dest_cfg={
            "mssql.logging_level": logging.INFO,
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

`mssql.logging_level`intoptionaldefault: logging.ERROR

Log level of the connector in the function's log, as a Python logging level.

parameter

`tabsdata.sql.chunk_size`intoptionaldefault: 100000

Number of rows the connector inserts into MSSQL at a time.

### Subscriber Write Behavior

The `if_table_exists` argument controls how Tabsdata writes to an existing MSSQL table.

-   `"append"` (default) adds rows to the existing table.
-   `"replace"` empties the existing table with `TRUNCATE TABLE`, then writes the incoming rows.

If the destination table doesn't exist when the subscriber runs, Tabsdata creates the table using the schema of the incoming TableFrame. Tabsdata makes all columns nullable and does not declare a primary key.

To configure keys, indexes or partitioning, create the MSSQL table manually before the subscriber's first run. Tabsdata writes into an existing table by column name. `"replace"` keeps the table's definition.

During runtime, the subscriber inserts the rows of each Tabsdata table in batches of `tabsdata.sql.chunk_size` rows, 100,000 by default.

An MSSQL subscriber can pass a `TableFrame` or `None` as output. Passing `None` implies no data has changed and leaves its MSSQL table untouched. Passing an empty `TableFrame` during `append` write modes also leaves the MSSQL table untouched. However, passing an empty `TableFrame` during `replace` write modes empties the MSSQL table.

`if_table_exists` applies to every table in `tables`. To replace some tables and append to others, use two subscribers.

Multiple tables example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.mssql import MSSQLDest


@subscriber(
    destination=MSSQLDest(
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

The MSSQL user needs the `CREATE TABLE` permission in the database, plus `ALTER` and `INSERT` on the schemas of the destination tables. Tabsdata does not create schemas.

`ALTER` also covers the `TRUNCATE TABLE` of `if_table_exists="replace"` and the column changes of `schema_evolution="update"`.

#### Table names

A table name passed into the `tables` parameter has at most two parts, the schema and table (`sales.orders`). If a schema is not provided (`orders`) within the function, the table is written to the default schema of the connection's user, usually `dbo`.

A name with a database part (`warehouse.sales.orders`) is accepted when the function is registered. It fails when the subscriber runs. Set the database in the connection's `uri` instead.

A table listed twice in `tables` is refused, also in another case (`orders` and `ORDERS`) or quoted with brackets (`[orders]`).

#### Transactions

With `transactional=True`, the default setting, every table write of a subscriber runs in a single transaction. If a subscriber fails part way, the rows already written to MSSQL are rolled back.

If the connection to MSSQL fails during a write, Tabsdata retries the whole write every 5 seconds, for up to 5 minutes.

#### Schema evolution

The `schema_evolution` parameter decides write behavior when the Tabsdata Table and MSSQL Table schemas diverge:

-   `"strict"` (default) mode fails the function run if the Tabsdata Table has a column the MSSQL Table lacks.
-   `"update"` adds new columns and widens number columns the Tabsdata Table has outgrown: a larger integer, double precision, or a decimal that keeps every digit.

Under `"strict"`, if a Tabsdata Table column has a wider number type than the MSSQL Table column (a 64-bit integer written into an `INTEGER` column), Tabsdata will not fail the run as long as all values within the Tabsdata Table column fit the MSSQL Table column.

A column the Tabsdata Table lacks stays in the MSSQL Table and is written as null under either setting. Other type differences are left to MSSQL. A value a column cannot hold fails the write.

Column names are matched in any case. A Tabsdata Table column `Amount` is written into an MSSQL Table column `amount`.

See [Schema Evolution](https://docs.tabsdata.com/developer/guide/connectors/schema-evolution) for how the setting works on every destination.

#### Data types

Column types are picked only when Tabsdata creates a missing table.

A `Datetime` with a time zone is created as a `DATETIMEOFFSET` column. The column keeps the offset.

### Operational notes

-   Every function in the collection uses the same connection. Use another collection when functions need another database or another set of credentials.

### Errors

| Code | When |
| --- | --- |
| `MSSQL_1` | The connection document is not valid (collection create or update). The message names the field. |
| `MSSQL-10` | `uri` does not start with `mssql://`, with an optional `+driver`, and is not an ODBC connection string (collection create or update). |
| `MSSQL_4` | A subscriber setting is not valid (function registration). The message names it. |
| `CONN-29` | A table name has more than three parts (function registration). |
| `CONN-37` | A table is listed twice in `tables`, also in another case or quoting (function registration). |
| `MSSQL_8` | Tabsdata could not connect to MSSQL after 5 minutes of retries (subscriber run). Check `uri`, `credentials`, `conn_cfg` and the network policy. |
| `MSSQL_9` | A statement failed in MSSQL (subscriber run). The message gives the tables of the write and the cause. |
| `SQL_COMMON_10` | Under `schema_evolution="strict"`, a returned table has a column the destination table lacks, or a number that does not fit its column (subscriber run). |
