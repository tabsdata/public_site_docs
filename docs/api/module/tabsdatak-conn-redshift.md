# tabsdatak.conn.redshift

> tabsdatak.conn.redshift API reference.

Source: https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift

|  |  |
| --- | --- |
| [`CopyRoleSpec`](#tabsdatak.conn.redshift.CopyRoleSpec) | The IAM role a `COPY` reads the staged files with, or an `UNLOAD` writes them with: its ARN, or `default` for the default role of the cluster or namespace. |
| [`CredentialsSpec`](#tabsdatak.conn.redshift.CredentialsSpec) | The credential type for Redshift connections: `AwsAccessSecretKey`, the access key of an IAM identity allowed to request temporary database credentials. |
| [`DestCfgKey`](#tabsdatak.conn.redshift.DestCfgKey) |  |
| [`DestCfgSpec`](#tabsdatak.conn.redshift.DestCfgSpec) |  |
| [`IdentifierSpec`](#tabsdatak.conn.redshift.IdentifierSpec) |  |
| [`IfTableExistsSpec`](#tabsdatak.conn.redshift.IfTableExistsSpec) |  |
| [`MergeCfg`](https://docs.tabsdata.com/api/category/connectors/destination/mergecfg-redshift) | How `if_table_exists="merge"` matches incoming rows onto a target table. |
| [`MergeCfgSpec`](#tabsdatak.conn.redshift.MergeCfgSpec) | One `MergeCfg` per entry in `RedshiftDest.tables`, in the same order. |
| [`MergeColumnSpec`](#tabsdatak.conn.redshift.MergeColumnSpec) |  |
| [`MergeColumnsSpec`](#tabsdatak.conn.redshift.MergeColumnsSpec) |  |
| [`QueriesSpec`](#tabsdatak.conn.redshift.QueriesSpec) |  |
| [`RedshiftColumnSpec`](#tabsdatak.conn.redshift.RedshiftColumnSpec) |  |
| [`RedshiftDest`](https://docs.tabsdata.com/api/category/connectors/destination/redshiftdest) | Amazon Redshift destination for `@subscriber` -- one output slot per table. |
| [`RedshiftDestConn`](https://docs.tabsdata.com/api/category/connectors/destination/redshiftdestconn) | Amazon Redshift connection, to a provisioned cluster or a serverless workgroup. |
| [`RedshiftSrc`](https://docs.tabsdata.com/api/category/connectors/source/redshiftsrc) | Redshift source for `@publisher` -- one output slot per query. |
| [`RedshiftSrcConn`](https://docs.tabsdata.com/api/category/connectors/source/redshiftsrcconn) | Amazon Redshift connection used by `RedshiftSrc`, to a provisioned cluster or a serverless workgroup. |
| [`RedshiftTableNameSpec`](#tabsdatak.conn.redshift.RedshiftTableNameSpec) |  |
| [`RedshiftTableNamesSpec`](#tabsdatak.conn.redshift.RedshiftTableNamesSpec) | A list of Redshift table names (see `RedshiftTableNameSpec`), each at most once: names that differ only in quoting or in case (Redshift lower-cases every name) are the same table. |
| [`S3Location`](https://docs.tabsdata.com/api/category/connectors/destination/s3location-redshift) | S3 staging area for `RedshiftSrc` and `RedshiftDest`. |
| [`SchemaEvolutionSpec`](#tabsdatak.conn.redshift.SchemaEvolutionSpec) |  |
| [`SrcCfgKey`](#tabsdatak.conn.redshift.SrcCfgKey) |  |
| [`SrcCfgSpec`](#tabsdatak.conn.redshift.SrcCfgSpec) |  |

* * *

## CopyRoleSpec

type\_alias

```python
CopyRoleSpec: StrOrSecretSpec
```

**Resolved type:**

```python
str | Secret
```

The IAM role a `COPY` reads the staged files with, or an `UNLOAD` writes them with: its ARN, or `default` for the default role of the cluster or namespace.

* * *

## CredentialsSpec

type\_alias

```python
CredentialsSpec: AwsAccessSecretKey
```

The credential type for Redshift connections: [`AwsAccessSecretKey`](https://docs.tabsdata.com/api/category/connectors/credentials/awsaccesssecretkey), the access key of an IAM identity allowed to request temporary database credentials.

* * *

## DestCfgKey

type\_alias

```python
DestCfgKey: Literal['redshift.logging_level', 'redshift.staging_file_mb', 'redshift.case_sensitive_identifiers', 'redshift.merge_mode']
```

* * *

## DestCfgSpec

type\_alias

```python
DestCfgSpec: Mapping[DestCfgKey, Any]
```

**Resolved type:**

```python
Mapping[Literal['redshift.logging_level', 'redshift.staging_file_mb', 'redshift.case_sensitive_identifiers', 'redshift.merge_mode'], Any]
```

* * *

## IdentifierSpec

type\_alias

```python
IdentifierSpec: StrOrSecretSpec
```

**Resolved type:**

```python
str | Secret
```

* * *

## IfTableExistsSpec

type\_alias

```python
IfTableExistsSpec: Literal['append', 'replace', 'merge']
```

* * *

## MergeCfgSpec

type\_alias

```python
MergeCfgSpec: list[MergeCfg]
```

One `MergeCfg` per entry in `RedshiftDest.tables`, in the same order.

* * *

## MergeColumnSpec

type\_alias

```python
MergeColumnSpec: RedshiftColumnSpec
```

**Resolved type:**

```python
str
```

* * *

## MergeColumnsSpec

type\_alias

```python
MergeColumnsSpec: list[RedshiftColumnSpec]
```

**Resolved type:**

```python
list[str]
```

* * *

## QueriesSpec

type\_alias

```python
QueriesSpec: list[str]
```

* * *

## RedshiftColumnSpec

type\_alias

```python
RedshiftColumnSpec: str
```

* * *

## RedshiftTableNameSpec

type\_alias

```python
RedshiftTableNameSpec: str
```

* * *

## RedshiftTableNamesSpec

type\_alias

```python
RedshiftTableNamesSpec: list[RedshiftTableNameSpec]
```

**Resolved type:**

```python
list[str]
```

A list of Redshift table names (see [`RedshiftTableNameSpec`](https://docs.tabsdata.com/api/module/tabsdatak-conn-redshift#tabsdatak.conn.redshift.RedshiftTableNameSpec)), each at most once: names that differ only in quoting or in case (Redshift lower-cases every name) are the same table.

* * *

## SchemaEvolutionSpec

type\_alias

```python
SchemaEvolutionSpec: Literal['strict', 'update']
```

* * *

## SrcCfgKey

type\_alias

```python
SrcCfgKey: Literal['redshift.logging_level', 'tabsdata.src_metadata.drop']
```

* * *

## SrcCfgSpec

type\_alias

```python
SrcCfgSpec: Mapping[SrcCfgKey, Any]
```

**Resolved type:**

```python
Mapping[Literal['redshift.logging_level', 'tabsdata.src_metadata.drop'], Any]
```
