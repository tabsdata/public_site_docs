# FileCommonErrorCode

> Error codes shared by the cloud-file connectors.

Source: https://docs.tabsdata.com/api/category/errors/error/filecommonerrorcode

class

```python
class FileCommonErrorCode(
    FILE_COMMON_1 = ErrorDef(ConnInitException, 'Source path cannot be empty'),
    FILE_COMMON_2 = ErrorDef(ConnInitException, "Source path '{path}' cannot contain '\\x00' (shown as '#')"),
    FILE_COMMON_3 = ErrorDef(ConnInitException, "Source path '{path}' cannot contain '.' or '..' segments"),
    FILE_COMMON_4 = ErrorDef(ConnInitException, "Source path '{path}' cannot contain '${{...}}' tokens (destination-only)"),
    FILE_COMMON_5 = ErrorDef(ConnInitException, "Source path '{path}' can use '*' only in the basename (last path segment)"),
    FILE_COMMON_6 = ErrorDef(ConnInitException, 'Destination path cannot be empty'),
    FILE_COMMON_7 = ErrorDef(ConnInitException, "Destination path '{path}' cannot contain '\\x00' (shown as '#')"),
    FILE_COMMON_8 = ErrorDef(ConnInitException, "Destination path '{path}' cannot contain '.' or '..' segments"),
    FILE_COMMON_9 = ErrorDef(ConnInitException, "Destination path '{path}' cannot contain '*' globs"),
    FILE_COMMON_10 = ErrorDef(ConnInitException, "Destination path '{path}' has unknown token '${{{token}}}'; must be one of {allowed}"),
    FILE_COMMON_11 = ErrorDef(ConnInitException, 'format_cfg[{format}] has unknown keys {unknown}; allowed for {format} ({side}): {allowed}'),
    FILE_COMMON_12 = ErrorDef(ConnInitException, 'format_cfg[{format}] must be a dict, got {got_type}'),
    FILE_COMMON_13 = ErrorDef(ConnInitException, "format_cfg side must be 'src' or 'dest', got '{side}'"),
    FILE_COMMON_16 = ErrorDef(FileRuntimeException, 'Slot/path count mismatch: {tables} tables vs {paths} target paths'),
    FILE_COMMON_17 = ErrorDef(ConnInitException, 'Source format=AUTO could not be inferred from paths {paths}: {reason}. Set `format=SrcFileFormat.<...>` explicitly.'),
    FILE_COMMON_18 = ErrorDef(ConnInitException, 'Destination format=AUTO could not be inferred from paths {paths}: {reason}. Set `format=DestFileFormat.<...>` explicitly.'),
    FILE_COMMON_19 = ErrorDef(ConnInitException, 'Cannot create FileStorageConnMetaModel'),
    FILE_COMMON_20 = ErrorDef(ConnInitException, 'Cannot create FileStorageEntity'),
    FILE_COMMON_21 = ErrorDef(ConnInitException, 'Cannot create FilePattern'),
    FILE_COMMON_22 = ErrorDef(ConnInitException, "Source path '{path}' must be relative (cannot start with '/')"),
    FILE_COMMON_23 = ErrorDef(ConnInitException, "Source path '{path}' cannot end with '/'"),
    FILE_COMMON_24 = ErrorDef(ConnInitException, "Source path '{path}' cannot contain empty segments ('//')"),
    FILE_COMMON_25 = ErrorDef(ConnInitException, "Destination path '{path}' must be relative (cannot start with '/')"),
    FILE_COMMON_26 = ErrorDef(ConnInitException, "Destination path '{path}' cannot end with '/'"),
    FILE_COMMON_27 = ErrorDef(ConnInitException, "Destination path '{path}' cannot contain empty segments ('//')"),
    FILE_COMMON_28 = ErrorDef(ConnInitException, "Source path '{path}' has a malformed worksheet fragment '#{fragment}': expected a decimal worksheet number, as in 'book.xlsx#2'"),
    FILE_COMMON_29 = ErrorDef(ConnInitException, "Source path '{path}' names worksheet 0: worksheet numbers start at 1, counting every sheet the workbook declares"),
    FILE_COMMON_30 = ErrorDef(ConnInitException, "Source path '{path}' has a '#<sheet>' worksheet fragment, which only an EXCEL source takes (format is {format})"),
    FILE_COMMON_31 = ErrorDef(ConnInitException, "An EBCDIC source needs a copybook: set format_cfg[SrcFileFormat.EBCDIC]['copybook'] to a list of copybook sources, one for each entry in 'paths'"),
    FILE_COMMON_32 = ErrorDef(ConnInitException, "An EBCDIC source reads one copybook per path, so format_cfg[SrcFileFormat.EBCDIC]['copybook'] must be a list of {paths} entries, one for each entry in 'paths' (got {given})"),
    FILE_COMMON_34 = ErrorDef(ConnInitException, "format_cfg[SrcFileFormat.EBCDIC]['codepage'] is '{codepage}', which is not a supported EBCDIC code page. Use one of: {supported}"),
    FILE_COMMON_33 = ErrorDef(ConnInitException, "Source path '{path}' uses a wildcard, which an EBCDIC source cannot: each path is read against its own copybook, and a wildcard stands for an unknown number of files. Name each file on its own path"),
    FILE_COMMON_35 = ErrorDef(ConnInitException, 'initial_last_modified is required when purge=True: purge deletes source files older than the incremental initial_last_modified cursor.'),
    FILE_COMMON_36 = ErrorDef(ConnInitException, "Source path '{path}' ends in the compression or archive extension '{codec}', so it names compressed files: set include_compressed=True to read them."),
    FILE_COMMON_37 = ErrorDef(FileRuntimeException, "The archive '{path}' must hold exactly one file, but {reason}."),
    FILE_COMMON_38 = ErrorDef(FileRuntimeException, "The file '{path}' has the extension '{inner}' inside '{outer}': only one compression or archive extension is read."),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes shared by the cloud-file connectors.

One variant per path / format-cfg / runtime validation site, reused by `azureblob`, `gcs`, `localfile` and `s3`. Raise via `FileCommonErrorCode.FILE_COMMON_N.exception`.

## Parameters

parameter

`FILE_COMMON_1`

parameter

`FILE_COMMON_2`

parameter

`FILE_COMMON_3`

parameter

`FILE_COMMON_4`

parameter

`FILE_COMMON_5`

parameter

`FILE_COMMON_6`

parameter

`FILE_COMMON_7`

parameter

`FILE_COMMON_8`

parameter

`FILE_COMMON_9`

parameter

`FILE_COMMON_10`

parameter

`FILE_COMMON_11`

parameter

`FILE_COMMON_12`

parameter

`FILE_COMMON_13`

parameter

`FILE_COMMON_16`

parameter

`FILE_COMMON_17`

parameter

`FILE_COMMON_18`

parameter

`FILE_COMMON_19`

parameter

`FILE_COMMON_20`

parameter

`FILE_COMMON_21`

parameter

`FILE_COMMON_22`

parameter

`FILE_COMMON_23`

parameter

`FILE_COMMON_24`

parameter

`FILE_COMMON_25`

parameter

`FILE_COMMON_26`

parameter

`FILE_COMMON_27`

parameter

`FILE_COMMON_28`

parameter

`FILE_COMMON_29`

parameter

`FILE_COMMON_30`

parameter

`FILE_COMMON_31`

parameter

`FILE_COMMON_32`

parameter

`FILE_COMMON_34`

parameter

`FILE_COMMON_33`

parameter

`FILE_COMMON_35`

parameter

`FILE_COMMON_36`

parameter

`FILE_COMMON_37`

parameter

`FILE_COMMON_38`
