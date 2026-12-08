# TableFrameContext

> The table version a `TableFrame` was read from.

Source: https://docs.tabsdata.com/api/category/tableframe/attributes/tableframecontext

class

```python
class TableFrameContext(
    version_execution: str | None = None,
    version_transaction: str | None = None,
    version_physical: str | None = None,
    version_logical: str | None = None,
    version_created: str | None = None,
    version_timestamp: datetime | None = None,
)
```

**Categories:** attributes

The table version a [`TableFrame`](https://docs.tabsdata.com/api/category/tableframe/tableframe/tableframe) was read from.

Every value is `None` for a frame not read from a table, such as one built with `TableFrame.from_dict`. After an operation on several frames, such as a `join` or a [`concat`](https://docs.tabsdata.com/api/category/tableframe/concat), it describes the first one; read the `$td.ver.*` columns for the version of each row.

Each run writes a new version of every table it produces, even when the function returns `None` for one. Such a version holds the data of the version before it: its `version_created` is that earlier version's `version_logical`. A function that reads every new version (`@NEW`) has already received that data when `version_created` differs from `version_logical`, and may skip it.

## Examples

```python
new = [
    tf
    for tf in versions
    if tf.context.version_created == tf.context.version_logical
]
```

## Parameters

parameter

`version_execution`[str](https://docs.python.org/3/builtins/stdtypes.html#str) | None

The execution that wrote the version.

parameter

`version_transaction`[str](https://docs.python.org/3/builtins/stdtypes.html#str) | None

The transaction that wrote the version.

parameter

`version_physical`[str](https://docs.python.org/3/builtins/stdtypes.html#str) | None

The stored copy of the version that was read.

parameter

`version_logical`[str](https://docs.python.org/3/builtins/stdtypes.html#str) | None

The version read.

parameter

`version_created`[str](https://docs.python.org/3/builtins/stdtypes.html#str) | None

The version whose data it holds: `version_logical` itself, or an earlier version when the run that made this one wrote no data for the table.

parameter

`version_timestamp`[datetime](https://docs.python.org/3/library/datetime.html#datetime.datetime) | None

When the run that wrote the version was triggered.
