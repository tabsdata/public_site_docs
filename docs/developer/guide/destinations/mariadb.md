# MariaDB Destination

> Reference for the Tabsdata MariaDB destination: write modes, schema evolution, and the connection.

Source: https://docs.tabsdata.com/developer/guide/destinations/mariadb

The `MySQLDest` connector can be used by a subscriber function to write data from Tabsdata tables into MariaDB tables.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.mysql import MySQLDest


@subscriber(
    destination=MySQLDest(
        tables=["orders"],
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

## Prerequisites

-   A MariaDB database.
-   A MariaDB user that can write to the destination databases. See [Permissions](#permissions).

## Step 1: MariaDB Connection Setup

In order for a subscriber to write to MariaDB, Tabsdata needs to know what database to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your MariaDB database. Tabsdata functions within that collection use the connection to access your database at runtime.

A subscriber uses a `MySQLDestConn` connection.

conn-mariadb-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.mysql:MySQLDestConn
spec:
  uri: 'mariadb://db.internal:3306/warehouse'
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
    tdk connection template --type mysql-sql-out --file conn-mariadb-out.yaml
    ```
    
2.  Edit the file with your MariaDB connection details and credentials. Fill in the following fields:
    
    -   `uri`: SQLAlchemy-style URI, `mariadb://host:port/database`
    -   `user`: MariaDB user name
    -   `password`: password of the MariaDB user
    
    The optional fields are described in [Connection parameters](#connection-parameters).
    
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-mariadb-out.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name mariadb_out --conn-file conn-mariadb-out.yaml
    
    # update an existing collection
    tdk collection update --name mariadb_out --conn-file conn-mariadb-out.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a password, run `tdk collection update --name mariadb_out --conn-file conn-mariadb-out.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `MySQLDest`, the connector of its `MySQLDestConn` connection. Transformers go in a collection of their own.
-   Tabsdata checks the connection document when the collection is created. It does not connect to MariaDB then. A bad host, credential or permission fails when the subscriber runs.
-   Creating a source or destination collection requires permission to manage the project.

## Step 2: MariaDB Subscriber Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata subscriber function. The subscriber is where you specify the Tabsdata tables you want to write and which MariaDB tables you want to write them into.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.mysql import MySQLDest


@subscriber(
    destination=MySQLDest(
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
    

`write_orders` writes the `orders` Tabsdata table into the `orders` table of the connection's database.

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your MariaDB connection:
    
    ```bash
    tdk fn register --coll mariadb_out --path write_orders.py::write_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into MariaDB as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function, like a subscriber or a publisher, to read or write data in external systems. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems during execution.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to MariaDB in Tabsdata.
2.  Build a Tabsdata subscriber that uses the MariaDB connector and the connection created in the previous step to write into MariaDB.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### MariaDB Connection

conn-mariadb-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.mysql:MySQLDestConn
spec:
  uri: 'mariadb://db.internal:3306/warehouse'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_writer'
      password: 'secret:example-password'
  conn_cfg:
    connect_timeout: 30
    ssl_ca: '/etc/tabsdata/certs/mariadb-ca.pem'
    ssl_verify_identity: true
```

### Connection parameters

parameter

`uri`strrequired

SQLAlchemy-style MariaDB URI, `mariadb://host:port/database`.

parameter

UserPasswordrequired

User and password Tabsdata connects to MariaDB with.

parameter

`credentials.spec.user`strrequired

MariaDB user name.

parameter

`credentials.spec.password`strrequired

Password of the MariaDB user.

parameter

`conn_cfg`dictoptional

Keyword arguments of the `pymysql` driver. See [`conn_cfg` keywords](#conn_cfg-keywords).

#### `conn_cfg` keywords

`conn_cfg` passes its keys to `pymysql.connect`, the driver the connector uses. Each key is a keyword of `pymysql.connect`, with no prefix. These keywords set timeouts, TLS and the session:

| Key | Sets |
| --- | --- |
| `connect_timeout` | Seconds to wait for the connection to open. Defaults to `10`. |
| `read_timeout` | Seconds to wait for a read from the server. Defaults to no limit. |
| `write_timeout` | Seconds to wait for a write to the server. Defaults to no limit. |
| `ssl_ca` | Path of the PEM file with the CA certificate that signed the server's certificate. |
| `ssl_cert` | Path of the PEM file with the client certificate. |
| `ssl_key` | Path of the PEM file with the private key of the client certificate. |
| `ssl_verify_cert` | `true` checks that the server's certificate is valid. |
| `ssl_verify_identity` | `true` checks that the server's host name matches its certificate. |
| `ssl_disabled` | `true` turns TLS off, even when the server offers it. |
| `init_command` | SQL statement run when each connection opens, such as `SET time_zone = '+00:00'`. |

File paths are paths on the Tabsdata server. A key that is not a keyword of `pymysql.connect` fails the subscriber run. The other keywords are listed in the [PyMySQL documentation](https://pymysql.readthedocs.io/en/latest/modules/connections.html).

### Subscriber function

write\_orders.py

```python
import logging

from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.mysql import MySQLDest


@subscriber(
    destination=MySQLDest(
        tables=["orders"],
        if_table_exists="append",
        schema_evolution="strict",
        transactional=True,
        dest_cfg={
            "mysql.logging_level": logging.INFO,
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

Destination tables, as `table` or `database.table`. Each element maps by position to a value the subscriber function returns. See [Table names](#table-names).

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

`mysql.logging_level`intoptionaldefault: logging.ERROR

Log level of the connector in the function's log, as a Python logging level.

parameter

`tabsdata.sql.chunk_size`intoptionaldefault: 100000

Number of rows the connector inserts into MariaDB at a time.

### Subscriber Write Behavior

The `if_table_exists` argument controls how Tabsdata writes to an existing MariaDB table.

-   `"append"` (default) adds rows to the existing table.
-   `"replace"` empties the existing table with `TRUNCATE TABLE`, then writes the incoming rows.

If the destination table doesn't exist when the subscriber runs, Tabsdata creates the table using the schema of the incoming TableFrame. Tabsdata makes all columns nullable and does not declare a primary key.

To configure keys, indexes or partitioning, create the MariaDB table manually before the subscriber's first run. Tabsdata writes into an existing table by column name. `"replace"` keeps the table's definition.

During runtime, the subscriber inserts the rows of each Tabsdata table in batches of `tabsdata.sql.chunk_size` rows, 100,000 by default.

A MariaDB subscriber can pass a `TableFrame` or `None` as output. Passing `None` implies no data has changed and leaves its MariaDB table untouched. Passing an empty `TableFrame` during `append` write modes also leaves the MariaDB table untouched. However, passing an empty `TableFrame` during `replace` write modes empties the MariaDB table.

`if_table_exists` applies to every table in `tables`. To replace some tables and append to others, use two subscribers.

Multiple tables example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.mysql import MySQLDest


@subscriber(
    destination=MySQLDest(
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

The MariaDB user needs the `CREATE` and `INSERT` privileges on the databases of the destination tables. Tabsdata does not create databases.

With `if_table_exists="replace"`, the user also needs `DROP`. MariaDB requires it for `TRUNCATE TABLE`. With `schema_evolution="update"`, the user also needs `ALTER`.

#### Table names

A table name passed into the `tables` parameter has at most two parts, the database and table (`sales.orders`). If a database is not provided (`orders`) within the function, the table is written to the database in the connection's `uri`.

A table listed twice in `tables` is refused, also when one of the names is quoted with backticks.

#### Transactions

With `transactional=True`, the default setting, every table write of a subscriber runs in a single transaction. If a subscriber fails part way, the rows already written to MariaDB are rolled back.

MariaDB commits the open transaction before it runs `CREATE TABLE`, `ALTER TABLE` or `TRUNCATE TABLE`. These statements cannot be rolled back. If a subscriber that creates a table, adds a column or replaces a table fails part way, the rows written before that statement stay in MariaDB. A table emptied by `"replace"` stays empty.

If the connection to MariaDB fails during a write, Tabsdata retries the whole write every 5 seconds, for up to 5 minutes.

#### Schema evolution

The `schema_evolution` parameter decides write behavior when the Tabsdata Table and MariaDB Table schemas diverge:

-   `"strict"` (default) mode fails the function run if the Tabsdata Table has a column the MariaDB Table lacks.
-   `"update"` adds new columns and widens number columns the Tabsdata Table has outgrown: a larger integer, double precision, or a decimal that keeps every digit.

Under `"strict"`, if a Tabsdata Table column has a wider number type than the MariaDB Table column (a 64-bit integer written into an `INTEGER` column), Tabsdata will not fail the run as long as all values within the Tabsdata Table column fit the MariaDB Table column.

A column the Tabsdata Table lacks stays in the MariaDB Table and is written as null under either setting. Other type differences are left to MariaDB. A value a column cannot hold fails the write.

Column names are matched in any case. A Tabsdata Table column `Amount` is written into a MariaDB Table column `amount`.

See [Schema Evolution](https://docs.tabsdata.com/developer/guide/connectors/schema-evolution) for how the setting works on every destination.

#### Data types

Column types are picked only when Tabsdata creates a missing table.

MariaDB caps `DECIMAL` scale at 30. A decimal column with a larger scale is created with scale 30 (`Decimal(38, 35)` becomes `DECIMAL(38, 30)`). Digits past the 30th decimal place are lost. A `Datetime` with a time zone is stored without its offset.

### Operational notes

-   Every function in the collection uses the same connection. Use another collection when functions need another database or another set of credentials.

### Errors

| Code | When |
| --- | --- |
| `MYSQL_1` | The connection document is not valid (collection create or update). The message names the field. |
| `MYSQL-19` | `uri` does not start with `mariadb://` or `mysql://`, with an optional `+driver` (collection create or update). |
| `MYSQL_4` | A subscriber setting is not valid (function registration). The message names it. |
| `CONN-29` | A table name has more than two parts (function registration). |
| `CONN-37` | A table is listed twice in `tables`, also with other quoting (function registration). |
| `MYSQL_8` | Tabsdata could not connect to MariaDB after 5 minutes of retries (subscriber run). Check `uri`, `credentials` and the network policy. |
| `MYSQL_9` | A statement failed in MariaDB (subscriber run). The message gives the table and the cause. |
| `SQL_COMMON_10` | Under `schema_evolution="strict"`, a returned table has a column the destination table lacks, or a number that does not fit its column (subscriber run). |
