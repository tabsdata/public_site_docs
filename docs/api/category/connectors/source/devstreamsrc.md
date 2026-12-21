# DevStreamSrc

> Stream source for `@stream_publisher` that emulates a stream -- one output slot.

Source: https://docs.tabsdata.com/api/category/connectors/source/devstreamsrc

class

```python
class DevStreamSrc(rows: int = 10, interval_secs: float = 10.0)
```

Bases: [StreamSrc](https://docs.tabsdata.com/api/category/connectors/source/streamsrc)

**Categories:** source

Stream source for `@stream_publisher` that emulates a stream -- one output slot.

Every `interval_secs` it ingests `rows` new rows, and it stages them in batches as the function's batch thresholds allow. Each row has a `sequence` (an [`Int64`](https://docs.tabsdata.com/api/module/tabsdatak-tableframe-datatypes#tabsdatak.tableframe.datatypes.Int64) that goes on from where the stream left off, across restarts), the moment it was ingested (`ingested_at`, UTC) and a random `value` (a [`Float64`](https://docs.tabsdata.com/api/module/tabsdatak-tableframe-datatypes#tabsdatak.tableframe.datatypes.Float64) from 0 to 1).

## Examples

```python
@stream_publisher(
    source=DevStreamSrc(rows=5, interval_secs=2),
    output_tables=["ticks"],
    batch_max_secs=60,
)
def ticks(ticks: TableFramesSpec) -> TableFrameSpec:
    return concat(ticks)
```

## Parameters

parameter

`rows`[int](https://docs.python.org/3/builtins/functions.html#int)

Rows each ingestion adds, 10 by default.

parameter

`interval_secs`[float](https://docs.python.org/3/builtins/functions.html#float)

Seconds between two ingestions, 10 by default.

## Methods

method

`validate`

```python
def validate()
```

Validate that each ingestion adds rows, at a positive interval.

Called by the framework; raises [`DevValidateException`](https://docs.tabsdata.com/api/category/errors/error/devvalidateexception).
