# KafkaErrorCode

> Error codes for the Kafka connector.

Source: https://docs.tabsdata.com/api/category/errors/error/kafkaerrorcode

class

```python
class KafkaErrorCode(
    KAFKA_1 = ErrorDef(ConnInitException, 'KafkaStreamSrcConn validation failed'),
    KAFKA_2 = ErrorDef(ConnInitException, 'ConfluentSchemaRegistry validation failed'),
    KAFKA_3 = ErrorDef(ConnInitException, 'AwsGlueSchemaRegistry validation failed'),
    KAFKA_4 = ErrorDef(ConnInitException, 'Cannot create Protobuf'),
    KAFKA_5 = ErrorDef(ConnInitException, 'KafkaStreamSrc validation failed'),
    KAFKA_6 = ErrorDef(KafkaRuntimeException, 'Kafka broker connection failed (servers={servers!r})'),
    KAFKA_7 = ErrorDef(KafkaRuntimeException, 'Kafka DLQ producer connection failed (servers={servers!r})'),
    KAFKA_8 = ErrorDef(KafkaRuntimeException, 'Kafka consumer group.id is required but not set (group_id={group_id!r})'),
    KAFKA_9 = ErrorDef(KafkaRuntimeException, 'Unsupported Kafka message format {format!r} for schema-registry mode {sr_mode!r}'),
    KAFKA_10 = ErrorDef(KafkaRuntimeException, 'Unsupported Kafka schema-registry type {sr!r}'),
    KAFKA_11 = ErrorDef(KafkaRuntimeException, 'Kafka deserialization failed (topic={topic!r}, offset={offset!r})'),
    KAFKA_12 = ErrorDef(KafkaRuntimeException, 'Kafka end-time reached before any data was consumed (end={end!r})'),
    KAFKA_13 = ErrorDef(KafkaRuntimeException, 'Confluent SR payload too short to carry a schema id (got {length!r} bytes; expected at least 5)'),
    KAFKA_14 = ErrorDef(KafkaRuntimeException, 'Kafka JSON serde: malformed schema string ({error!s})'),
    KAFKA_15 = ErrorDef(KafkaRuntimeException, 'Kafka JSON serde: message does not conform to schema ({error!s})'),
    KAFKA_16 = ErrorDef(KafkaRuntimeException, 'Kafka Protobuf serde: cannot compile schema ({error!s})'),
    KAFKA_17 = ErrorDef(KafkaRuntimeException, 'Kafka Protobuf serde: message {message_name!r} not found in compiled schema'),
    KAFKA_18 = ErrorDef(KafkaRuntimeException, 'AWS Glue schema registry: cannot resolve schema (registry={registry_name!r}, schema={schema_name!r})'),
    KAFKA_19 = ErrorDef(ConnInitException, 'KafkaTopicEntity validation failed'),
    KAFKA_20 = ErrorDef(ConnInitException, 'KafkaConnMetaModel validation failed'),
    KAFKA_21 = ErrorDef(ConnInitException, 'Kafka bootstrap servers must be non-empty'),
    KAFKA_22 = ErrorDef(ConnInitException, 'Kafka consumer group must be non-empty'),
    KAFKA_23 = ErrorDef(ConnInitException, 'schema must be non-empty'),
    KAFKA_24 = ErrorDef(ConnInitException, 'Kafka topic must be non-empty'),
    KAFKA_25 = ErrorDef(KafkaRuntimeException, 'The stream state holds an offset this connector cannot read (it needs a map of topics to partitions to non-negative offsets): {state!r}'),
    KAFKA_26 = ErrorDef(KafkaRuntimeException, 'The Kafka consumer reported a fatal error; the stream cannot continue: {error}'),
    KAFKA_27 = ErrorDef(KafkaRuntimeException, 'The message at offset {offset} of partition {partition} of topic {topic!r} could not be decoded because the schema registry could not be reached; the stream stops without committing so the messages are read again: {error}'),
    KAFKA_28 = ErrorDef(KafkaRuntimeException, 'The message at offset {offset} of partition {partition} of topic {topic!r} could not be decoded and the source has no dead-letter topic to send it to; the stream stops without committing: {error}'),
    KAFKA_29 = ErrorDef(KafkaRuntimeException, 'The delivery of messages to the dead-letter topic {topic!r} did not complete (undelivered: {undelivered}, failed: {failed}); the stream stops without committing so the messages are read again: {error}'),
    KAFKA_30 = ErrorDef(KafkaRuntimeException, 'The broker refused the acknowledgement of the consumed offsets; the stream stops and the staged messages are read again: {error}'),
    KAFKA_31 = ErrorDef(KafkaRuntimeException, "The record at offset {offset} of partition {partition} of topic {topic!r} does not fit the table's schema and the source has no dead-letter topic to send it to; the stream stops without acknowledging: {error}"),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the Kafka connector.

One variant per validation / runtime site. Raise via `KafkaErrorCode.KAFKA_N.exception`.

## Parameters

parameter

`KAFKA_1`

parameter

`KAFKA_2`

parameter

`KAFKA_3`

parameter

`KAFKA_4`

parameter

`KAFKA_5`

parameter

`KAFKA_6`

parameter

`KAFKA_7`

parameter

`KAFKA_8`

parameter

`KAFKA_9`

parameter

`KAFKA_10`

parameter

`KAFKA_11`

parameter

`KAFKA_12`

parameter

`KAFKA_13`

parameter

`KAFKA_14`

parameter

`KAFKA_15`

parameter

`KAFKA_16`

parameter

`KAFKA_17`

parameter

`KAFKA_18`

parameter

`KAFKA_19`

parameter

`KAFKA_20`

parameter

`KAFKA_21`

parameter

`KAFKA_22`

parameter

`KAFKA_23`

parameter

`KAFKA_24`

parameter

`KAFKA_25`

parameter

`KAFKA_26`

parameter

`KAFKA_27`

parameter

`KAFKA_28`

parameter

`KAFKA_29`

parameter

`KAFKA_30`

parameter

`KAFKA_31`
