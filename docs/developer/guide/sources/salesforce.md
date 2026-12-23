# Salesforce Source

> Reference for the Tabsdata Salesforce connectors: SOQL queries, reports, and the connection.

Source: https://docs.tabsdata.com/developer/guide/sources/salesforce

The `SalesforceSrc` and `SalesforceReportSrc` connectors can be used by a publisher function to read SOQL query results and reports from Salesforce into Tabsdata tables.

publish\_accounts.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.salesforce import SalesforceSrc


@publisher(
    source=SalesforceSrc(
        queries=["SELECT Id, Name FROM Account"],
    ),
    output_tables=["accounts"],
)
def publish_accounts(accounts: TableFrameSpec) -> TableFrameSpec:
    return accounts
```

## Prerequisites

-   A Salesforce user with the **API Enabled** permission.
-   The user's username, password and security token.
-   For `SalesforceSrc`, the user can read every object and field the SOQL query references.
-   For `SalesforceReportSrc`, the user can run every report in `reports`. Every report is in Tabular format.

## Step 1: Salesforce Connection Setup

In order for a publisher to read from Salesforce, Tabsdata needs to know what credentials to log in with. This data is provided through a connection.

A **connection** is a `.yaml` document that is bound to your function's collection and contains the credentials for your Salesforce org. Tabsdata functions within that collection use the connection to access Salesforce at runtime.

`SalesforceSrc` and `SalesforceReportSrc` both use a `SalesforceSrcConn` connection. One collection can hold publishers of both kinds.

conn-salesforce.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.salesforce:SalesforceSrcConn
spec:
  credentials:
    kind: salesforceTokenCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.salesforce:SalesforceTokenCredentials
    spec:
      username: 'secret:integration@acme.com'
      password: 'secret:example-password'
      security_token: 'secret:exampleSecurityToken00'
```

-   required
    
-   optional
    
-   optional
    
-   optional
    

### Connection Setup Instructions

1.  Generate a blank connection template:
    
    ```bash
    tdk connection template --type salesforce-sosql-in --file conn-salesforce.yaml
    ```
    
2.  Edit the file with your Salesforce credentials. Fill in the following fields:
    
    -   `username`: login username of the Salesforce user
    -   `password`: password of the Salesforce user
    -   `security_token`: security token of the Salesforce user
3.  Validate the connection details:
    
    ```bash
    tdk connection validate --file conn-salesforce.yaml
    ```
    
4.  Create a new collection or update an existing collection to use the connection document:
    
    ```bash
    # create a new collection
    tdk collection create --name salesforce_in --conn-file conn-salesforce.yaml
    
    # update an existing collection
    tdk collection update --name salesforce_in --conn-file conn-salesforce.yaml
    ```
    

More on connections and collections

-   Collections that host publishers must belong to the `sources` group. If you provide a connection document when creating a collection, Tabsdata automatically infers the correct group. Otherwise, a `--group` flag needs to be passed in the command.
-   When you register a connection, Tabsdata extracts its secrets and saves them in a secret store. In the YAML file, use `secret:<value>` to provide a secret directly or `$secret:<ENV_VAR>` to reference an environment variable.
-   To update a connection, for example when rotating a password or a security token, run `tdk collection update --name salesforce_in --conn-file conn-salesforce.yaml`. You can change values in the connection document. The collection's connection type is fixed at creation.
-   Collections and connections have a two-way 1:1 relationship. A collection can only have one connection. A connection can only belong to a single collection. Any functions inside a collection only have access to the connection currently attached to that collection.
-   Functions in the collection must use `SalesforceSrc` or `SalesforceReportSrc`, the connectors of its `SalesforceSrcConn` connection. Transformers go in a collection of their own.
-   The template types `salesforce-sosql-in` and `salesforce-report-in` generate the same `SalesforceSrcConn` document.
-   Tabsdata checks the connection document when the collection is created. It does not connect to Salesforce then. A bad credential, query, report, or permission fails when the function runs.
-   Creating a source or destination collection requires permission to manage the project.

## Step 2: Salesforce Publisher Setup

Once your connection is registered in Tabsdata, the next step is to make a Tabsdata publisher function. The publisher is where you specify the SOQL query or the reports you want to read from Salesforce and which Tabsdata tables you want to write them into.

A publisher that runs a SOQL query uses `SalesforceSrc`:

publish\_accounts.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.salesforce import SalesforceSrc

@publisher(
    source=SalesforceSrc(
        queries=["SELECT Id, Name FROM Account"],
    ),
    output_tables=["accounts"],
)
def publish_accounts(accounts: TableFrameSpec) -> TableFrameSpec:
    return accounts
```

-   required
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    

`publish_accounts` runs `SELECT Id, Name FROM Account` against Salesforce and writes the result into the `accounts` Tabsdata table.

A publisher that reads reports uses `SalesforceReportSrc`:

publish\_customers.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.salesforce import SalesforceReportSrc

@publisher(
    source=SalesforceReportSrc(
        reports=[
            "00O5g000004XyZ1EAC",
        ],
    ),
    output_tables=["customers"],
)
def publish_customers(customers: TableFrameSpec) -> TableFrameSpec:
    return customers
```

-   required
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    
-   optional
    

`publish_customers` reads the report with id `00O5g000004XyZ1EAC` and writes its rows into the `customers` Tabsdata table.

### Publisher Setup Instructions

1.  Create a new Python file and write your publisher function code.
    
2.  Register the publisher in the collection that contains your Salesforce connection:
    
    ```bash
    tdk fn register --coll salesforce_in --path publish_accounts.py::publish_accounts
    ```
    

## Reference

Refresher on Connector Usage

A Tabsdata connector is used in tandem with several other Tabsdata objects to work properly. It helps to view building a working integration with Salesforce as three distinct layers.

**Layer 1: Connector Layer**

A connector is a Python object that is passed into a Tabsdata function. The connector defines the logic for converting external system data into Tabsdata tables or Tabsdata tables into external system data formats, whether they be files, tables, etc. You can view connectors as one layer of a data flow, defining the logic for transporting data between Tabsdata and other systems.

**Layer 2: Function Layer**

Functions define what data should be transported by the connector and where. Functions define Tabsdata tables to use as input or output. During a function's execution, the table data is briefly converted into a `TableFrame`, which can be transformed with expression-based Python like a Polars or pandas DataFrame/LazyFrame before being passed as the function output. This is what enables complex data transformation in Tabsdata.

**Layer 3: Connection Layer**

Connections handle security and credentials for functions so that functions can securely access and connect to external systems without having to hardcode secrets directly into functions.

In order to use a connector, the following steps must be completed:

1.  Create a Tabsdata connection to your Salesforce org in Tabsdata.
2.  Build a Tabsdata publisher that uses a Salesforce connector and the connection created in the previous step to read from your Salesforce org.

Tables vs Tableframes

Tabsdata functions often read from or write to tables in external systems. In this documentation, **Tabsdata table** refers to a table managed by Tabsdata, while **external table** refers to a table in the source or destination system.

A Tabsdata table may also be referred to as a `TableFrame`, an object similar to a Polars `LazyFrame`. Tabsdata stores table data in Parquet files and converts the Parquet into `TableFrame` objects during function execution. Like a `LazyFrame`, a `TableFrame` has a schema and supports expressions for transforming data.

### Salesforce Connection

conn-salesforce.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.salesforce:SalesforceSrcConn
spec:
  credentials:
    kind: salesforceTokenCredentials
    apiVersion: '1.0'
    type: tabsdatak.conn.salesforce:SalesforceTokenCredentials
    spec:
      username: 'secret:integration@acme.com'
      password: 'secret:example-password'
      security_token: 'secret:exampleSecurityToken00'
  instance_url: 'https://acme.my.salesforce.com'
  objects:
    - Account
    - Opportunity
  entity_whitelist:
    - '^Account$'
```

### Connection parameters

parameter

SalesforceTokenCredentialsrequired

The username, password and security token of the Salesforce user. Tabsdata logs in with them at `login.salesforce.com`.

parameter

`credentials.spec.username`strrequired

The Salesforce login username, such as `integration@acme.com`.

parameter

`credentials.spec.password`strrequired

The password of the Salesforce user.

parameter

`credentials.spec.security_token`strrequired

The security token of the Salesforce user. Salesforce sends a new one when it is reset under **Reset My Security Token** in the user's personal settings. Update the connection after a reset.

parameter

`instance_url`stroptional

The `https://` URL of the org's instance, on a `salesforce.com`, `force.com`, `cloudforce.com` or `salesforce-setup.com` domain. Another URL is refused with `SALESFORCE_6`. Accepts a plain string or a `secret:` value.

`instance_url` adds the instance to the [endpoints](https://docs.tabsdata.com/developer/guide/network-endpoints) of the connection. It does not change where the queries and reports run. The login decides that.

parameter

`category`stroptional

A category hint for discovery. It has no effect in this release.

parameter

`objects`list\[str\]optional

API names of the Salesforce objects the connection contributes to discovery. It does not limit what a query can read. Each name is 1 to 80 characters. It starts with a letter and holds letters, digits and single underscores. It may end in `__c` or `__r`. A name of another length is refused with `SALESFORCE_5`. A name of another shape is refused with `SALESFORCE_8`.

parameter

`entity_whitelist`list\[str\]optional

A YAML list of regular expressions that narrows which objects the connection contributes to discovery. An entry that is not a valid regular expression is refused with `CONN-28`.

parameter

`conn_cfg`dictoptional

Connector configuration. The Salesforce connectors read no keys from it.

### SOQL publisher function

publish\_accounts.py

```python
import logging

from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.salesforce import SalesforceSrc


@publisher(
    source=SalesforceSrc(
        queries=["SELECT Id, Name, SystemModstamp FROM Account WHERE SystemModstamp > $lastModified"],
        include_deleted=True,
        initial_last_modified="2026-01-01T00:00:00Z",
        api_version="60.0",
        src_cfg={
            "salesforce.logging_level": logging.INFO,
            "tabsdata.src_metadata.drop": True,
        },
    ),
    output_tables=["accounts"],
)
def publish_accounts(accounts: TableFrameSpec) -> TableFrameSpec:
    return accounts
```

### SOQL publisher parameters

parameter

`queries`list\[str\]required

A list holding one SOQL query. The query's result is the publisher's one source slot. It maps to the one argument of the publisher function and to the one entry in `output_tables`. A list with more or fewer than one query is refused with `SALESFORCE_3`.

parameter

`include_deleted`booloptionaldefault: False

When `True`, the query runs through `queryAll`. It then also returns deleted and archived records.

parameter

`initial_last_modified`datetimeoptional

The cutoff substituted for every `$lastModified` token in the query. A timezone-aware `datetime` or an ISO 8601 string with an offset, such as `"2026-01-01T00:00:00Z"`. A value without a timezone is refused with `SALESFORCE_3`. A query that contains `$lastModified` without `initial_last_modified` fails with `SALESFORCE_11` when the function runs. See [Incremental reads](#incremental-reads).

parameter

`api_version`stroptional

The Salesforce API version the query runs with, written `<major>.<minor>`, such as `"60.0"`. Another form is refused with `SALESFORCE_7`. Unset, version `59.0` is used.

parameter

dictoptional

Additional source configuration. Only the keys below are accepted. Another key is refused with `SALESFORCE_3`.

parameter

`salesforce.logging_level`intoptionaldefault: logging.ERROR

Logging verbosity of the connector, as a Python logging level: `logging.DEBUG`, `logging.INFO`, `logging.WARNING` or `logging.ERROR`.

parameter

`tabsdata.src_metadata.drop`booloptionaldefault: False

`True` leaves the `@td.salesforce.soql` and `@td.salesforce.last_modified` columns off. See [Metadata columns](#metadata-columns).

### Report publisher function

publish\_opportunities.py

```python
import logging

from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.salesforce import SalesforceReportSrc


@publisher(
    source=SalesforceReportSrc(
        reports=[
            "Open_Opportunities",
            "Closed_Opportunities",
        ],
        column_name_strategy="columnName",
        find_report_by="name",
        filter=[
            ("STAGE_NAME", "notEqual", "Prospecting"),
            ("AMOUNT", "greaterThan", "10000"),
        ],
        filter_logic="1 AND 2",
        last_modified_column="LAST_UPDATE",
        initial_last_modified="2026-01-01T00:00:00Z",
        src_cfg={
            "salesforce.logging_level": logging.INFO,
            "tabsdata.src_metadata.drop": True,
        },
    ),
    output_tables=["open_opportunities", "closed_opportunities"],
)
def publish_opportunities(
    open_opportunities: TableFrameSpec,
    closed_opportunities: TableFrameSpec,
) -> tuple[TableFrameSpec, TableFrameSpec]:
    return open_opportunities, closed_opportunities
```

### Report publisher parameters

parameter

`reports`list\[str\]required

The reports to read, as report ids or unique names. Each element represents one source slot and maps by position to an argument of the publisher function and to an entry in `output_tables`. An empty list is refused with `SALESFORCE_4`. See [Report lookup](#report-lookup).

parameter

`column_name_strategy`"columnName" | "label"optionaldefault: columnName

What the columns are named after: the report's API column names or its display labels. See [Column names](#column-names).

parameter

`find_report_by`"id" | "name"optional

Whether each entry of `reports` is looked up as an id or as a unique name. Unset, the form of the entry decides. See [Report lookup](#report-lookup).

parameter

`filter`list\[tuple\[str, str, str\]\]optional

`(column, operator, value)` conditions that Salesforce applies before the rows are downloaded. See [Report filters](#report-filters).

parameter

`filter_logic`stroptional

A boolean expression over the `filter` entries, numbered from 1, such as `"(1 AND 2) OR 3"`. See [Report filters](#report-filters).

parameter

`last_modified_column`stroptional

The column an incremental read filters on, named as `column_name_strategy` names it. Requires `initial_last_modified`. See [Incremental reads](#incremental-reads).

parameter

`initial_last_modified`datetimeoptional

The cutoff of an incremental read. Only rows whose `last_modified_column` is after it are read. A timezone-aware `datetime` or an ISO 8601 string with an offset. A value without a timezone is refused with `SALESFORCE_4`. Requires `last_modified_column`. Either one without the other is refused with `SALESFORCE_17`.

parameter

dictoptional

Additional source configuration. Only the keys below are accepted. Another key is refused with `SALESFORCE_4`.

parameter

`salesforce.logging_level`intoptionaldefault: logging.ERROR

Logging verbosity of the connector, as a Python logging level: `logging.DEBUG`, `logging.INFO`, `logging.WARNING` or `logging.ERROR`.

parameter

`tabsdata.src_metadata.drop`booloptionaldefault: False

`True` leaves the `@td.salesforce.report_id` and `@td.salesforce.last_modified` columns off. See [Metadata columns](#metadata-columns).

#### Report lookup

An entry of `reports` is a report id or a report's unique name. The unique name is the report's API name (`DeveloperName`), not the name shown in the report list. Deleted reports are not found.

With `find_report_by` unset, an entry of 15 or 18 letters and digits is looked up both as an id and as a unique name. Any other entry is looked up as a unique name. When the two lookups find different reports, the run fails with `SALESFORCE_14`.

`find_report_by="id"` looks every entry up as an id only.

`find_report_by="name"` looks every entry up as a unique name only.

A report that is not found fails the run with `SALESFORCE_13`. A report that is not in Tabular format fails it with `SALESFORCE_15`.

#### Column names

`column_name_strategy` decides what the columns of the Tabsdata table are named after. It also decides how `filter` and `last_modified_column` name a column.

`"columnName"` uses the report's API column names, such as `STAGE_NAME` or `LAST_UPDATE`.

`"label"` uses the column labels shown in the report, such as `Stage` or `Last Modified Date`.

A `filter` or `last_modified_column` column that the report does not have under that naming fails the run with `SALESFORCE_19`.

#### Report filters

Each `filter` entry is a `(column, operator, value)` tuple of strings. Salesforce applies the filters when it runs the report, before any row is downloaded. `operator` is one of `equals`, `notEqual`, `lessThan`, `greaterThan`, `lessOrEqual`, `greaterOrEqual`, `contains`, `notContain`, `startsWith`, `includes`, `excludes`, `within` or `between`. Another operator is refused with `SALESFORCE_4`. Salesforce documents what each operator matches in [Filter Operators](https://developer.salesforce.com/docs/atlas.en-us.api_analytics.meta/api_analytics/sforce_analytics_rest_api_concepts_filter_operators.htm).

`filter_logic` combines the entries by their position in `filter`, numbered from 1. Without `filter_logic`, Salesforce requires every filter to match.

Filter logic example

publish\_customers.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.salesforce import SalesforceReportSrc


@publisher(
    source=SalesforceReportSrc(
        reports=["00O5g000004XyZ1EAC"],
        filter=[
            ("TYPE", "equals", "Customer"),
            ("TYPE", "equals", "Partner"),
            ("BILLING_COUNTRY", "equals", "Spain"),
        ],
        filter_logic="(1 OR 2) AND 3",
    ),
    output_tables=["customers"],
)
def publish_customers(customers: TableFrameSpec) -> TableFrameSpec:
    return customers
```

### Publisher Read Behavior

Both connectors read when the publisher is triggered. They are not a continuous change feed.

#### SOQL queries

The query runs through the Salesforce REST API. Each selected field becomes a column. A parent field selected through a relationship, such as `Account.Name` in a query on `Contact`, becomes a struct column named after the relationship.

Column types come from the Salesforce description of the queried object:

| Salesforce field type | Column type |
| --- | --- |
| `boolean` | `Boolean` |
| `int`, `long` | `Int64` |
| `double` | `Float64` |
| `currency`, `percent` | `Decimal`, with the field's precision and scale |
| `date` | `Date` |
| `datetime` | `Datetime`, in UTC |
| `time` and text types, such as `string`, `id`, `reference`, `picklist` and `email` | `String` |

A field the description does not type, such as an aggregate in a `GROUP BY` query, is typed from its values. An object that cannot be described has all its fields typed from their values, with a warning logged.

A query that returns no records still gives a table, an empty one. When the query selects plain fields of one object, the table has those fields as columns. Otherwise, it has the columns of the last run that returned records. When no run did, the function gets `None` for the query.

#### Reports

Each entry of `reports` produces one source slot. The report ids or names, the publisher function arguments and `output_tables` map by position. Keep those three lists in the same order.

Multiple reports example

publish\_opportunities.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.salesforce import SalesforceReportSrc


@publisher(
    source=SalesforceReportSrc(
        reports=[
            "Open_Opportunities",
            "Closed_Opportunities",
        ],
    ),
    output_tables=["open_opportunities", "closed_opportunities"],
)
def publish_opportunities(
    open_opportunities: TableFrameSpec,
    closed_opportunities: TableFrameSpec,
) -> tuple[TableFrameSpec, TableFrameSpec]:
    return open_opportunities, closed_opportunities
```

Each publisher run starts an asynchronous run of the report in Salesforce, with the `filter` conditions. Tabsdata checks every 5 seconds whether the run has finished. A report that has not finished after 600 seconds fails with `SALESFORCE_20`. The rows are then downloaded. A connection attempt times out after 30 seconds. A read times out after 300 seconds.

The Salesforce Reports API returns at most 2,000 detail rows per run. A report with more rows fails with `SALESFORCE_21`. It is not truncated. Narrow the report with `filter` or `last_modified_column`. To read all the rows, query the object through `SalesforceSrc` instead.

Column types come from the report's column data types:

| Report data type | Column type |
| --- | --- |
| `boolean` | `Boolean` |
| `int`, `long` | `Int64` |
| `double` | `Float64` |
| `date`, `datetime` | `Datetime`, in UTC |
| `time` | `Datetime` on 1970-01-01, in UTC |
| `currency`, `percent`, `string` and every other type | `String`, as the value is displayed in the report |

A cell the report shows as `-` becomes null. A report that returns no rows still gives a table, an empty one with the report's columns.

#### Incremental reads

Both connectors read every matching record on each run. `initial_last_modified` narrows the read to records changed after a cutoff.

In a SOQL query, put the `$lastModified` token where the cutoff goes, such as `WHERE SystemModstamp > $lastModified`. Each run replaces the token with `initial_last_modified`.

SOQL incremental read example

publish\_accounts.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.salesforce import SalesforceSrc


@publisher(
    source=SalesforceSrc(
        queries=["SELECT Id, Name, SystemModstamp FROM Account WHERE SystemModstamp > $lastModified"],
        initial_last_modified="2026-01-01T00:00:00Z",
    ),
    output_tables=["accounts"],
)
def publish_accounts(accounts: TableFrameSpec) -> TableFrameSpec:
    return accounts
```

For a report, `last_modified_column` names the column the cutoff applies to. The run adds the condition "`last_modified_column` is greater than `initial_last_modified`" as one more filter. When `filter_logic` is set, the condition is joined to it with `AND`.

Report incremental read example

publish\_customers.py

```python
from tabsdatak.api import TableFrameSpec, publisher
from tabsdatak.conn.salesforce import SalesforceReportSrc


@publisher(
    source=SalesforceReportSrc(
        reports=["00O5g000004XyZ1EAC"],
        last_modified_column="LAST_UPDATE",
        initial_last_modified="2026-01-01T00:00:00Z",
    ),
    output_tables=["customers"],
)
def publish_customers(customers: TableFrameSpec) -> TableFrameSpec:
    return customers
```

The cutoff does not move between runs. Every run reads the records changed after the same `initial_last_modified`. To read from a later point, change `initial_last_modified` and update the function.

#### Metadata columns

Every table `SalesforceSrc` publishes carries two metadata columns. `@td.salesforce.soql` holds the query as it was sent to Salesforce, with `$lastModified` already replaced. `@td.salesforce.last_modified` holds the `initial_last_modified` cutoff, or an empty string when it is not set.

Every table `SalesforceReportSrc` publishes carries `@td.salesforce.report_id` and `@td.salesforce.last_modified`. `@td.salesforce.report_id` holds the id of the report, even when `reports` names it by its unique name.

Setting `tabsdata.src_metadata.drop` to `True` in `src_cfg` leaves both columns off.

### Operational notes

-   Without `trigger_by`, a publisher runs only when triggered manually. Set `trigger_by` to change when the function runs.
-   Every function in the collection uses the same connection. Use another collection when functions need another org or another Salesforce user.
-   A login that fails, for example after a password or security token change, fails the run with `SALESFORCE_9`. A query that Salesforce rejects fails with `SALESFORCE_10`. A report run that fails for another reason fails with `SALESFORCE_16`.
