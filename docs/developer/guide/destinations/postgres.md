# Postgres Destination

> Reference for the Tabsdata Postgres destination: write modes, schema evolution, and the connection.

Source: https://docs.tabsdata.com/developer/guide/destinations/postgres

The `PostgresDest` connector can be used by a subscriber function to write data from Tabsdata tables into Postgres tables.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.postgres import PostgresDest


@subscriber(
    destination=PostgresDest(
        tables=["orders"],
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

## Prerequisites

-   A Postgres database.
-   A Postgres user that can write to the destination schemas. See [Permissions](#permissions).

## Step 1: Postgres Connection Setup

In order for a subscriber to write to Postgres, Tabsdata needs to know what database to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your Postgres database. Tabsdata functions within that collection use the connection to access your database at runtime.

A subscriber uses a `PostgresDestConn` connection.

conn-postgres-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.postgres:PostgresDestConn
spec:
  uri: 'postgres://db.internal:5432/warehouse'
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
    tdk connection template --type postgres-sql-out --file conn-postgres-out.yaml
    ```
    
2.  Edit the file with your Postgres connection details and credentials. Fill in the following fields:
    
    -   `uri`: SQLAlchemy-style URI, `postgres://host:port/database`
    -   `user`: Postgres user name
    -   `password`: password of the Postgres user
    
    The optional fields are described in [Connection parameters](#connection-parameters).
    
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-postgres-out.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name postgres_out --conn-file conn-postgres-out.yaml
    
    # update an existing collection
    tdk collection update --name postgres_out --conn-file conn-postgres-out.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a password, run `tdk collection update --name postgres_out --conn-file conn-postgres-out.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `PostgresDest`, the connector of its `PostgresDestConn` connection. Transformers go in a collection of their own.
-   Tabsdata checks the connection document when the collection is created. It does not connect to Postgres then. A bad host, credential or permission fails when the subscriber runs.
-   Creating a source or destination collection requires permission to manage the project.

## Step 2: Postgres Subscriber Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata subscriber function. The subscriber is where you specify the Tabsdata tables you want to write and which Postgres tables you want to write them into.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.postgres import PostgresDest


@subscriber(
    destination=PostgresDest(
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
    

`write_orders` writes the `orders` Tabsdata table into the `orders` table of the connection user's default schema, usually `public`.

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your Postgres connection:
    
    ```bash
    tdk fn register --coll postgres_out --path write_orders.py::write_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into Postgres as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function, like a subscriber or a publisher, to read or write data in external systems. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems during execution.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to Postgres in Tabsdata.
2.  Build a Tabsdata subscriber that uses the Postgres connector and the connection created in the previous step to write into Postgres.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Postgres Connection

conn-postgres-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.postgres:PostgresDestConn
spec:
  uri: 'postgres://db.internal:5432/warehouse'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_writer'
      password: 'secret:example-password'
  conn_cfg:
    sslmode: 'verify-full'
    sslrootcert: '/etc/tabsdata/pg-ca.pem'
    connect_timeout: 10
    application_name: 'tabsdata'
```

### Connection parameters

parameter

`uri`strrequired

SQLAlchemy-style Postgres URI, `postgres://host:port/database`. `postgresql://` and `postgresql+psycopg2://` are accepted too.

parameter

UserPasswordrequired

User and password Tabsdata connects to Postgres with.

parameter

`credentials.spec.user`strrequired

Postgres user name.

parameter

`credentials.spec.password`strrequired

Password of the Postgres user.

parameter

`conn_cfg`dictoptional

libpq connection parameters: TLS settings, timeouts, keepalives and session settings. See [`conn_cfg` keywords](#conn_cfg-keywords).

#### `conn_cfg` keywords

`conn_cfg` takes libpq connection parameters. SQLAlchemy passes them to psycopg2 as `connect_args`. The host, port, database, user and password come from `uri` and `credentials`. Keep them out of `conn_cfg`.

| Keyword | Type | Default | Description |
| --- | --- | --- | --- |
| `sslmode` | `str` | `prefer` | TLS mode: `disable`, `allow`, `prefer`, `require`, `verify-ca` or `verify-full`. |
| `sslrootcert` | `str` | Not set | Path to the PEM file of the CA certificates that signed the server's certificate. |
| `sslcert` | `str` | Not set | Path to the client certificate, for servers that require one. |
| `sslkey` | `str` | Not set | Path to the private key of `sslcert`. |
| `connect_timeout` | `int` | Not set | Seconds to wait while opening a connection. Not set or `0` waits indefinitely. |
| `application_name` | `str` | Not set | Name the server shows for the session, for example in `pg_stat_activity`. |
| `options` | `str` | Not set | Server settings for the session, written as command-line options, for example `-c statement_timeout=600000`. |
| `keepalives` | `int` | `1` | `0` turns TCP keepalives off. |
| `keepalives_idle` | `int` | System default | Seconds of inactivity before the first keepalive is sent. |
| `keepalives_interval` | `int` | System default | Seconds between keepalives that get no answer. |
| `keepalives_count` | `int` | System default | Keepalives that can go unanswered before the connection is dropped. |

With the default `sslmode`, `prefer`, the connection tries TLS first. It falls back to an unencrypted connection when the server does not support TLS. The server certificate is checked only with `verify-ca` or `verify-full`. `verify-full` also checks that the certificate's host name matches the host in `uri`.

The certificate and key files must exist where Tabsdata runs the function.

### Subscriber function

write\_orders.py

```python
import logging

from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.postgres import PostgresDest


@subscriber(
    destination=PostgresDest(
        tables=["orders"],
        if_table_exists="append",
        schema_evolution="strict",
        transactional=True,
        dest_cfg={
            "postgres.logging_level": logging.INFO,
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

`postgres.logging_level`intoptionaldefault: logging.ERROR

Log level of the connector in the function's log, as a Python logging level.

parameter

`tabsdata.sql.chunk_size`intoptionaldefault: 100000

Number of rows the connector inserts into Postgres at a time.

### Subscriber Write Behavior

The `if_table_exists` argument controls how Tabsdata writes to an existing Postgres table.

-   `"append"` (default) adds rows to the existing table.
-   `"replace"` empties the existing table with `TRUNCATE TABLE`, then writes the incoming rows.

If the destination table doesn't exist when the subscriber runs, Tabsdata creates the table using the schema of the incoming TableFrame. Tabsdata makes all columns nullable and does not declare a primary key.

To configure keys, indexes or partitioning, create the Postgres table manually before the subscriber's first run. Tabsdata writes into an existing table by column name. `"replace"` keeps the table's definition.

During runtime, the subscriber inserts the rows of each Tabsdata table in batches of `tabsdata.sql.chunk_size` rows, 100,000 by default.

A Postgres subscriber can pass a `TableFrame` or `None` as output. Passing `None` implies no data has changed and leaves its Postgres table untouched. Passing an empty `TableFrame` during `append` write modes also leaves the Postgres table untouched. However, passing an empty `TableFrame` during `replace` write modes empties the Postgres table.

`if_table_exists` applies to every table in `tables`. To replace some tables and append to others, use two subscribers.

Multiple tables example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.postgres import PostgresDest


@subscriber(
    destination=PostgresDest(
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

The Postgres user needs `USAGE` on the schemas of the destination tables. It also needs `CREATE` on those schemas for missing tables and `INSERT` on existing tables.

With `if_table_exists="replace"`, the user also needs `TRUNCATE` on the table. With `schema_evolution="update"`, the user must own the table. Postgres runs `ALTER TABLE` only for the table owner. A table Tabsdata creates is owned by the connection's user.

#### Table names

A table name passed into the `tables` parameter has at most two parts, the schema and table (`sales.orders`). If a schema is not provided (`orders`) within the function, the table is written to the default schema of the connection's user, usually `public`.

A name with a database part (`warehouse.sales.orders`) is accepted when the function is registered. It fails when the subscriber runs. Set the database in the connection's `uri` instead.

Postgres stores unquoted names in lowercase. Tabsdata quotes a name that has an uppercase letter. `Orders` and `ORDERS` each write to a separate table with that exact name, not to `orders`. A table listed twice in `tables` is refused, also in another case (`orders` and `ORDERS`) or quoting (`"orders"`).

#### Transactions

With `transactional=True`, the default setting, every table write of a subscriber runs in a single transaction. If a subscriber fails part way, the rows already written to Postgres are rolled back.

Postgres runs `CREATE TABLE`, `ALTER TABLE` and `TRUNCATE TABLE` inside the transaction. If a subscriber fails part way, the tables it created and the columns it added are rolled back too. A table emptied by `"replace"` keeps its rows.

If the connection to Postgres fails during a write, Tabsdata retries the whole write every 5 seconds, for up to 5 minutes.

#### Schema evolution

The `schema_evolution` parameter decides write behavior when the Tabsdata Table and Postgres Table schemas diverge:

-   `"strict"` (default) mode fails the function run if the Tabsdata Table has a column the Postgres Table lacks.
-   `"update"` adds new columns and widens number columns the Tabsdata Table has outgrown: a larger integer, double precision, or a decimal that keeps every digit.

Under `"strict"`, if a Tabsdata Table column has a wider number type than the Postgres Table column (a 64-bit integer written into an `INTEGER` column), Tabsdata will not fail the run as long as all values within the Tabsdata Table column fit the Postgres Table column.

A column the Tabsdata Table lacks stays in the Postgres Table and is written as null under either setting. Other type differences are left to Postgres. A value a column cannot hold fails the write.

Postgres stores unquoted column names in lowercase. Tabsdata quotes a column name that has an uppercase letter. A Tabsdata Table column `Amount` does not match the Postgres Table column `amount`. Under `"strict"` the write fails. Under `"update"` Tabsdata adds `"Amount"` as a separate column. `amount` is then written as null. Use lowercase column names.

See [Schema Evolution](https://docs.tabsdata.com/developer/guide/connectors/schema-evolution) for how the setting works on every destination.

#### Data types

Column types are picked only when Tabsdata creates a missing table.

A `Datetime` with a time zone is stored without its offset. A `Decimal` column keeps its precision and scale.

### Operational notes

-   Every function in the collection uses the same connection. Use another collection when functions need another database or another set of credentials.

### Errors

| Code | When |
| --- | --- |
| `POSTGRES_1` | The connection document is not valid (collection create or update). The message names the field. |
| `POSTGRES-19` | `uri` does not start with `postgres://` or `postgresql://`, with an optional `+driver` (collection create or update). |
| `POSTGRES_4` | A subscriber setting is not valid (function registration). The message names it. |
| `CONN-29` | A table name has more than three parts (function registration). |
| `CONN-37` | A table is listed twice in `tables`, also in another case or quoting (function registration). |
| `POSTGRES_8` | Tabsdata could not connect to Postgres after 5 minutes of retries (subscriber run). Check `uri`, `credentials`, `conn_cfg` and the network policy. |
| `POSTGRES_9` | A statement failed in Postgres (subscriber run). The message gives the tables of the write and the cause. |
| `SQL_COMMON_10` | Under `schema_evolution="strict"`, a returned table has a column the destination table lacks, or a number that does not fit its column (subscriber run). |
