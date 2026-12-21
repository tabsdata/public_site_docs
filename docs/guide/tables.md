# Tables

> Covers Tabsdata Tables as persistent, versioned stores of function output: version history, the table reference format (`collection/table@version` with HEAD, INITIAL, and ranges), private `_` tables, and commit-based triggers.

Source: https://docs.tabsdata.com/guide/tables

Tables are a unique feature of Tabsdata. Unlike other data flow tools that discard intermediate data after execution, Tabsdata stores the data produced by functions in persistent, versioned Tables.

Tables make it easier to monitor and debug workflows, inspect data from previous executions, track schema changes over time, and understand how data moves through a Project.

Because Tables persist between executions, they can also be used as inputs by other functions and allow Tabsdata to automatically orchestrate workflows based on new data being committed.

## Table Versions

Every Table maintains a complete version history. Each successful function execution that writes data to a Table creates a new **version** containing its own data and schema.

Previous versions remain available, allowing users and functions to access the state of a Table from a specific execution. Each version also includes metadata about the execution that produced it and the function code used during that execution.

persons

Tabsdata›Collections›input›persons

### Schema

Table schema defines the structure of a table by listing its columns and their data types.

| Object | Type |
| --- | --- |
| first\_name | str |
| last\_name | str |
| age | i64 |
| nationality | str |
| city | str |

version

Because each Table version maintains its own schema, schema changes between executions do not cause previous versions of the Table to become invalid.

## Tables in Action

Tables store the data that moves through a Tabsdata workflow. Functions read from and write to Tables depending on their role in the workflow.

Publisher functions ingest data from external systems and write it to Tabsdata Tables.

Tabsdata server

collection · world

Database

PostgreSQL

PostgreSQL · external

Reachable

Connection

conn-postgres.yaml

Publisher

read\_world

Table

country

//world

No versions yet

Table

city

//world

No versions yet

Transformer functions read from Tabsdata Tables, transform the data, and write the results to new Tables.

collection · world

collection · insights · data product

Table

country

//world

Committed

Table

city

//world

Committed

Transformer

find\_big\_cities

Table

big\_cities

//insights

No versions yet

Subscriber functions read from Tabsdata Tables and write the data to external systems.

Tabsdata server

collection · warehouse

Table

vendors

//sales

Committed

Table

items

//sales

Committed

Connection

conn-mysql-dest.yaml

Subscriber

write\_sales

Database

MySQL

MySQL · external

Not yet synced

## Referring to a Table

Functions refer to their input Tables using the following format:

`[collection/]table[@version]`

If the Collection is omitted, Tabsdata looks for the Table within the Function's own Collection.

For example:

```text
persons
input/persons
input/persons@HEAD
```

The version can be used to select a specific version or set of versions of the Table:

-   `HEAD` selects the latest version. A version committed with `None` reads as the last version that had data.
-   `HEAD^` selects the version immediately before `HEAD`.
-   `HEAD~N` selects a version relative to `HEAD`.
-   `INITIAL` selects the first version, `INITIAL^` the second and `INITIAL~N` the version N after the first.
-   A specific version ID selects that version.
-   Comma-separated version IDs select multiple versions.
-   `a..b` selects a range of versions.
-   `NEW` selects every version after the newest one the Function's previous run received, oldest first, as a list. On the Function's first run, it selects every version the Table has. It includes versions committed with `None`, which read as the previous data. It is an empty list when no version was committed. See [Registering Functions in a pipeline](https://docs.tabsdata.com/guide/functions/#registering-functions-in-a-pipeline).
-   `NEW:M` selects the oldest `M` of those versions. The rest wait, in order, for the Function's next run.
-   `<id>..NEW` and `INITIAL~N..NEW` leave out the versions older than the version `<id>`, or the Table's first `N` versions. Either takes `:M` too. The start is a version ID or `INITIAL`, never `HEAD`, so it does not move as new versions are committed.

| Table reference | Table state | Function input |
| --- | --- | --- |
| `persons` | `[v1, v2, v3, v4]` | `v4` |
| `persons@HEAD` | `[v1, v2, v3, None]` | `v3` |
| `persons@HEAD^` | `[v1, v2, v3, v4]` | `v3` |
| `persons@HEAD~2` | `[v1, v2, v3, v4]` | `v2` |
| `persons@INITIAL` | `[v1, v2, v3, v4]` | `v1` |
| `persons@HEAD~3,HEAD~1` | `[v1, v2, v3, v4]` | `[v1, v3]` |
| `persons@HEAD~2..HEAD` | `[v1, v2, v3, v4]` | `[v2, v3, v4]` |
| `persons@NEW` | `[v1, v2 ǀ v3, v4]` | `[v3, v4]` |
| `persons@NEW` | `[v1, v2 ǀ None, v4]` | `[v2, v4]` |
| `persons@NEW` | `[ǀ v1, v2]` | `[v1, v2]` |
| `persons@NEW` | `[v1, v2 ǀ]` | `[]` |
| `persons@NEW:2` | `[v1 ǀ v2, v3, v4]` | `[v2, v3]` |
| `persons@INITIAL~1..NEW` | `[ǀ v1, v2, v3]` | `[v2, v3]` |
| `persons@<id of v3>..NEW:1` | `[v1 ǀ v2, v3, v4]` | `[v3]` |

If no version is specified, the Function reads from `HEAD`.

Versions are resolved when the execution plan is created. When the same plan writes a Table, a Function reads the plan's version only if the Function that writes the Table runs before it through triggers. Otherwise the Function reads the Table as it was before the plan. A Function always reads its own output Tables this way. The rule holds for every reference: `HEAD`, `HEAD~N`, `INITIAL`, lists, ranges and `NEW`. A version passed over this way reaches the Function's next run through `NEW`. See [Version Resolution](https://docs.tabsdata.com/guide/execution/version-resolution).

Each version is delivered once to each Function reading the Table at `NEW`: a recovered run keeps the versions it read, and the versions of a cancelled run go to the Function's next run.

### Cancelled versions

A version whose run is cancelled counts for no reference. `HEAD` falls back to the version before it, `HEAD~N` and `INITIAL~N` count only the versions left, ranges and `NEW` skip it, and a reference naming it by ID fails because the version is not found.

Cancelling a run also cancels every unfinished run that read its versions, and every later run of the same Function, including the runs writing the Table's later versions. A version is therefore always the Table's newest when it is cancelled, and the versions before it keep their positions.

Try the references on an example Table. Run a reference to see what it reads, add versions, and click a version to cancel it:

persons@NEW:2

`[dv-3, dv-4]`The oldest two versions the function has not read yet. The rest wait for the next run.Consumes up to dv-4.

-   run 1: NEW -> \[dv-1, dv-2\]

read by the next runconsumedbefore the startcancelled (click a version)

Tables can also be referenced across Collections within the same Project. Tables in another Project cannot be referenced.

## Private Tables

Tables whose names begin with `_` are **private Tables**.

Private Tables can only be read by Functions within their own Collection. This makes them useful for intermediate data that needs to move between Functions in a Collection without being accessible to the rest of the Project.

For example:

```text
_cleaned_customers
```

A Function in the same Collection can use `_cleaned_customers` as an input, while Functions in other Collections cannot access it.

## Tables and Triggers

A new Table commit can also trigger downstream Functions.

Transformers and Subscribers are automatically triggered when a new commit is made to one of their input Tables. This allows data to continue moving through a workflow as upstream Functions complete.

A commit does not necessarily mean that the data itself changed. When a Publisher writes multiple Tables, it creates a new commit for each Table on every successful execution, even if the rows in a Table are identical to its previous version.

Such a commit still triggers the Functions that read the Table, and a Function reading it at `@NEW` receives it. A commit from returning `None` holds the previous data. A commit from an empty frame has no rows. See [`None` as output](https://docs.tabsdata.com/guide/functions/#none-as-output).

Each commit can trigger Functions that use that Table as an input.

See [Trigger Overview](https://docs.tabsdata.com/guide/execution-and-triggers#trigger_by) to control which input Tables trigger a Function.
