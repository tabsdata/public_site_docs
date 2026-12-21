# Errors

Source: https://docs.tabsdata.com/api/category/errors/error/

|  |  |
| --- | --- |
| [`ApiErrorCode`](https://docs.tabsdata.com/api/category/errors/error/apierrorcode) | Error codes for the framework API (`tabsdatak.api` / `tabsdatak.spi`). |
| [`ApiException`](https://docs.tabsdata.com/api/category/errors/error/apiexception) | Top-level exception for the framework API. |
| [`ApiInitException`](https://docs.tabsdata.com/api/category/errors/error/apiinitexception) | An API object could not be created (attribute type/value issue). |
| [`ApiInternalException`](https://docs.tabsdata.com/api/category/errors/error/apiinternalexception) | An internal API error -- a bug. |
| [`ApiRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/apiruntimeexception) | An API object is invalid due to runtime conditions (e.g. |
| [`AwsGlueErrorCode`](https://docs.tabsdata.com/api/category/errors/error/awsglueerrorcode) | Error codes for the AWS Glue connector. |
| [`AwsGlueRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/awsglueruntimeexception) | Runtime failure (plugin / I/O) for the AWS Glue connector. |
| [`AzureBlobErrorCode`](https://docs.tabsdata.com/api/category/errors/error/azurebloberrorcode) | Error codes for the AzureBlob connector. |
| [`AzureBlobRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/azureblobruntimeexception) | Runtime failure (plugin / I/O) for the AzureBlob connector. |
| [`AzureBlobValidateException`](https://docs.tabsdata.com/api/category/errors/error/azureblobvalidateexception) | Cross-field validation failure for the AzureBlob connector. |
| [`BigQueryErrorCode`](https://docs.tabsdata.com/api/category/errors/error/bigqueryerrorcode) | Error codes for the BigQuery connector. |
| [`BigQueryRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/bigqueryruntimeexception) | Runtime failure (plugin / I/O) for the BigQuery connector. |
| [`BigQueryValidateException`](https://docs.tabsdata.com/api/category/errors/error/bigqueryvalidateexception) | Cross-field validation failure for the BigQuery connector. |
| [`ClickHouseErrorCode`](https://docs.tabsdata.com/api/category/errors/error/clickhouseerrorcode) | Error codes for the ClickHouse connector. |
| [`ClickHouseRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/clickhouseruntimeexception) | Runtime failure (plugin / I/O) for the ClickHouse connector. |
| [`ClickHouseValidateException`](https://docs.tabsdata.com/api/category/errors/error/clickhousevalidateexception) | Cross-field validation failure for the ClickHouse connector. |
| [`ConnErrorCode`](https://docs.tabsdata.com/api/category/errors/error/connerrorcode) | Error codes shared across the connector-common layer. |
| [`ConnException`](https://docs.tabsdata.com/api/category/errors/error/connexception) | Top-level base exception for the connector hierarchy. |
| [`ConnInitException`](https://docs.tabsdata.com/api/category/errors/error/conninitexception) | A connector-layer object could not be created (attribute type / value issue at construction time). |
| [`ConnStateException`](https://docs.tabsdata.com/api/category/errors/error/connstateexception) | A source could not keep, or read back, the state it carries from one run to the next. |
| [`ConnStreamException`](https://docs.tabsdata.com/api/category/errors/error/connstreamexception) | A stream source broke a contract of the shared stream machinery while it ran. |
| [`ConstraintError`](https://docs.tabsdata.com/api/category/errors/error/constrainterror) | A field-value rule failure, carrying the `ErrorCode` describing it. |
| [`DatabricksErrorCode`](https://docs.tabsdata.com/api/category/errors/error/databrickserrorcode) | Error codes for the Databricks connector. |
| [`DatabricksRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/databricksruntimeexception) | Runtime failure (plugin / I/O) for the Databricks connector. |
| [`DatabricksValidateException`](https://docs.tabsdata.com/api/category/errors/error/databricksvalidateexception) | Cross-field validation failure for the Databricks connector. |
| [`Db2ErrorCode`](https://docs.tabsdata.com/api/category/errors/error/db2errorcode) | Error codes for the Db2 connector. |
| [`Db2RuntimeException`](https://docs.tabsdata.com/api/category/errors/error/db2runtimeexception) | Runtime failure (plugin / I/O) for the Db2 connector. |
| [`Db2ValidateException`](https://docs.tabsdata.com/api/category/errors/error/db2validateexception) | Cross-field validation failure for the Db2 connector. |
| [`DevErrorCode`](https://docs.tabsdata.com/api/category/errors/error/deverrorcode) | Error codes for the Development connectors. |
| [`DevRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/devruntimeexception) | Runtime failure (plugin / I/O) for the Development connectors. |
| [`DevValidateException`](https://docs.tabsdata.com/api/category/errors/error/devvalidateexception) | Cross-field validation failure for the Development connectors. |
| [`DruidErrorCode`](https://docs.tabsdata.com/api/category/errors/error/druiderrorcode) | Error codes for the Druid connector. |
| [`DruidRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/druidruntimeexception) | Runtime failure (plugin / I/O) for the Druid connector. |
| [`ErrorCode`](https://docs.tabsdata.com/api/category/errors/error/errorcode) | Abstract base for connector error-code enums. |
| [`ErrorDef`](https://docs.tabsdata.com/api/category/errors/error/errordef) | Static description of one error site: the exception class to raise plus a `str.format_map` message template. |
| [`FileCommonErrorCode`](https://docs.tabsdata.com/api/category/errors/error/filecommonerrorcode) | Error codes shared by the cloud-file connectors. |
| [`FileRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/fileruntimeexception) | Runtime failure (plugin / I/O) shared by the cloud-file connectors. |
| [`FileValidateException`](https://docs.tabsdata.com/api/category/errors/error/filevalidateexception) | Cross-field validation failure shared by the cloud-file connectors. |
| [`GCSErrorCode`](https://docs.tabsdata.com/api/category/errors/error/gcserrorcode) | Error codes for the GCS connector. |
| [`GCSRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/gcsruntimeexception) | Runtime failure (plugin / I/O) for the GCS connector. |
| [`GCSValidateException`](https://docs.tabsdata.com/api/category/errors/error/gcsvalidateexception) | Cross-field validation failure for the GCS connector. |
| [`KafkaErrorCode`](https://docs.tabsdata.com/api/category/errors/error/kafkaerrorcode) | Error codes for the Kafka connector. |
| [`KafkaRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/kafkaruntimeexception) | Runtime failure (plugin / consumer / serde) for the Kafka connector. |
| [`KafkaValidateException`](https://docs.tabsdata.com/api/category/errors/error/kafkavalidateexception) | Cross-field validation failure for the Kafka connector. |
| [`LocalFileErrorCode`](https://docs.tabsdata.com/api/category/errors/error/localfileerrorcode) | Error codes for the LocalFile connector. |
| [`LocalFileRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/localfileruntimeexception) | Runtime failure (plugin / I/O) for the LocalFile connector. |
| [`LocalFileValidateException`](https://docs.tabsdata.com/api/category/errors/error/localfilevalidateexception) | Cross-field validation failure for the LocalFile connector. |
| [`MongoDBErrorCode`](https://docs.tabsdata.com/api/category/errors/error/mongodberrorcode) | Error codes for the MongoDB connector. |
| [`MongoDBRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/mongodbruntimeexception) | Runtime failure (plugin / I/O) for the MongoDB connector. |
| [`MongoDBValidateException`](https://docs.tabsdata.com/api/category/errors/error/mongodbvalidateexception) | Cross-field validation failure for the MongoDB connector. |
| [`MssqlErrorCode`](https://docs.tabsdata.com/api/category/errors/error/mssqlerrorcode) | Error codes for the MSSQL connector. |
| [`MSSQLRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/mssqlruntimeexception) | Runtime failure (plugin / I/O) for the MSSQL connector. |
| [`MSSQLValidateException`](https://docs.tabsdata.com/api/category/errors/error/mssqlvalidateexception) | Cross-field validation failure for the MSSQL connector. |
| [`MysqlErrorCode`](https://docs.tabsdata.com/api/category/errors/error/mysqlerrorcode) | Error codes for the MySQL connector. |
| [`MySQLRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/mysqlruntimeexception) | Runtime failure (plugin / I/O) for the MySQL connector. |
| [`MySQLValidateException`](https://docs.tabsdata.com/api/category/errors/error/mysqlvalidateexception) | Cross-field validation failure for the MySQL connector. |
| [`OracleErrorCode`](https://docs.tabsdata.com/api/category/errors/error/oracleerrorcode) | Error codes for the Oracle connector. |
| [`OracleRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/oracleruntimeexception) | Runtime failure (plugin / I/O) for the Oracle connector. |
| [`OracleValidateException`](https://docs.tabsdata.com/api/category/errors/error/oraclevalidateexception) | Cross-field validation failure for the Oracle connector. |
| [`PostgresErrorCode`](https://docs.tabsdata.com/api/category/errors/error/postgreserrorcode) | Error codes for the Postgres connector. |
| [`PostgresRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/postgresruntimeexception) | Runtime failure (plugin / I/O) for the Postgres connector. |
| [`PostgresValidateException`](https://docs.tabsdata.com/api/category/errors/error/postgresvalidateexception) | Cross-field validation failure for the Postgres connector. |
| [`RedshiftErrorCode`](https://docs.tabsdata.com/api/category/errors/error/redshifterrorcode) | Error codes for the Redshift connector. |
| [`RedshiftRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/redshiftruntimeexception) | Runtime failure (plugin / I/O) for the Redshift connector. |
| [`RedshiftValidateException`](https://docs.tabsdata.com/api/category/errors/error/redshiftvalidateexception) | Cross-field validation failure for the Redshift connector. |
| [`S3ErrorCode`](https://docs.tabsdata.com/api/category/errors/error/s3errorcode) | Error codes for the S3 connector. |
| [`S3RuntimeException`](https://docs.tabsdata.com/api/category/errors/error/s3runtimeexception) | Runtime failure (plugin / I/O) for the S3 connector. |
| [`S3ValidateException`](https://docs.tabsdata.com/api/category/errors/error/s3validateexception) | Cross-field validation failure for the S3 connector. |
| [`SalesforceErrorCode`](https://docs.tabsdata.com/api/category/errors/error/salesforceerrorcode) | Error codes for the Salesforce connector. |
| [`SalesforceRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/salesforceruntimeexception) | Runtime failure (plugin / I/O) for the Salesforce connector. |
| [`SalesforceValidateException`](https://docs.tabsdata.com/api/category/errors/error/salesforcevalidateexception) | Cross-field validation failure for the Salesforce connector. |
| [`SnowflakeErrorCode`](https://docs.tabsdata.com/api/category/errors/error/snowflakeerrorcode) | Error codes for the Snowflake connector. |
| [`SnowflakeRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/snowflakeruntimeexception) | Runtime failure (plugin / I/O) for the Snowflake connector. |
| [`SnowflakeValidateException`](https://docs.tabsdata.com/api/category/errors/error/snowflakevalidateexception) | Cross-field validation failure for the Snowflake connector. |
| [`SqlCdcErrorCode`](https://docs.tabsdata.com/api/category/errors/error/sqlcdcerrorcode) | Error codes for the shared CDC machinery. |
| [`SqlCdcException`](https://docs.tabsdata.com/api/category/errors/error/sqlcdcexception) | Failure raised by the shared CDC machinery. |
| [`SqlCommonErrorCode`](https://docs.tabsdata.com/api/category/errors/error/sqlcommonerrorcode) | Error codes for the shared SQL machinery. |
| [`SqlCommonRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/sqlcommonruntimeexception) | Runtime failure inside the shared SQL machinery. |
| [`SqlCommonValidateException`](https://docs.tabsdata.com/api/category/errors/error/sqlcommonvalidateexception) | Cross-field validation failure in a shared SQL descriptor. |
| [`StarRocksErrorCode`](https://docs.tabsdata.com/api/category/errors/error/starrockserrorcode) | Error codes for the StarRocks connector. |
| [`StarRocksRuntimeException`](https://docs.tabsdata.com/api/category/errors/error/starrocksruntimeexception) | Runtime failure (plugin / I/O) for the StarRocks connector. |
| [`StarRocksValidateException`](https://docs.tabsdata.com/api/category/errors/error/starrocksvalidateexception) | Cross-field validation failure for the StarRocks connector. |
| [`TabsdataException`](https://docs.tabsdata.com/api/category/errors/error/tabsdataexception) | Base class for every framework error. |
