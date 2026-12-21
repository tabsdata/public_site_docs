# Db2 Source

> Reference for the Tabsdata Db2 connector.

Source: https://docs.tabsdata.com/developer/guide/sources/db2

The `Db2Src` connector can be used by a publisher function to read data from Db2 into a Tabsdata table.

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.db2 import Db2Src


@publisher(
    source=Db2Src(
        queries=["SELECT * FROM orders"],
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

## Prerequisites

-   A Db2 database.
-   A Db2 user that can run every query in `queries` and read every referenced table or view.

## Step 1: Db2 Connection Setup

In order for a publisher to successfully read from Db2, Tabsdata needs to know what database to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your Db2 database. Tabsdata functions within that collection use the connection to access your database at runtime.

A publisher uses a `Db2SrcConn` connection.

conn-db2-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.db2:Db2SrcConn
spec:
  uri: 'db2+ibm_db://db.internal:50000/world'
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
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type db2-sql-in --file conn-db2-in.yaml
    ```
    
2.  Edit the file with your Db2 connection details. Fill in the following fields:
    
    -   `uri`: SQLAlchemy-style URI, `db2+ibm_db://host:port/database`
    -   `credentials`: `user` and `password` of the Db2 user
    -   `entity_whitelist`: regular expressions that narrow which tables the connection contributes to discovery. Optional.
    -   `conn_cfg`: driver options forwarded to SQLAlchemy as `connect_args`. Optional. See [`conn_cfg`](#conn_cfg).
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-db2-in.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name db2_in --conn-file conn-db2-in.yaml
    
    # update an existing collection
    tdk collection update --name db2_in --conn-file conn-db2-in.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints).

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a password, run `tdk collection update --name db2_in --conn-file conn-db2-in.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `Db2Src`, the connector of its `Db2SrcConn` connection. Transformers go in a collection of their own.
-   Tabsdata checks the connection document when the collection is created, but it does not connect to Db2 then. A bad host, credential, query, or permission fails when the function runs.
-   Creating a source or destination collection requires permission to manage the project.

## Step 2: Db2 Publisher Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata publisher function. The publisher is where you specify the queries you want to run against Db2 and which Tabsdata tables you want to write the results into.

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.db2 import Db2Src

@publisher(
    source=Db2Src(
        queries=[
            "SELECT * FROM orders",
        ],
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

-   required
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    

`publish_orders` runs `SELECT * FROM orders` against Db2 and writes the result into the `orders` Tabsdata table.

### Publisher Setup Instructions

1.  Create a new Python file and write your publisher function code.
    
2.  Register the publisher in the collection that contains your Db2 source connection:
    
    ```bash
    tdk fn register --coll db2_in --path publish_orders.py::publish_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration with Db2 as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems without having to hardcode secrets directly into functions.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to your Db2 database in Tabsdata.
2.  Build a Tabsdata publisher that uses the Db2 connector and the connection created in the previous step to read from your Db2 database.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Db2 Connection

conn-db2-in.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.db2:Db2SrcConn
spec:
  uri: 'db2+ibm_db://db.internal:50000/world'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_reader'
      password: 'secret:example-password'
```

### Connection parameters

parameter

`uri`strrequired

SQLAlchemy-style Db2 URI: `db2+ibm_db://host:port/database`. Unqualified tables resolve to the current schema, which `?currentSchema=` sets, not to the connect user's schema. Accepts a plain string or a `secret:` value.

parameter

UserPasswordrequired

The database user and password, spliced into the URI at connect time.

parameter

`credentials.spec.user`strrequired

Db2 user name.

parameter

`credentials.spec.password`strrequired

Password of the Db2 user.

parameter

`entity_whitelist`list\[str\]optional

A YAML list of regular expressions that narrows which tables the connection contributes to discovery. Leave it out to apply no filter.

parameter

`conn_cfg`dictoptional

Driver-side options forwarded to SQLAlchemy as `connect_args`.

### Publisher function

publish\_world.py

```python
import logging

from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.common.types import DataType
from tabsdatak.conn.db2 import Db2Src


@publisher(
    source=Db2Src(
        queries=[
            "SELECT * FROM country",
            "SELECT * FROM city",
        ],
        transactional=True,
        schema_overrides=[None, {"POPULATION": DataType.INT}],
        src_cfg={
            "db2.logging_level": logging.INFO,
            "tabsdata.sql.chunk_size": 50000,
        },
    ),
    output_tables=["country", "city"],
)
def publish_world(country: TableFrameSpec, city: TableFrameSpec) -> tuple[TableFrameSpec, TableFrameSpec]:
    return country, city
```

### Publisher parameters

parameter

`queries`list\[str\]required

SQL queries the publisher runs, as a list of `SELECT` statements. Each element represents one source slot and maps by position to an argument of the publisher function.

parameter

`transactional`booloptionaldefault: True

When `True`, every query of a run runs inside one transactional session. The connector sets no isolation level. The database's default decides whether the queries see one snapshot.

parameter

`schema_overrides`list\[dict\]optional

Column type hints, one entry per query, in the order of `queries`. Each entry is a `{column: DataType}` map, or `None` for a query that needs no hints.

parameter

`initial_values`dictoptional

The first-run values for named parameters in `queries`, written `:name`. On later runs each parameter takes the value the publisher stored with `ctx.set_attr(name, value)`. A query can then read only the rows added since the last run.

Parameters bind values such as IDs and timestamps, not identifiers. Schema and table names have to be written into the query.

parameter

dictoptional

Additional source configuration. An unknown key fails registration.

parameter

`db2.logging_level`intoptionaldefault: logging.ERROR

Log level of the connector in the function's log.

parameter

`tabsdata.sql.read_engine`stroptionaldefault: polarsSqlAlchemyRead

Library the connector reads query results with: `polarsSqlAlchemyRead` or `pandasSqlAlchemyRead`.

parameter

`tabsdata.sql.chunk_size`intoptionaldefault: 100000

Number of rows the connector fetches from Db2 at a time.

parameter

`tabsdata.src_metadata.drop`booloptionaldefault: False

`True` leaves the `@td.sql.query` and `@td.sql.initial_values` columns off. See [Publisher Read Behavior](#publisher-read-behavior).

### Publisher Read Behavior

Each entry in `queries` produces one source slot. The slots map by position to the publisher function arguments and then to `output_tables`. Keep those three lists in the same order.

Multiple queries example

publish\_world.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.db2 import Db2Src


@publisher(
    source=Db2Src(
        queries=[
            "SELECT * FROM country",
            "SELECT * FROM city",
        ],
    ),
    output_tables=["country", "city"],
)
def publish_world(country: TableFrameSpec, city: TableFrameSpec) -> tuple[TableFrameSpec, TableFrameSpec]:
    return country, city
```

Queries run when the publisher is triggered. They are not a continuous change feed. To read incrementally, put named parameters such as `:last_id` in the query, set their first values with `initial_values`, and save the next values with `ctx.set_attr()` after each successful run. Db2 folds unquoted identifiers to uppercase, so the column read back is `ID`.

Incremental read example

publish\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TransactionCtx, publisher
from tabsdatak.conn.db2 import Db2Src


@publisher(
    source=Db2Src(
        queries=["SELECT * FROM orders WHERE id > :last_id ORDER BY id"],
        initial_values={"last_id": 0},
    ),
    output_tables=["orders"],
)
def publish_orders(orders: TableFrameSpec, ctx: TransactionCtx) -> TableFrameSpec:
    if orders is not None:
        row = orders.max_for("ID")
        if row is not None and row["ID"] is not None:
            ctx.set_attr("last_id", int(row["ID"]))
    return orders
```

Every table the source publishes carries two metadata columns. `@td.sql.query` holds the text of the query that produced the row. `@td.sql.initial_values` holds the bind values that query ran with, as JSON. Setting `tabsdata.src_metadata.drop` to `True` in `src_cfg` leaves both columns off.

A query that returns no rows still gives a table, an empty one. It has the columns of the query's result types. When the result leaves a column untyped, the table has the columns of the last run that typed them all. When no run did, the function gets `None` for that query.

### Operational notes

-   Without `trigger_by`, a publisher runs only when triggered manually. Set `trigger_by` to change when the function runs.
-   Every function in the collection uses the same connection. Use another collection when functions need another database or another set of credentials.
