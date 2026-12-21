# ConnErrorCode

> Error codes shared across the connector-common layer.

Source: https://docs.tabsdata.com/api/category/errors/error/connerrorcode

class

```python
class ConnErrorCode(
    CONN_1 = ErrorDef(ConnInitException, 'Cannot create UserPassword'),
    CONN_2 = ErrorDef(ConnInitException, 'Cannot create GCPJson'),
    CONN_3 = ErrorDef(ConnInitException, 'Cannot create AwsAccessSecretKey'),
    CONN_4 = ErrorDef(ConnInitException, 'Cannot create AzureAccountKey'),
    CONN_8 = ErrorDef(ConnInitException, "Configuration '{name}', invalid value '{value}'. Valid values are: {values}"),
    CONN_9 = ErrorDef(ConnInitException, 'Cannot create FqnDef'),
    CONN_10 = ErrorDef(ConnInitException, 'Cannot create GCPHmac'),
    CONN_11 = ErrorDef(ConnInitException, 'Cannot create Column'),
    CONN_12 = ErrorDef(ConnInitException, 'Cannot create ReportingEntity'),
    CONN_13 = ErrorDef(ConnInitException, 'Cannot create ObjectsEntity'),
    CONN_14 = ErrorDef(ConnInitException, 'Cannot create ReportingConnMetaModel'),
    CONN_15 = ErrorDef(ConnInitException, 'Cannot create ObjectsConnMetaModel'),
    CONN_16 = ErrorDef(ConnInitException, 'Cannot create Property'),
    CONN_17 = ErrorDef(ConnInitException, "The value is not a cloud object-key prefix (it must start with '/', have no trailing '/' except the bare root, and no empty segments, backslash or NUL): {value!r}"),
    CONN_18 = ErrorDef(ConnInitException, "The value is not an absolute local path (POSIX '/a/b' or Windows 'C:/a/b'; UNC and relative paths are rejected, as are empty segments and NUL): {value!r}"),
    CONN_19 = ErrorDef(ConnInitException, 'The value is not a valid S3 bucket name (3-63 characters of lowercase letters, digits and hyphens, starting and ending alphanumeric): {value!r}'),
    CONN_20 = ErrorDef(ConnInitException, "The value is not a valid AWS region name (for example 'us-east-1' or 'us-gov-west-1'): {value!r}"),
    CONN_21 = ErrorDef(ConnInitException, 'The value is not a valid GCS bucket name (3-63 characters of lowercase letters, digits, hyphens and underscores, starting and ending alphanumeric): {value!r}'),
    CONN_22 = ErrorDef(ConnInitException, 'The value is not a valid Azure Blob container name (3-63 characters of lowercase letters and digits, with single hyphens that neither lead nor trail): {value!r}'),
    CONN_23 = ErrorDef(ConnInitException, "The value is not a DNS host name or an IPv4 literal (for example 'localhost', 'db.example.com' or '10.0.0.1'): {value!r}"),
    CONN_24 = ErrorDef(ConnInitException, 'The value is not a TCP port number (1-65535, written without leading zeros, sign or spaces): {value!r}'),
    CONN_25 = ErrorDef(ConnInitException, 'The value is not a boolean flag (one of true/false, t/f, yes/no, y/n, on/off or 1/0, in any case): {value!r}'),
    CONN_26 = ErrorDef(ConnInitException, 'The FqnDef separator must be non-empty'),
    CONN_27 = ErrorDef(ConnInitException, 'The FqnDef quote, when set, must be non-empty'),
    CONN_28 = ErrorDef(ConnInitException, 'The entity_whitelist entry at index {index} is not a valid regular expression: {value!r}: {reason}'),
    CONN_29 = ErrorDef(ConnInitException, 'The name has {parts} parts, which exceeds the maximum of {max_parts}: {value!r}'),
    CONN_30 = ErrorDef(ConnInitException, 'The value is not a valid {syntax} qualified name: {value!r}: {reason}'),
    CONN_31 = ErrorDef(ConnInitException, 'The configuration key at {path} must be a string; its type is {type}'),
    CONN_32 = ErrorDef(ConnInitException, 'The configuration value at {path} must be a string, number, boolean, null, list or dict; its type is {type}'),
    CONN_33 = ErrorDef(ConnStreamException, 'The buffer sentinel has no base offset; the ingester must provide one at initialization'),
    CONN_34 = ErrorDef(ConnStreamException, 'The ingester {ingester} reported an offset to record without staging, but gave {offset!r}: it must report the offset the stream resumes from'),
    CONN_35 = ErrorDef(ConnStreamException, 'The acknowledgement of the staged offset failed after {attempts} attempts; the stream stops and the staged data is read again: {error}'),
    CONN_36 = ErrorDef(ConnStreamException, 'The stream restarted {restarts} times in a row without staging anything, the last time because {reason}; it stops so the cause can be addressed'),
    CONN_37 = ErrorDef(ConnInitException, 'The name {value!r} is listed more than once: it names the same object as {first!r}'),
    CONN_38 = ErrorDef(ConnStateException, 'The schema output slot {slot} was served with cannot be kept for later runs: {detail}'),
    CONN_39 = ErrorDef(ConnStateException, 'The schema kept for output slot {slot} cannot be read: {detail}'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes shared across the connector-common layer.

One variant per validation site (credentials, cloud locations, explorer/metadata). Raise via `ConnErrorCode.CONN_N.exception`.

## Parameters

parameter

`CONN_1`

parameter

`CONN_2`

parameter

`CONN_3`

parameter

`CONN_4`

parameter

`CONN_8`

parameter

`CONN_9`

parameter

`CONN_10`

parameter

`CONN_11`

parameter

`CONN_12`

parameter

`CONN_13`

parameter

`CONN_14`

parameter

`CONN_15`

parameter

`CONN_16`

parameter

`CONN_17`

parameter

`CONN_18`

parameter

`CONN_19`

parameter

`CONN_20`

parameter

`CONN_21`

parameter

`CONN_22`

parameter

`CONN_23`

parameter

`CONN_24`

parameter

`CONN_25`

parameter

`CONN_26`

parameter

`CONN_27`

parameter

`CONN_28`

parameter

`CONN_29`

parameter

`CONN_30`

parameter

`CONN_31`

parameter

`CONN_32`

parameter

`CONN_33`

parameter

`CONN_34`

parameter

`CONN_35`

parameter

`CONN_36`

parameter

`CONN_37`

parameter

`CONN_38`

parameter

`CONN_39`
