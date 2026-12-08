# tabsdatak.conn.awsglue

> tabsdatak.conn.awsglue API reference.

Source: https://docs.tabsdata.com/api/module/tabsdatak-conn-awsglue

|  |  |
| --- | --- |
| [`AwsGlueDest`](https://docs.tabsdata.com/api/category/connectors/destination/awsgluedest) | AWS Glue destination for `@subscriber` -- one output slot per table. |
| [`AwsGlueDestConn`](https://docs.tabsdata.com/api/category/connectors/destination/awsgluedestconn) | AWS Glue Data Catalog connection used by `AwsGlueDest`. |
| [`AwsGlueTableNameSpec`](#tabsdatak.conn.awsglue.AwsGlueTableNameSpec) | An AWS Glue table name, `table` or `database.table`; each part is 1-255 characters, lowercase letters, digits and underscores. |
| [`AwsGlueTableNamesSpec`](#tabsdatak.conn.awsglue.AwsGlueTableNamesSpec) | A list of AWS Glue table names (see `AwsGlueTableNameSpec`), each at most once. |
| [`CatalogIdSpec`](#tabsdatak.conn.awsglue.CatalogIdSpec) | The id of an AWS Glue Data Catalog: the 12-digit id of the AWS account that owns it. |
| [`CredentialsSpec`](#tabsdatak.conn.awsglue.CredentialsSpec) | The credential type for AWS Glue connections: `AwsAccessSecretKey` (access key ID + secret access key), used for both the Glue Data Catalog and the S3 bucket. |
| [`DatabaseSpec`](#tabsdatak.conn.awsglue.DatabaseSpec) | An AWS Glue database name: 1-255 characters, lowercase letters, digits and underscores -- the names Amazon Athena reads without quoting. |
| [`DestCfgKey`](#tabsdatak.conn.awsglue.DestCfgKey) |  |
| [`DestCfgSpec`](#tabsdatak.conn.awsglue.DestCfgSpec) |  |
| [`IfTableExistsSpec`](#tabsdatak.conn.awsglue.IfTableExistsSpec) |  |
| [`SchemaEvolutionSpec`](#tabsdatak.conn.awsglue.SchemaEvolutionSpec) |  |

* * *

## AwsGlueTableNameSpec

type\_alias

```python
AwsGlueTableNameSpec: str
```

An AWS Glue table name, `table` or `database.table`; each part is 1-255 characters, lowercase letters, digits and underscores.

* * *

## AwsGlueTableNamesSpec

type\_alias

```python
AwsGlueTableNamesSpec: list[AwsGlueTableNameSpec]
```

**Resolved type:**

```python
list[str]
```

A list of AWS Glue table names (see [`AwsGlueTableNameSpec`](https://docs.tabsdata.com/api/module/tabsdatak-conn-awsglue#tabsdatak.conn.awsglue.AwsGlueTableNameSpec)), each at most once.

* * *

## CatalogIdSpec

type\_alias

```python
CatalogIdSpec: StrOrSecretSpec
```

**Resolved type:**

```python
str | Secret
```

The id of an AWS Glue Data Catalog: the 12-digit id of the AWS account that owns it. Accepts a plain string or a [`Secret`](https://docs.tabsdata.com/api/category/connectors/credentials/secret).

* * *

## CredentialsSpec

type\_alias

```python
CredentialsSpec: AwsAccessSecretKey
```

The credential type for AWS Glue connections: [`AwsAccessSecretKey`](https://docs.tabsdata.com/api/category/connectors/credentials/awsaccesssecretkey) (access key ID + secret access key), used for both the Glue Data Catalog and the S3 bucket.

* * *

## DatabaseSpec

type\_alias

```python
DatabaseSpec: StrOrSecretSpec
```

**Resolved type:**

```python
str | Secret
```

An AWS Glue database name: 1-255 characters, lowercase letters, digits and underscores -- the names Amazon Athena reads without quoting. Accepts a plain string or a [`Secret`](https://docs.tabsdata.com/api/category/connectors/credentials/secret).

* * *

## DestCfgKey

type\_alias

```python
DestCfgKey: Literal['awsglue.logging_level']
```

* * *

## DestCfgSpec

type\_alias

```python
DestCfgSpec: Mapping[DestCfgKey, Any]
```

**Resolved type:**

```python
Mapping[Literal['awsglue.logging_level'], Any]
```

* * *

## IfTableExistsSpec

type\_alias

```python
IfTableExistsSpec: Literal['append', 'replace']
```

* * *

## SchemaEvolutionSpec

type\_alias

```python
SchemaEvolutionSpec: Literal['update', 'strict']
```
