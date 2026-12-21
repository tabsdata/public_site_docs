# Connectors

> The connectors built into Tabsdata, and the source and destination classes each one provides.

Source: https://docs.tabsdata.com/developer/guide/connectors/

A **connector** is the set of Python classes Tabsdata uses to read from or write to one external system. Every built-in connector is part of the `tabsdatak.conn` package and provides a source class, a destination class, or both, along with the connection types that hold the system's address and credentials.

A publisher uses a connector's source class to read from the external system and write into Tabsdata tables. A subscriber uses a connector's destination class to read from Tabsdata tables and write out to the external system. Neither class stores credentials. The address and credentials live on the [connection](https://docs.tabsdata.com/developer/guide/connections) of the collection the function is registered in, so the same connection is shared by every publisher or subscriber in that collection.

Kafka and the three CDC connectors provide a stream source class instead of a source class. A [stream publisher](https://docs.tabsdata.com/developer/guide/functions/stream-publishers) uses a stream source to consume the external system continuously, and runs each time a batch of messages or changes rolls over instead of on a manual, cron, or table trigger.

## Built-in connectors

Each class links to its source or destination page. That page covers the connection fields and the options of the class, and links to a full walkthrough in Tutorials.

| Connector | Publisher | Stream publisher | Subscriber |
| --- | --- | --- | --- |
| Amazon Redshift | [`RedshiftSrc`](https://docs.tabsdata.com/developer/guide/sources/redshift) |  | [`RedshiftDest`](https://docs.tabsdata.com/developer/guide/destinations/redshift) |
| Amazon S3 | [`S3Src`](https://docs.tabsdata.com/developer/guide/sources/amazon-s3) |  | [`S3Dest`](https://docs.tabsdata.com/developer/guide/destinations/amazon-s3) |
| Apache Druid |  |  | [`DruidDest`](https://docs.tabsdata.com/developer/guide/destinations/druid) |
| AWS Glue |  |  | [`AwsGlueDest`](https://docs.tabsdata.com/developer/guide/destinations/aws-glue) |
| Azure Blob Storage | [`AzureBlobSrc`](https://docs.tabsdata.com/developer/guide/sources/azure) |  | [`AzureBlobDest`](https://docs.tabsdata.com/developer/guide/destinations/azure) |
| BigQuery | [`BigQuerySrc`](https://docs.tabsdata.com/developer/guide/sources/bigquery) |  | [`BigQueryDest`](https://docs.tabsdata.com/developer/guide/destinations/bigquery) |
| ClickHouse | [`ClickHouseSrc`](https://docs.tabsdata.com/developer/guide/sources/clickhouse) |  | [`ClickHouseDest`](https://docs.tabsdata.com/developer/guide/destinations/clickhouse) |
| Databricks | [`DatabricksSrc`](https://docs.tabsdata.com/developer/guide/sources/databricks) |  | [`DatabricksDest`](https://docs.tabsdata.com/developer/guide/destinations/databricks) |
| Db2 | [`Db2Src`](https://docs.tabsdata.com/developer/guide/sources/db2) |  | [`Db2Dest`](https://docs.tabsdata.com/developer/guide/destinations/db2) |
| Db2 CDC |  | [`Db2CdcStreamSrc`](https://docs.tabsdata.com/developer/guide/sources/db2-cdc) |  |
| Google Cloud Storage | [`GCSSrc`](https://docs.tabsdata.com/developer/guide/sources/gcp) |  | [`GCSDest`](https://docs.tabsdata.com/developer/guide/destinations/gcp) |
| Kafka |  | [`KafkaStreamSrc`](https://docs.tabsdata.com/developer/guide/sources/kafka) |  |
| Local File System | [`LocalFileSrc`](https://docs.tabsdata.com/developer/guide/sources/local-file-system) |  | [`LocalFileDest`](https://docs.tabsdata.com/developer/guide/destinations/local-file-system) |
| MariaDB | [`MySQLSrc`](https://docs.tabsdata.com/developer/guide/sources/mariadb) |  | [`MySQLDest`](https://docs.tabsdata.com/developer/guide/destinations/mariadb) |
| MongoDB |  |  | [`MongoDBDest`](https://docs.tabsdata.com/developer/guide/destinations/mongodb) |
| MSSQL | [`MSSQLSrc`](https://docs.tabsdata.com/developer/guide/sources/mssql) |  | [`MSSQLDest`](https://docs.tabsdata.com/developer/guide/destinations/mssql) |
| MySQL | [`MySQLSrc`](https://docs.tabsdata.com/developer/guide/sources/mysql) |  | [`MySQLDest`](https://docs.tabsdata.com/developer/guide/destinations/mysql) |
| MySQL CDC |  | [`MySQLCdcStreamSrc`](https://docs.tabsdata.com/developer/guide/sources/mysql-cdc) |  |
| Oracle | [`OracleSrc`](https://docs.tabsdata.com/developer/guide/sources/oracle) |  | [`OracleDest`](https://docs.tabsdata.com/developer/guide/destinations/oracle) |
| Postgres | [`PostgresSrc`](https://docs.tabsdata.com/developer/guide/sources/postgres) |  | [`PostgresDest`](https://docs.tabsdata.com/developer/guide/destinations/postgres) |
| Postgres CDC |  | [`PostgresCdcStreamSrc`](https://docs.tabsdata.com/developer/guide/sources/postgres-cdc) |  |
| Salesforce | [`SalesforceSrc`](https://docs.tabsdata.com/developer/guide/sources/salesforce), [`SalesforceReportSrc`](https://docs.tabsdata.com/developer/guide/sources/salesforce) |  |  |
| Snowflake | [`SnowflakeSrc`](https://docs.tabsdata.com/developer/guide/sources/snowflake) |  | [`SnowflakeDest`](https://docs.tabsdata.com/developer/guide/destinations/snowflake) |
| StarRocks | [`StarRocksSrc`](https://docs.tabsdata.com/developer/guide/sources/starrocks) |  | [`StarRocksDest`](https://docs.tabsdata.com/developer/guide/destinations/starrocks) |

note

The MySQL connector, for `mysql+mysqlconnector://` URIs only, and the SQL Server connector need a database driver that Tabsdata does not redistribute. See [Installing Third-Party Database Drivers](https://docs.tabsdata.com/developer/server-admin/third-party-database-drivers) to add the driver to your Tabsdata server.

## Other systems

To connect a system that has no built-in connector, write a custom connector. See [Custom Connectors](https://docs.tabsdata.com/developer/guide/plugins).
