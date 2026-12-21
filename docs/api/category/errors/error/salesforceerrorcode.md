# SalesforceErrorCode

> Error codes for the Salesforce connector.

Source: https://docs.tabsdata.com/api/category/errors/error/salesforceerrorcode

class

```python
class SalesforceErrorCode(
    SALESFORCE_1 = ErrorDef(ConnInitException, 'SalesforceTokenCredentials validation failed'),
    SALESFORCE_2 = ErrorDef(ConnInitException, 'SalesforceSrcConn validation failed'),
    SALESFORCE_3 = ErrorDef(ConnInitException, 'SalesforceSrc validation failed'),
    SALESFORCE_4 = ErrorDef(ConnInitException, 'SalesforceReportSrc validation failed'),
    SALESFORCE_5 = ErrorDef(ConnInitException, 'Salesforce API name must be 1-80 chars (got {length}): {value!r}'),
    SALESFORCE_6 = ErrorDef(ConnInitException, 'Salesforce instance URL must be an https:// URL on salesforce.com / force.com: {value!r}'),
    SALESFORCE_7 = ErrorDef(ConnInitException, "Salesforce API version must match '<major>.<minor>' with 1-3 digit major and 1-2 digit minor (e.g. '60.0'): {value!r}"),
    SALESFORCE_8 = ErrorDef(ConnInitException, "Salesforce API name must start with a letter, contain only letters/digits/underscores with no consecutive underscores, and may end with '__c' or '__r': {value!r}"),
    SALESFORCE_9 = ErrorDef(SalesforceRuntimeException, 'Salesforce login failed (instance_url={instance_url!r})'),
    SALESFORCE_10 = ErrorDef(SalesforceRuntimeException, 'Salesforce SOQL query failed (query_index={query_index})'),
    SALESFORCE_11 = ErrorDef(SalesforceRuntimeException, "Salesforce SOQL query at index {query_index} contains '$lastModified' token but no initial_last_modified was provided"),
    SALESFORCE_12 = ErrorDef(SalesforceRuntimeException, 'Unsupported Salesforce credentials type: {kind}'),
    SALESFORCE_13 = ErrorDef(SalesforceRuntimeException, 'Salesforce report not found ({find_by}={report!r})'),
    SALESFORCE_14 = ErrorDef(SalesforceRuntimeException, "Salesforce report '{report}' is ambiguous: found by both id and name. Set find_report_by to disambiguate."),
    SALESFORCE_15 = ErrorDef(SalesforceRuntimeException, "Salesforce report '{report}' has format {format!r}; only 'Tabular' is supported"),
    SALESFORCE_16 = ErrorDef(SalesforceRuntimeException, 'Salesforce report execution failed (report_index={report_index})'),
    SALESFORCE_17 = ErrorDef(SalesforceValidateException, 'SalesforceReportSrc: last_modified_column requires initial_last_modified (and vice versa)'),
    SALESFORCE_18 = ErrorDef(SalesforceValidateException, 'Cannot create SalesforceReportingEntity'),
    SALESFORCE_19 = ErrorDef(SalesforceRuntimeException, 'Salesforce report {report_id!r} has no column {column!r} (column_name_strategy={strategy!r})'),
    SALESFORCE_20 = ErrorDef(SalesforceRuntimeException, 'Salesforce report {report_id!r} did not finish within {seconds}s'),
    SALESFORCE_21 = ErrorDef(SalesforceRuntimeException, 'Salesforce report {report_id!r} returned only part of its rows: the Reports API caps a run at 2,000 detail rows. Narrow it with filter (or last_modified_column), or read the object with SalesforceSrc'),
)
```

Bases: [ErrorCode](https://docs.tabsdata.com/api/category/errors/error/errorcode)

**Categories:** error

Error codes for the Salesforce connector.

One variant per validation / runtime site. Raise via `SalesforceErrorCode.SALESFORCE_N.exception`.

## Parameters

parameter

`SALESFORCE_1`

parameter

`SALESFORCE_2`

parameter

`SALESFORCE_3`

parameter

`SALESFORCE_4`

parameter

`SALESFORCE_5`

parameter

`SALESFORCE_6`

parameter

`SALESFORCE_7`

parameter

`SALESFORCE_8`

parameter

`SALESFORCE_9`

parameter

`SALESFORCE_10`

parameter

`SALESFORCE_11`

parameter

`SALESFORCE_12`

parameter

`SALESFORCE_13`

parameter

`SALESFORCE_14`

parameter

`SALESFORCE_15`

parameter

`SALESFORCE_16`

parameter

`SALESFORCE_17`

parameter

`SALESFORCE_18`

parameter

`SALESFORCE_19`

parameter

`SALESFORCE_20`

parameter

`SALESFORCE_21`
