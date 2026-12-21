# Kafka Source

> Reference for the Tabsdata Kafka stream source: message formats, schema registries, dead letter topics, consumer groups, and the connection.

Source: https://docs.tabsdata.com/developer/guide/sources/kafka

The Kafka connector lets Tabsdata read messages from Kafka topics as they arrive and publish them into Tabsdata tables.

The `KafkaStreamSrc` connector can be used by a [stream publisher](https://docs.tabsdata.com/developer/guide/functions/stream-publishers) function to consume a topic. The stream publisher decodes the messages from JSON, Avro or Protobuf, with or without a schema registry. It writes them into a Tabsdata table.

read\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.kafka import KafkaStreamSrc
from tabsdatak.tableframe.functions import concat

ORDER_SCHEMA = """
{
  "type": "object",
  "properties": {
    "order_id": {"type": "integer"},
    "customer": {"type": "string"},
    "amount": {"type": "number"}
  },
  "required": ["order_id", "customer", "amount"]
}
"""


@stream_publisher(
    source=KafkaStreamSrc(
        topic="orders",
        data_format="json",
        schema=ORDER_SCHEMA,
    ),
    batch_max_secs=60,
    output_tables=["orders"],
)
def read_orders(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders, how="diagonal_relaxed")
```

Unlike a regular publisher, which runs on a trigger, a Kafka source runs continuously. Registering the stream publisher starts a long-lived worker that keeps consuming the topic until the function is disabled or deleted.

## Prerequisites

-   The connecting principal can `Describe` and `Read` the topic (every matching topic, for a regular expression), `Read` the consumer group, and read the cluster metadata.
-   With a `dlq_topic`, the principal can also `Describe` and `Write` the dead letter topic. The dead letter topic exists. The connector does not create it.
-   With a Confluent schema registry, the registry user can read schemas.
-   With an AWS Glue schema registry, the AWS credentials allow `glue:GetSchemaVersion` and `glue:GetSchemaByDefinition`. They also allow `glue:RegisterSchemaVersion` and `glue:CreateSchema` unless the schema given in the publisher is already registered.

## Step 1: Kafka Connection Setup

In order for a stream publisher to consume a Kafka topic, Tabsdata needs to know what brokers to connect to, what consumer group to use and what credentials to use. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your Kafka cluster. Tabsdata functions within that collection use the connection to access your brokers at runtime.

A stream publisher uses a `KafkaStreamSrcConn` connection.

conn-kafka.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.kafka:KafkaStreamSrcConn
spec:
  servers: 'broker1.internal:9092,broker2.internal:9092'
  group_id: 'tabsdata_orders'
```

-   required
    
-   required
    
-   optional
    
-   optional
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type kafka-topic-in --file conn-kafka.yaml
    ```
    
2.  Edit the file with your Kafka connection details. Fill in the following fields:
    
    -   `servers`: bootstrap servers, as a comma-separated list of `host:port`
    -   `group_id`: the Kafka consumer group the stream consumes with
    -   `credentials`: `user` and `password` for SASL authentication with `SCRAM-SHA-256`. Optional.
    -   `schema_registry`: the Confluent or AWS Glue schema registry the messages are encoded against. Optional.
    -   `conn_cfg`: Kafka client properties, as librdkafka names them. Optional. See [`conn_cfg`](#conn_cfg).
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-kafka.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name orders_kafka --conn-file conn-kafka.yaml
    
    # update an existing collection
    tdk collection update --name orders_kafka --conn-file conn-kafka.yaml
    ```
    

note

When Tabsdata runs in a restricted network, such as a cloud VPC or Snowflake, the endpoints of this connection may have to be registered and approved in the network configuration. See [Network Endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints). The brokers the bootstrap servers advertise are not found from the connection. Register them as [project endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints#registering-project-endpoints).

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a password, run `tdk collection update --name orders_kafka --conn-file conn-kafka.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `KafkaStreamSrc`, the connector of its `KafkaStreamSrcConn` connection. Transformers go in a collection of their own.
-   Every stream publisher in the collection consumes with the connection's `group_id`. Give each stream publisher that reads a topic its own collection, with its own `group_id`. See [One consumer group per collection](#one-consumer-group-per-collection).
-   Creating a source or destination collection requires permission to manage the project.

## Step 2: Kafka Stream Publisher Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata stream publisher function. The stream publisher is where you specify the topic you want to consume and which Tabsdata table you want to write the messages into.

read\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.kafka import KafkaStreamSrc
from tabsdatak.tableframe.functions import concat

ORDER_SCHEMA = """
{
  "type": "object",
  "properties": {
    "order_id": {"type": "integer"},
    "customer": {"type": "string"},
    "amount": {"type": "number"}
  },
  "required": ["order_id", "customer", "amount"]
}
"""

@stream_publisher(
    source=KafkaStreamSrc(
        topic="orders",
        data_format="json",
        schema=ORDER_SCHEMA,
    ),
    batch_max_secs=120,
    output_tables=["orders"],
)
def read_orders(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders, how="diagonal_relaxed")
```

-   required
    
-   required
    
-   required
    
-   optional
    
-   optional
    

`read_orders` consumes the `orders` topic, validates each JSON message against `ORDER_SCHEMA` and writes the messages into the `orders` Tabsdata table.

### Stream Publisher Setup Instructions

1.  Create a new Python file and write your stream publisher function code.
    
2.  Register the stream publisher in the collection that contains your Kafka connection:
    
    ```bash
    tdk fn register --coll orders_kafka --path read_orders.py::read_orders
    ```
    
    Registering the stream publisher starts the stream worker. It runs until the function is disabled or deleted.
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration with Kafka as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems without having to hardcode secrets directly into functions.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to your Kafka cluster in Tabsdata.
2.  Build a Tabsdata stream publisher that uses the Kafka connector and the connection created in the previous step to consume your Kafka topic.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Kafka Connection

conn-kafka.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.kafka:KafkaStreamSrcConn
spec:
  servers: 'broker1.internal:9092,broker2.internal:9092'
  group_id: 'tabsdata_orders'
  credentials:
    kind: userPasswordCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.common.types:UserPassword
    spec:
      user: 'secret:tabsdata'
      password: 'secret:example-password'
```

### Connection parameters

parameter

`servers`strrequired

The bootstrap servers, as a comma-separated list of `host:port`. Accepts a plain string or a `secret:` value.

parameter

`group_id`strrequired

The Kafka consumer group the stream consumes with. The stream commits its progress to this group. It resumes from the group after a restart. A `group_id` with no committed offsets starts from the earliest message the topic retains. Accepts a plain string or a `secret:` value.

The consumer group belongs to the connection, not to the function: every stream publisher registered in the collection consumes with this same `group_id`. See [One consumer group per collection](#one-consumer-group-per-collection).

parameter

UserPasswordoptional

A user and password for SASL authentication. With `credentials`, the connector uses `SCRAM-SHA-256` over `SASL_PLAINTEXT`. `SASL_PLAINTEXT` does not encrypt the connection. The connector then ignores any `security.protocol` or `sasl.mechanism` in `conn_cfg`.

For TLS, another SASL mechanism, or mutual TLS, leave `credentials` out and set the client properties in `conn_cfg` instead.

parameter

`credentials.spec.user`strrequired

SASL user name.

parameter

`credentials.spec.password`strrequired

Password of the SASL user.

parameter

ConfluentSchemaRegistry | AwsGlueSchemaRegistryoptional

The schema registry the messages are encoded against. Leave it out for messages encoded without a registry. It is a mapping with the fields of one of two registry kinds, recognized by their fields. A Confluent schema registry takes `url`, `credentials` and `configs`. An AWS Glue schema registry takes `region_name`, `registry_name`, `schema_name`, `credentials` and `configs`.

parameter

`schema_registry.url`strrequired

Confluent only. The URL of the schema registry.

parameter

`schema_registry.region_name`strrequired

AWS Glue only. The AWS region of the registry.

parameter

`schema_registry.registry_name`strrequired

AWS Glue only. The name of the registry.

parameter

`schema_registry.schema_name`strrequired

AWS Glue only. The schema in the registry. The stream looks up the `schema` given in the publisher under this name each time it starts. If the registry does not have it, the stream registers it as a new version of `schema_name`, or creates `schema_name` if it does not exist.

parameter

`schema_registry.credentials`UserPassword | AwsAccessSecretKeyoptional

Confluent: an optional `UserPassword` for the registry. AWS Glue: a required `AwsAccessSecretKey`.

parameter

`schema_registry.configs`dictoptional

Confluent: extra Confluent schema registry client properties. AWS Glue: extra keyword arguments for the AWS Glue client, such as `endpoint_url`.

parameter

`conn_cfg`dictoptional

Kafka client properties, as [librdkafka](https://github.com/confluentinc/librdkafka/blob/master/CONFIGURATION.md) names them, for example `security.protocol`, `ssl.ca.location`, `sasl.mechanism` or `sasl.username`. They are passed unchanged to the consumer. They are also passed to the producer that writes to the `dlq_topic`.

-   `bootstrap.servers`, `group.id`, `enable.auto.commit` (`false`) and `auto.offset.reset` (`earliest`) are always set by the connector. They cannot be changed here.
-   `partition.assignment.strategy` (`cooperative-sticky`) can be changed here.
-   Values in `conn_cfg` are not secrets: they are stored and shown as written, passwords included. Use `credentials` for a password when SCRAM-SHA-256 is enough.
-   File paths, such as `ssl.ca.location`, must exist where Tabsdata runs the stream.

### Stream publisher function

read\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.kafka import KafkaStreamSrc
from tabsdatak.tableframe.functions import concat

ORDER_SCHEMA = """
{
  "type": "object",
  "properties": {
    "order_id": {"type": "integer"},
    "customer": {"type": "string"},
    "amount": {"type": "number"}
  },
  "required": ["order_id", "customer", "amount"]
}
"""


@stream_publisher(
    source=KafkaStreamSrc(
        topic="orders",
        data_format="json",
        schema=ORDER_SCHEMA,
        dlq_topic="orders_dlq",
        src_cfg={
            "tabsdata.kafka.buffer.max_rows": 50000,
        },
    ),
    batch_max_secs=120,
    output_tables=["orders"],
)
def read_orders(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders, how="diagonal_relaxed")
```

### Stream publisher parameters

parameter

`topic`strrequired

The topic to consume. A name starting with `^` is a regular expression. The stream then consumes every topic that matches it, all into the same slot. The `@td.kafka.topic` column of each row tells which topic the message came from.

parameter

`data_format`"json" | "avro" | Protobufrequired

How the message values are encoded:

-   `"json"`: a JSON object per message.
-   `"avro"`: Avro.
-   `Protobuf(message_name="<package>.<Message>")`: Protobuf. `message_name` is the full name of the message type, including the `.proto` package: `com.example.Order`, not `Order`.

parameter

`schema`strrequired

The schema of the messages, as a string. What it is used for depends on `data_format` and on the connection's schema registry. See [Schemas](#schemas).

parameter

`dlq_topic`stroptional

A dead letter topic for messages that cannot be decoded, do not match the schema, or do not fit the column types of the batch. See [Dead letter topic](#dead-letter-topic).

parameter

dictoptional

Additional source configuration. Only the keys below are accepted. The buffer settings control when consumed messages are written to files inside the worker. When those files are handed to the function is controlled by the [batch parameters](https://docs.tabsdata.com/developer/guide/functions/stream-publishers#batch-parameters) of `@stream_publisher`.

parameter

`tabsdata.kafka.buffer.max_rows`intoptionaldefault: 10000

Messages buffered in the worker before they are written out to a file.

parameter

`tabsdata.kafka.buffer.max_bytes`intoptional

Bytes buffered before they are written out, measured on the decoded messages.

parameter

`tabsdata.kafka.buffer.max_secs`intoptionaldefault: 60

Longest time, in seconds, a message waits in the buffer.

parameter

`tabsdata.kafka.poll.max_secs`intoptionaldefault: 2

Longest time, in seconds, one read of the topic takes.

parameter

`tabsdata.kafka.poll.idle_secs`intoptionaldefault: 0

Pause, in seconds, after a read that found no messages.

parameter

`tabsdata.kafka.consume.max_messages`intoptionaldefault: 10000

Most messages fetched from the brokers at once.

parameter

`kafka.connect_timeout_secs`intoptionaldefault: 16

Seconds to wait for the brokers when the stream starts, and for the dead letter topic to acknowledge writes.

parameter

`kafka.logging_level`intoptionaldefault: 40

Logging verbosity of the connector, as a Python logging level number: `10` debug, `20` info, `30` warning, `40` error.

### Stream Publisher Read Behavior

A stream publisher differs from a regular publisher in two ways:

-   It has no trigger. Registering it starts the stream worker, which runs until the function is disabled or deleted.
-   A Kafka source has a single slot, so the function has a single parameter. It receives a list of frames: the messages consumed since the previous batch. Fold them with `concat`, which also returns `None` when the batch carried no messages.

The table names come from `output_tables`, not from the topic. A `topic` that is a regular expression still feeds the single slot.

Topic pattern example

read\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.kafka import KafkaStreamSrc
from tabsdatak.tableframe.functions import concat

ORDER_SCHEMA = """
{
  "type": "object",
  "properties": {
    "order_id": {"type": "integer"},
    "customer": {"type": "string"},
    "amount": {"type": "number"}
  },
  "required": ["order_id", "customer", "amount"]
}
"""


@stream_publisher(
    source=KafkaStreamSrc(
        topic="^orders_.*",
        data_format="json",
        schema=ORDER_SCHEMA,
    ),
    batch_max_secs=60,
    output_tables=["orders"],
)
def read_orders(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders, how="diagonal_relaxed")
```

The `batch_*` parameters of `@stream_publisher` decide when a batch of messages is handed to the function. They are the same for every stream source. See [Stream Publishers](https://docs.tabsdata.com/developer/guide/functions/stream-publishers#batch-parameters) for all of them.

Batch interval example

read\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.kafka import KafkaStreamSrc
from tabsdatak.tableframe.functions import concat

ORDER_SCHEMA = """
{
  "type": "object",
  "properties": {
    "order_id": {"type": "integer"},
    "customer": {"type": "string"},
    "amount": {"type": "number"}
  },
  "required": ["order_id", "customer", "amount"]
}
"""


@stream_publisher(
    source=KafkaStreamSrc(
        topic="orders",
        data_format="json",
        schema=ORDER_SCHEMA,
    ),
    batch_max_secs=120,
    output_tables=["orders"],
)
def read_orders(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders, how="diagonal_relaxed")
```

#### Schemas

`schema` holds the schema of the messages, as a string. What it is used for depends on the format and on the connection's schema registry:

| Format | No schema registry | Confluent | AWS Glue |
| --- | --- | --- | --- |
| `"json"` | A JSON Schema. Every message is validated against it. An empty string skips validation. | A JSON Schema the messages are validated against. An empty string validates against the registry's schema. | Used to find the schema in the registry. Messages are validated against the registry's schema. |
| `"avro"` | The Avro schema the messages were written with. | The schema to read the messages as (Avro reader schema). An empty string reads them as written. | Used to find the schema in the registry. Messages are read with the registry's schema. |
| `Protobuf` | The `.proto` definition. | The `.proto` definition. | The `.proto` definition. |

-   A `.proto` definition is compiled on its own: it cannot `import` other files, including the Google well-known types such as `google/protobuf/timestamp.proto`.
-   With AWS Glue, the stream looks the schema up in the registry each time it starts. If the registry does not have it, the stream registers it as a new version of `schema_name`, or creates `schema_name` if it does not exist.
-   The schema is not checked when the function is defined. A malformed schema fails the stream when it starts.
-   The schema does not set the column types of the output table. They come from the decoded values. See [Message rows](#message-rows).

#### Message rows

Each message becomes one row: the fields of the decoded message value, as columns sorted by name, plus one metadata column:

| Column | Type | Description |
| --- | --- | --- |
| `@td.kafka.topic` | `str` | The topic the message came from. |

The message key, headers, timestamp, partition and offset are not part of the row.

Column types come from the decoded values:

-   **JSON:** integers are `int64`, numbers are `int64` or `float64`, strings are strings (a date in a string stays a string), objects are structs and arrays are lists.
-   **Avro:** Avro types map to their Arrow counterparts, including logical types: `timestamp-millis` becomes a UTC timestamp and `date` a date.
-   **Protobuf:** messages are converted the way Protobuf converts them to JSON: `int64` and `uint64` fields become strings, `bytes` become base64 strings, enums become their names, and fields left at their default value are included.

A message with a `null` value, such as a compaction tombstone, cannot be decoded and goes to the `dlq_topic`.

The function can receive several frames in one batch. A new frame starts when the messages change shape: without a schema registry, when a message has a field the frame does not; with a registry, when the schema version changes. Combine them with `concat(frames, how="diagonal_relaxed")`, which fills the missing columns with nulls.

Within a frame, the first messages fix the column types. A later message whose values do not fit them goes to the `dlq_topic`.

#### Dead letter topic

A message that cannot be decoded, does not match the schema, or does not fit the column types of the batch is written to the `dlq_topic`. The stream carries on. Dead letters are written at least once, even though the Tables are not: a batch read again after a restart or a rebalance sends its dead letters again. If you count, alert on or replay the dead letter topic, deduplicate on the source topic, partition and offset of each dead letter.

Without a `dlq_topic`, such a message stops the stream. Tabsdata restarts the stream after a while. It stops again on the same message. Set a `dlq_topic` for any topic that may carry malformed messages.

Each dead letter is a JSON object with the original value (`original_value`), the error (`error`), and the message's `topic`, `partition`, `offset` and `timestamp`. A message that was decoded but did not fit the column types carries the decoded message in `record` instead of `original_value`. The message key is kept for decoding errors. Headers are not copied.

Dead letter topic example

read\_orders.py

```python
from tabsdatak.api import TableFrameSpec, TableFramesSpec, stream_publisher
from tabsdatak.conn.kafka import KafkaStreamSrc
from tabsdatak.tableframe.functions import concat

ORDER_SCHEMA = """
{
  "type": "object",
  "properties": {
    "order_id": {"type": "integer"},
    "customer": {"type": "string"},
    "amount": {"type": "number"}
  },
  "required": ["order_id", "customer", "amount"]
}
"""


@stream_publisher(
    source=KafkaStreamSrc(
        topic="orders",
        data_format="json",
        schema=ORDER_SCHEMA,
        dlq_topic="orders_dlq",
    ),
    batch_max_secs=60,
    output_tables=["orders"],
)
def read_orders(orders: TableFramesSpec) -> TableFrameSpec:
    return concat(orders, how="diagonal_relaxed")
```

### Operational notes

#### Where the stream starts

There is no start position to configure. The stream resumes from the offsets committed to the consumer group. A group with none starts from the earliest message the topic retains.

#### Delivery

A Kafka stream is at least once. When a batch closes, it is staged for processing: its files and manifest are written to the Function's stage. A staged batch is always processed. Its offsets are committed at that point. If the stream stops after staging a batch but before committing its offsets, the batch is processed. Its messages are also read again after the restart. Remove duplicates downstream if they matter.

The staged batch may not start processing right away. A previous batch may still be processing. Its Table Version is written when that processing ends. See [Delivery: when the data is in the Table](https://docs.tabsdata.com/developer/guide/functions/stream-publishers#delivery-when-the-data-is-in-the-table). Consumer lag at zero means staged, not loaded. Dead letters are also at least once. See [Dead letter topic](#dead-letter-topic).

Disabling the function stops the stream. Messages read but not yet staged are read again when it is enabled.

#### One consumer group per collection

Every stream publisher in a collection consumes with the `group_id` of the collection's connection. Kafka treats them as members of one consumer group:

-   Two stream publishers that read the same topic split its partitions between them. Each publishes only part of the messages.
-   Stream publishers that read different topics each get all the partitions of their own topic. Their committed offsets do not mix. They still take part in each other's rebalances whenever one of them starts, stops or restarts. With the connector's default `partition.assignment.strategy` (`cooperative-sticky`), the others keep their partitions. With an eager strategy set in `conn_cfg` (`range` or `roundrobin`), every rebalance takes all partitions from every member. Each stream publisher then hands over what it has read as an early batch (see [Rebalances](#rebalances)).
-   The same applies to collections whose connections use the same `group_id`.

Give each stream publisher that reads a topic its own collection, with its own `group_id`.

#### Replaying a topic

`tdk fn update --reset-stage` does not rewind a Kafka stream, because its position is the consumer group's. To read a topic again, update the collection's connection with a new `group_id`. Every stream publisher in the collection then starts over. You can also reset the group's offsets for that topic with the Kafka tools while the function is disabled.

#### Rebalances

When the brokers move partitions away from the stream, everything read from them so far is handed over at once, even before `batch_min_secs` has passed.

#### Retention

Messages the brokers delete before the stream reads them are skipped. If the brokers expire the group's offsets while the stream is stopped, the stream starts again from the earliest message retained.

#### Failures

If the brokers cannot be reached when the stream starts, or a schema registry cannot be reached while decoding, the stream stops without committing. Tabsdata restarts it after a while. Nothing is sent to the `dlq_topic` for these errors.

The stream warns in its log when the time between two reads of the topic gets close to the consumer's `max.poll.interval.ms`. Raise it in `conn_cfg` if batches take long to hand over.
