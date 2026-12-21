# Local File System Destination

> Reference for the Tabsdata Local File System connector.

Source: https://docs.tabsdata.com/developer/guide/destinations/local-file-system

The `LocalFileDest` connector can be used by a subscriber function to write data from a Tabsdata table into local files.

The subscriber is registered in a collection created with a `LocalFileDestConn` connection. The connection, and how to create the collection, are described in [Subscriber connection](#subscriber-connection), at the end of this page.

## Prerequisites

-   The function worker can write to the configured `base_path` on the Tabsdata server. The connector creates `base_path` and any folders in a destination path when they are missing.
-   Every destination path stays under `base_path`; parent-directory segments and globs are refused.
-   Enough disk space is available for the files written by the run.

## Subscriber

Configure `LocalFileDest` as the `destination` of a subscriber function to define where Tabsdata writes files on disk.

write\_orders.py

```python
from tabsdatak.api import subscriber
from tabsdatak.conn.localfile import LocalFileDest, DestFileFormat

@subscriber(
    destination=LocalFileDest(
        paths=[
            "exports/orders.parquet",
        ],
    ),
    input_tables=["orders"],
)
def write_orders(orders):
    return orders
```

-   required
    
-   optional
    
-   optional
    
-   optional
    

## Function Config Parameters

### `paths`

Defines where the subscriber writes files on disk.

Each path is relative to the `base_path` configured in `LocalFileDestConn`. Destination paths:

-   cannot begin or end with `/`
-   cannot contain empty path segments
-   cannot contain globs

Each element in `paths` represents one destination slot and maps positionally to a value returned by the subscriber function.

Destination paths can contain variables that Tabsdata substitutes when the subscriber runs:

| Variable | Value |
| --- | --- |
| `${EXEC_PLAN_ID}` | Current execution plan ID. |
| `${TRX_ID}` | Current transaction ID. |
| `${TRIGGERED_ON}` | Timestamp in file-safe form, such as `20260604T083428.376Z`. Replaces `${EXEC_PLAN_TS}`. |
| `${EXEC_PLAN_TS}` | Timestamp when the execution plan started. Deprecated since 2.3.0; use `${TRIGGERED_ON}`. |

For example:

```python
LocalFileDest(
    paths=[
        "exports/${EXEC_PLAN_ID}/orders.parquet",
    ]
)
```

Dynamic paths can be used to create a new file for each execution instead of overwriting an existing one.

### `format`

Sets the format used to write the destination file.

Supported formats are `AUTO`, `CSV`, `JSON`, `AVRO`, and `PARQUET`. The default is `AUTO`, which determines the format from the destination file extension.

### `format_cfg`

Sets format-specific writer options. Configuration is keyed by `DestFileFormat`.

### `dest_cfg`

Sets additional destination configuration.

## Supported formats

| Format | Publish | Subscribe |
| --- | --- | --- |
| `AUTO` | Yes | Yes |
| `CSV` | Yes | Yes |
| `JSON` | Yes | Yes |
| `AVRO` | Yes | Yes |
| `PARQUET` | Yes | Yes |
| `LOG` | Yes | No |
| `EXCEL` | Yes | No |

## File behavior

Each entry in a publisher's `paths` is one source slot. A literal path reads one file; a final-segment `*` glob can read several. The slots map by position to the publisher function arguments and then to `output_tables`. Each slot receives one frame per matched file, oldest file first by modification time and then by name. A slot with no matches receives an empty list. Subdirectories are not searched.

`initial_last_modified` sets the cutoff for the first run. After a successful run, Tabsdata advances the cutoff so the same unchanged files are not published again. Without `initial_last_modified`, every run reads every matched file. The cutoff is kept for each slot position and pattern, so reordering `paths` resets it. A late file whose modification time is older than the newest file already taken is skipped. An file that shares a modification time with another is taken once, and overlapping globs import the same file twice.

Each entry in a subscriber's `paths` is one destination slot and maps by position to a returned value. Use `${EXEC_PLAN_ID}`, `${TRX_ID}`, or `${TRIGGERED_ON}` in a path when every run needs a new file. `${TRIGGERED_ON}` is a timestamp in file-safe form, such as `20260604T083428.376Z`. `${EXEC_PLAN_TS}` still works, but it is deprecated since 2.3.0 and logs a warning. A fixed path writes to the same location again.

## Operational notes

-   Without `trigger_by`, a publisher runs only when triggered manually, while a subscriber runs when any input table commits. Set `trigger_by` to change when the function runs.
-   Tabsdata validates the connection document when the collection is created, but it does not contact local filesystem then. A bad path, credential, or permission fails when the function runs.
-   Globs are allowed only for publisher source paths, and only in the final path segment. Subscriber destination paths cannot contain globs.
-   All configured paths are relative to the connection's `base_path`.

## Subscriber connection

Local File System subscribers use `LocalFileDestConn` to define the root filesystem path used by the subscriber. Unlike the cloud storage connectors, there is no bucket and no credentials: the connector writes directly onto the server's own disk.

conn-local-out.yaml

```yaml
kind: connectionDef
apiVersion: '1.0'
type: tabsdatak.conn.localfile:LocalFileDestConn
spec:
  base_path: '/data/exports'
```

-   required
    
-   optional
    

### Create the collection

A subscriber is registered in a destination collection, and a destination collection is created with its connection. Every function registered in the collection uses that connection.

Generate a connection template, which lists all the connection fields:

```bash
tdk connection template --type local-file-out --file conn-local-out.yaml
```

Edit the template file with the Local File System connection information, check it, and create the collection with it:

```bash
tdk connection validate --file conn-local-out.yaml
```

```bash
tdk collection create --name local_out --conn-file conn-local-out.yaml
```

Then register the subscriber in the collection:

```bash
tdk fn register --coll local_out --path write_orders.py::write_orders
```

-   The collection goes in the `destinations` group, because the connection is a destination connection. `--group` can be left out; if it is given, it must be `destinations`.
-   `secret:<value>` gives a secret value in the file itself. `$secret:<ENV_VAR>` reads it from an environment variable when the collection is created, so the value never appears in the file. Either way, Tabsdata stores the secret separately, and the stored connection only shows a placeholder.
-   Functions in the collection must use the connector of its connection: `LocalFileDest` for a collection created with `LocalFileDestConn`. Transformers go in a collection of their own.
-   To change the connection later, for example to rotate a password, run `tdk collection update --name local_out --conn-file conn-local-out.yaml`. The connector cannot change; to use another one, create another collection.
-   Creating a source or destination collection requires permission to manage the project.

### Connection Config Parameters

#### `base_path`

The absolute filesystem path that acts as the root for all paths the subscriber writes. It is optional and defaults to `/`; set it to confine the connector to one directory.

#### `conn_cfg`

Optional connector configuration overrides.
