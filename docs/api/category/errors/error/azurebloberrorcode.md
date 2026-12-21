# AzureBlobErrorCode

> Error codes for the AzureBlob connector.

Source: https://docs.tabsdata.com/api/category/errors/error/azurebloberrorcode

class

```python
class AzureBlobErrorCode(
    AZURE_BLOB_1 = ErrorDef(ConnInitException, 'AzureBlob connection validation failed'),
    AZURE_BLOB_2 = ErrorDef(ConnInitException, 'AzureBlobSrc validation failed'),
    AZURE_BLOB_3 = ErrorDef(AzureBlobValidateException, 'AzureBlobSrc.format_cfg format configuration validation failed'),
    AZURE_BLOB_4 = ErrorDef(ConnInitException, 'AzureBlobDest validation failed'),
    AZURE_BLOB_5 = ErrorDef(AzureBlobValidateException, 'AzureBlobDest.format_cfg format configuration validation failed'),
    AZURE_BLOB_6 = ErrorDef(AzureBlobRuntimeException, 'td_transporter binary not found in the runtime environment.'),
    AZURE_BLOB_7 = ErrorDef(AzureBlobRuntimeException, 'AzureBlob read failed (path={path})'),
    AZURE_BLOB_8 = ErrorDef(AzureBlobRuntimeException, 'AzureBlob write failed (target={target})'),
    AZURE_BLOB_9 = ErrorDef(AzureBlobRuntimeException, 'AzureBlob transporter report invalid (path={path})'),
    AZURE_BLOB_10 = ErrorDef(AzureBlobRuntimeException, 'AzureBlob credential resolution failed: {reason}'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the AzureBlob connector.

One variant per validation / runtime site. Raise via `AzureBlobErrorCode.AZURE_BLOB_N.exception`.

## Parameters

parameter

`AZURE_BLOB_1`

parameter

`AZURE_BLOB_2`

parameter

`AZURE_BLOB_3`

parameter

`AZURE_BLOB_4`

parameter

`AZURE_BLOB_5`

parameter

`AZURE_BLOB_6`

parameter

`AZURE_BLOB_7`

parameter

`AZURE_BLOB_8`

parameter

`AZURE_BLOB_9`

parameter

`AZURE_BLOB_10`
