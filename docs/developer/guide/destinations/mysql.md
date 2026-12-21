# MySQL Destination

> Reference for the Tabsdata MySQL connector.

Source: https://docs.tabsdata.com/developer/guide/destinations/mysql

The MySQL connector lets Tabsdata run queries against MySQL and write tables into MySQL.

The `MySQLSrc` connector can be used by a publisher function to read data from MySQL into a Tabsdata table.

The `MySQLDest` connector can be used by a subscriber function to write data from a Tabsdata table into MySQL.

note

A connection URI that names the `mysql+mysqlconnector://` driver uses `mysql-connector-python`, which Tabsdata does not redistribute. Install it as described in [Installing Third-Party Database Drivers](https://docs.tabsdata.com/developer/server-admin/third-party-database-drivers).

The `MySQLDest` connector can be used by a subscriber function to write data from a Tabsdata table into MySQL.

The subscriber is registered in a collection created with a `MySQLDestConn` connection. The connection, and how to create the collection, are described in [Subscriber connection](#subscriber-connection), at the end of this page.

## Prerequisites

-   The MySQL server is reachable from the Tabsdata server.
-   The target database exists. The connector creates missing tables, but not the database.
-   The connection user can create missing destination tables and insert rows. With `if_table_exists="replace"`, it also needs to truncate tables, and with `schema_evolution="update"`, to alter them.

## Subscriber

Configure `MySQLDest` as the `destination` of a subscriber function to define which tables Tabsdata writes in MySQL.

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.mysql import MySQLDest

@subscriber(
    destination=MySQLDest(
        tables=[
            "orders",
        ],
    ),
    input_tables=["orders"],
)
def write_orders(orders):
    return orders
```

-   required
    
-   optional
    
-   optional
    

## Function Config Parameters

### `tables`

Defines the destination tables the subscriber writes to in MySQL.

Each element in `tables` represents one destination slot and maps positionally to a value returned by the subscriber function.

For example:

```python
MySQLDest(
    tables=[
        "vendors",
        "items",
    ],
)
```

### `if_table_exists`

Controls what happens when the destination table already has rows. `"append"` (the default) keeps inserting into the existing rows. `"replace"` empties the table (`TRUNCATE TABLE`) and inserts the returned frame; the table and its definition are kept. On both modes, `schema_evolution` decides what happens to a new or wider column. `TRUNCATE` commits implicitly, so if the insert fails the table is left empty.

A table the connector creates gets its column types from the returned frame, with every column nullable and no primary key. To choose keys, indexes or partitioning, create the table before the subscriber's first run; the connector writes into an existing table by column name, and `"replace"` keeps its definition. `if_table_exists` applies to every table the subscriber writes; use two subscribers to replace some tables and append to others.

### `schema_evolution`

`"strict"` (the default) or `"update"`. A refused write fails with `SQL_COMMON_10` before anything is written. The `ALTER` statements `"update"` runs commit implicitly, so they are not undone if the write fails. See [Schema evolution](#schema-evolution).

### `dest_cfg`

Sets additional destination configuration.

## Write behavior

Each entry in `tables` is one destination slot and maps by position to a value returned by the subscriber function. Returning `None` for a slot skips that write.

`if_table_exists="append"` keeps the rows already in the destination and inserts the returned rows. `"replace"` empties the table and inserts the returned frame, keeping the table's definition. On both modes, `schema_evolution="update"` adds new columns and widens number types; removing a column or changing a non-number type still needs a database migration before the subscriber runs.

### Schema evolution

`schema_evolution` decides what a write does when the returned frame has a column the destination table lacks, or a type wider than the column's. `"strict"`, the default, refuses a new column, and refuses a wider type unless its values fit the column. `"update"` changes the table to fit the frame. On MySQL, `"update"` uses [Iceberg schema evolution](https://docs.tabsdata.com/developer/guide/connectors/schema-evolution#native-and-iceberg-schema-evolution), applied by the connector, on `"append"` and `"replace"`: `ALTER TABLE … ADD` adds columns, and integers, decimals and floats are widened by digits or width. It never drops a column or changes a non-number type. `"merge"` is not supported.

## Operational notes

-   Without `trigger_by`, a publisher runs only when triggered manually, while a subscriber runs when any input table commits. Set `trigger_by` to change when the function runs.
-   Tabsdata checks the connection document when the collection is created, but it does not connect to MySQL then. A bad host, credential, query, or permission fails when the function runs.
-   Every function in the collection uses the same connection. Use another collection when functions need another database or another set of credentials.

## Subscriber connection

MySQL subscribers use `MySQLDestConn` to define the database connection and credentials used by the subscriber.

conn-mysql-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.mysql:MySQLDestConn
spec:
  uri: 'mysql://db.internal:3306/warehouse'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_reader'
      password: 'secret:example-password'
```

-   required
    
-   required
    
-   optional
    
-   optional
    

### Create the collection

A subscriber is registered in a destination collection, and a destination collection is created with its connection. Every function registered in the collection uses that connection.

Generate a connection template, which lists all the connection fields:

```bash
tdk connection template --type mysql-sql-out --file conn-mysql-out.yaml
```

Edit the template file with the MySQL connection information, check it, and create the collection with it:

```bash
tdk connection validate --file conn-mysql-out.yaml
```

```bash
tdk collection create --name mysql_out --conn-file conn-mysql-out.yaml
```

Then register the subscriber in the collection:

```bash
tdk fn register --coll mysql_out --path write_orders.py::write_orders
```

-   The collection goes in the `destinations` group, because the connection is a destination connection. `--group` can be left out; if it is given, it must be `destinations`.
-   `secret:<value>` gives a secret value in the file itself. `$secret:<ENV_VAR>` reads it from an environment variable when the collection is created, so the value never appears in the file. Either way, Tabsdata stores the secret separately, and the stored connection only shows a placeholder.
-   Functions in the collection must use the connector of its connection: `MySQLDest` for a collection created with `MySQLDestConn`. Transformers go in a collection of their own.
-   To change the connection later, for example to rotate a password, run `tdk collection update --name mysql_out --conn-file conn-mysql-out.yaml`. The connector cannot change; to use another one, create another collection.
-   Creating a source or destination collection requires permission to manage the project.

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

### Connection Config Parameters

#### `uri`

The SQLAlchemy-style connection URI: `mysql://host:port/database`. Written as a plain value here, but accepts `secret:` too.

#### `credentials`

The database user and password, spliced into the URI at connect time. `UserPassword` requires a `user` and `password`.

#### `entity_whitelist`

A YAML list of regular expressions, not a comma-separated string. It is checked to be a list of valid regular expressions, but it has no effect yet. Leave it out.

#### `conn_cfg`

Driver-side options forwarded to the connection as SQLAlchemy `connect_args`.
