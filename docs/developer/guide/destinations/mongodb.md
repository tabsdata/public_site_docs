# MongoDB Destination

> Reference for the Tabsdata MongoDB destination: write modes, document ids, and the connection.

Source: https://docs.tabsdata.com/developer/guide/destinations/mongodb

The `MongoDBDest` connector can be used by a subscriber function to write data from Tabsdata tables into MongoDB collections.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.mongodb import MongoDBDest


@subscriber(
    destination=MongoDBDest(
        collections_with_ids=[("orders", "order_id")],
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

## Prerequisites

-   A MongoDB database.
-   A MongoDB user that can write to the destination collections. See [Permissions](#permissions).

## Step 1: MongoDB Connection Setup

In order for a subscriber to write to MongoDB, Tabsdata needs to know what database to connect to and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's Tabsdata collection and contains the credentials for your MongoDB database. Tabsdata functions within that collection use the connection to access your database at runtime.

A subscriber uses a `MongoDBDestConn` connection.

conn-mongodb-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.mongodb:MongoDBDestConn
spec:
  uri: 'mongodb://db.internal:27017/app'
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
    tdk connection template --type mongodb-out --file conn-mongodb-out.yaml
    ```
    
2.  Edit the file with your MongoDB connection details and credentials. Fill in the following fields:
    
    -   `uri`: MongoDB URI without credentials, `mongodb://host:port/database`
    -   `user`: MongoDB user name
    -   `password`: password of the MongoDB user
    
    The optional fields are described in [Connection parameters](#connection-parameters).
    
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-mongodb-out.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name mongodb_out --conn-file conn-mongodb-out.yaml
    
    # update an existing collection
    tdk collection update --name mongodb_out --conn-file conn-mongodb-out.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints). With a `mongodb+srv://` URI, the members its SRV record lists are not found from the connection. Register them as [project endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints#registering-project-endpoints).

More on connections and collections

-   Collections that host subscribers must belong to the `destinations` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a password, run `tdk collection update --name mongodb_out --conn-file conn-mongodb-out.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `MongoDBDest`, the connector of its `MongoDBDestConn` connection. Transformers go in a collection of their own.
-   Tabsdata checks the connection document when the collection is created. It does not connect to MongoDB then. A bad host, credential or permission fails when the subscriber runs.
-   Creating a source or destination collection requires permission to manage the project.

## Step 2: MongoDB Subscriber Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata subscriber function. The subscriber is where you specify the Tabsdata tables you want to write and which MongoDB collections you want to write them into.

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.mongodb import MongoDBDest


@subscriber(
    destination=MongoDBDest(
        collections_with_ids=[
            ("orders", "order_id"),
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
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    

`write_orders` writes the `orders` Tabsdata table into the `orders` collection of the connection's database. Each document's `_id` is its `order_id`.

### Subscriber Setup Instructions

1.  Create a new Python file and write your subscriber function code.
    
2.  Register the subscriber in the collection that contains your MongoDB connection:
    
    ```bash
    tdk fn register --coll mongodb_out --path write_orders.py::write_orders
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration into MongoDB as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function, like a subscriber or a publisher, to read or write data in external systems. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems during execution.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to MongoDB in Tabsdata.
2.  Build a Tabsdata subscriber that uses the MongoDB connector and the connection created in the previous step to write into MongoDB.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### MongoDB Connection

conn-mongodb-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.mongodb:MongoDBDestConn
spec:
  uri: 'mongodb://db.internal:27017/app'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata_writer'
      password: 'secret:example-password'
  conn_cfg:
    pymongo.serverSelectionTimeoutMS: 10000
    pymongo.tls: true
    pymongo.tlsCAFile: '/etc/tabsdata/certs/mongodb-ca.pem'
```

### Connection parameters

parameter

`uri`strrequired

MongoDB URI without credentials, `mongodb://host:port/database` or `mongodb+srv://host/database`. Tabsdata adds the user and password from `credentials`.

parameter

UserPasswordrequired

User and password Tabsdata connects to MongoDB with.

parameter

`credentials.spec.user`strrequired

MongoDB user name.

parameter

`credentials.spec.password`strrequired

Password of the MongoDB user.

parameter

`conn_cfg`dictoptional

Options of the `pymongo` client. See [`conn_cfg` keywords](#conn_cfg-keywords).

#### `conn_cfg` keywords

`conn_cfg` passes options to `pymongo.MongoClient`, the client the connector uses. Each key is `pymongo.` followed by the name of a `MongoClient` option, such as `pymongo.serverSelectionTimeoutMS`. The connector passes it on without the prefix. A key without the `pymongo.` prefix is ignored. An option `MongoClient` does not take fails the subscriber run.

These options set timeouts, TLS, authentication and the write concern:

| Key | Sets |
| --- | --- |
| `pymongo.serverSelectionTimeoutMS` | Milliseconds to wait for a server to write to. Defaults to `30000`. |
| `pymongo.connectTimeoutMS` | Milliseconds to wait for a connection to open. Defaults to `20000`. |
| `pymongo.socketTimeoutMS` | Milliseconds to wait for a reply from the server. Defaults to no limit. |
| `pymongo.tls` | `true` connects with TLS. A `mongodb+srv://` URI turns it on by default. |
| `pymongo.tlsCAFile` | Path of the PEM file with the CA certificates that signed the server's certificate. |
| `pymongo.tlsCertificateKeyFile` | Path of the PEM file with the client certificate and its private key. |
| `pymongo.authSource` | Database the user is defined in. Defaults to the database in `uri`, or `admin` when `uri` names none. |
| `pymongo.w` | Write concern: the number of members that confirm each write, or `"majority"`. |
| `pymongo.appname` | Name the server shows for the connection. |

File paths are paths on the Tabsdata server. The other options are listed in the [PyMongo documentation](https://pymongo.readthedocs.io/en/stable/api/pymongo/mongo_client.html).

### Subscriber function

write\_orders.py

```python
import logging

from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.mongodb import MongoDBDest


@subscriber(
    destination=MongoDBDest(
        collections_with_ids=[("orders", "order_id")],
        if_collection_exists="append",
        update_existing=True,
        fail_on_duplicate_key=True,
        use_trxs=False,
        docs_per_trx=1000,
        maintain_order=False,
        log_intermediate_files=False,
        dest_cfg={
            "mongodb.logging_level": logging.INFO,
        },
    ),
    input_tables=["orders"],
)
def write_orders(orders: TableFrameSpec) -> TableFrameSpec:
    return orders
```

### Subscriber parameters

parameter

`collections_with_ids`list\[tuple\[str, str | None\]\]required

Destination collections, as `(collection, id_field)` pairs. Each pair maps by position to a value the subscriber function returns. See [Collection names](#collection-names) and [Document ids](#document-ids).

parameter

`if_collection_exists`"append" | "replace"optionaldefault: append

What a write does to a MongoDB collection that already exists. See [Subscriber Write Behavior](#subscriber-write-behavior).

parameter

`update_existing`booloptionaldefault: True

When `True`, a document whose `_id` already exists is updated. See [Document ids](#document-ids).

parameter

`fail_on_duplicate_key`booloptionaldefault: True

When `False`, a document whose `_id` already exists is skipped. Applies with `update_existing=False`. See [Document ids](#document-ids).

parameter

`use_trxs`booloptionaldefault: False

When `True`, each batch is written in its own MongoDB transaction. See [Transactions](#transactions).

parameter

`docs_per_trx`intoptionaldefault: 1000

Number of documents per write batch. Must be greater than 0.

parameter

`maintain_order`booloptionaldefault: False

When `True`, MongoDB writes the documents of a batch in order and stops at the first error.

parameter

`log_intermediate_files`booloptionaldefault: False

When `True`, the function's log gets a line for each batch written. The line is logged at `DEBUG` level. Set `mongodb.logging_level` to `logging.DEBUG` to see it.

parameter

dictoptional

Additional destination configuration.

parameter

`mongodb.logging_level`intoptionaldefault: logging.ERROR

Log level of the connector in the function's log, as a Python logging level.

### Subscriber Write Behavior

The `if_collection_exists` argument controls how Tabsdata writes to an existing MongoDB collection.

-   `"append"` (default) adds documents to the existing collection.
-   `"replace"` drops the existing collection, then writes the incoming documents.

If the destination collection doesn't exist when the subscriber runs, MongoDB creates it on the first write. To configure indexes or validation rules, create the MongoDB collection manually before the subscriber's first run. `"replace"` drops them with the collection.

During runtime, the subscriber writes the documents of each Tabsdata table in batches of `docs_per_trx` documents, 1,000 by default.

A MongoDB subscriber can pass a `TableFrame` or `None` as output. Passing `None` implies no data has changed and leaves its MongoDB collection untouched. Passing an empty `TableFrame` during `append` write modes also leaves the MongoDB collection untouched. However, passing an empty `TableFrame` during `replace` write modes empties the MongoDB collection.

`if_collection_exists` applies to every collection in `collections_with_ids`. To replace some collections and append to others, use two subscribers.

Multiple collections example

write\_orders.py

```python
from tabsdatak.api import TableFrameSpec, subscriber
from tabsdatak.conn.mongodb import MongoDBDest


@subscriber(
    destination=MongoDBDest(
        collections_with_ids=[
            ("sales.orders", "order_id"),
            ("sales.order_lines", None),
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

The MongoDB user needs the `readWrite` role on the databases of the destination collections.

#### Collection names

A collection name passed into `collections_with_ids` can start with its database, followed by a `.` (`sales.orders`). Everything before the first `.` is the database. `sales.orders.archive` writes the `orders.archive` collection of the `sales` database. If a database is not provided (`orders`) within the function, the collection is written to the database in the connection's `uri`. If the `uri` names no database either, the run fails.

Collection names are case-sensitive. A collection listed twice in `collections_with_ids` is refused.

#### Document ids

The second element of each pair names the id field. Tabsdata copies the field's value into the document's `_id`. The field also stays in the document. With `None`, MongoDB generates the `_id`. A Tabsdata table that lacks the id field fails the run.

With `update_existing=True`, the default setting, a document whose `_id` is already in the MongoDB collection is updated. Tabsdata sets the fields the Tabsdata table has. The stored document keeps its other fields. A document with a new `_id` is inserted.

With `update_existing=False`, every document is inserted. A document whose `_id` is already in the collection fails the run. With `fail_on_duplicate_key=False`, Tabsdata skips the duplicate. The run continues. With `maintain_order=True`, the documents after the duplicate in its batch are skipped too. With `use_trxs=True`, the whole batch that holds the duplicate is skipped.

`update_existing` and `fail_on_duplicate_key` apply only to collections with an id field.

#### Transactions

With `use_trxs=True`, each batch of `docs_per_trx` documents is written in its own MongoDB transaction. If a batch fails, its documents are rolled back. Batches written before it stay in MongoDB. MongoDB runs transactions only on a replica set or a sharded cluster.

With `use_trxs=False`, the default setting, a failed batch is not rolled back.

Tabsdata writes the collections one after another. If a write fails, the collections written before it keep their documents.

#### Data types

A `Struct` column is written as an embedded document. A `List` column is written as an array. A null value is written as a `null` field.

BSON has no date-only, time-only or duration type. A `Date` is written as a BSON date at midnight UTC. A `Time` is written as a BSON date on 1970-01-01 UTC (`09:30:15` becomes `1970-01-01T09:30:15Z`). A `Duration` is written as an integer number of nanoseconds. A `Decimal` is written as a `Decimal128`.

BSON dates are stored in UTC with millisecond precision. A `Datetime` without a time zone is stored as if it were UTC. Digits finer than a millisecond are dropped.

### Operational notes

-   Every function in the Tabsdata collection uses the same connection. Use another Tabsdata collection when functions need another MongoDB deployment or another set of credentials.

### Errors

| Code | When |
| --- | --- |
| `MONGODB_1` | The connection document is not valid (collection create or update). The message names the field. |
| `MONGODB-6` | `uri` does not start with `mongodb://` or `mongodb+srv://` (collection create or update). |
| `MONGODB_2` | A subscriber setting is not valid (function registration). The message names it, such as `MONGODB-12` for a `$` in a collection name. |
| `CONN-37` | A collection is listed twice in `collections_with_ids` (function registration). |
| `MONGODB_17` | `docs_per_trx` is not greater than 0 (function registration). |
| `MONGODB_19` | Tabsdata could not connect to MongoDB (subscriber run). Check `uri`, `credentials`, `conn_cfg` and the network policy. |
| `MONGODB_21` | A Tabsdata table lacks the id field of its collection (subscriber run). |
| `MONGODB_22` | A collection name has no database. The connection's `uri` names none either (subscriber run). |
| `MONGODB_20` | A write failed in MongoDB (subscriber run). The message gives the collection and the cause. |
