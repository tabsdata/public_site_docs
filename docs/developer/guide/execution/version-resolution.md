# Version Resolution

> When Tabsdata picks the Table versions a Function reads, and which versions it reads when the same execution plan writes the Table.

Source: https://docs.tabsdata.com/developer/guide/execution/version-resolution

A Function's inputs name Table versions, such as `orders`, `orders@HEAD^` or `orders@NEW`. **Version resolution** turns each of those references into the concrete versions the Function reads. See [Referring to a Table](https://docs.tabsdata.com/developer/guide/tables#referring-to-a-table) for the reference syntax.

## When versions are resolved

Tabsdata resolves the versions every Function in an execution plan reads when it creates the plan, before any Function runs. The plan records those versions. A run that starts minutes later still reads the versions its plan chose. A recovered run keeps them. A replayed run reads them again.

When the plan is created, it sees every committed version of each Table. It also sees the versions that earlier execution plans are still writing. A run that reads one of those versions waits until it is written. Versions written by plans created later are never part of the plan.

References are checked earlier, when the Function is registered. Tabsdata refuses a range whose first version is newer than its last. It also refuses a version ID that does not exist.

## Versions written in the same plan

Inside an execution plan, only triggers order Functions. A Function runs after the Functions that write its trigger Tables, and after every Function upstream of those.

When the Function that writes a Table runs before the reader through triggers, the reader waits for the write. It receives the plan's version. Otherwise the reader receives the Table as it was before the plan. It does not wait for the write. That second case covers:

-   the reader's own output Tables
-   a Table written by a Function that runs alongside the reader
-   a Table written by a Function that runs after the reader

The rule holds for every reference:

| Reference | Writer runs before the reader | Any other Table the plan writes |
| --- | --- | --- |
| `HEAD`, or no version | The plan's version | The latest version before the plan. `None` if the plan writes the Table's first version |
| `HEAD^`, `HEAD~N` | Counted back from the plan's version | Counted back from the latest version before the plan |
| `INITIAL`, `INITIAL~N` | Counted from the Table's first version, the plan's version included | Counted from the versions before the plan only. `None` if the plan writes the Table's first version |
| Ranges and lists | Built from the versions above | Built from the versions above, without the plan's version |
| `NEW` | The versions since the previous run, the plan's version included | The versions since the previous run, up to the plan. The plan's version goes to the Function's next run |

With the default `trigger_by`, a Function is triggered by every Table it reads, except the Tables it writes. It therefore reads the plan's version of every input another Function writes. With a `TablesTrigger`, list every input the Function must read in the plan's version.

Two different Functions cannot read each other's Tables. Tabsdata refuses to plan that cycle. A Function reading its own output is the one cycle allowed.

## How `NEW` delivers versions

`@NEW` passes a run every version after the newest one the Function's previous run received, oldest first, as a list. On the Function's first run, it passes every version of the Table.

Each version goes to exactly one run. When a plan writes a version that the Function is not ordered after, that version goes to the Function's next run. When a Function runs less often than a Table changes, for example on a schedule, its next run receives every version committed since its previous run.

A recovered run keeps the versions it was planned with. The versions of a cancelled run go to the Function's next run. See [Cancelled versions](https://docs.tabsdata.com/developer/guide/tables#cancelled-versions).

## Examples

### Reading what the plan just wrote

`clean_orders` is triggered by `orders` and writes `orders_clean`. `orders_report` is triggered by `orders_clean`. Each Function runs after the Function that writes its input:

```python
@transformer(input_tables=["orders"], output_tables=["orders_clean"])
def clean_orders(orders: TableFrameSpec) -> TableFrameSpec: ...

@transformer(input_tables=["orders_clean@NEW", "orders_clean@INITIAL"], output_tables=["orders_report"])
def orders_report(new: TableFramesSpec, first: TableFrameSpec) -> TableFrameSpec: ...
```

Each run of `orders_report` receives its plan's version of `orders_clean`:

| Plan | `orders_clean` written | `orders_clean@NEW` | `orders_clean@INITIAL` | `orders_clean` (`HEAD`) |
| --- | --- | --- | --- | --- |
| 1 | v1 | `[v1]` | v1 | v1 |
| 2 | v2 | `[v2]` | v1 | v2 |
| 3 | v3 | `[v3]` | v1 | v3 |

Incremental pipelines take this shape, such as CDC or bronze, silver and gold layers. Each layer is triggered by the Tables it reads at `@NEW`. The default `trigger_by` does that.

### A Table written alongside the reader

`load_crm` writes `orders` and `customers_raw`. `clean_customers` is triggered by `customers_raw` and writes `customers`. `orders_by_tier` reads `orders` and `customers`. Its `trigger_by` names only `orders`:

```python
@transformer(
    input_tables=["orders", "customers"],
    output_tables=["orders_by_tier"],
    trigger_by=TablesTrigger(tables=["orders"]),
)
def orders_by_tier(orders: TableFrameSpec, customers: TableFrameSpec) -> TableFrameSpec: ...
```

`clean_customers` and `orders_by_tier` both run after `load_crm`. Nothing orders `orders_by_tier` after `clean_customers`. `orders_by_tier` reads `customers` as it was before each plan:

| Plan | `customers` written | `customers` (`HEAD`) | `customers@NEW` | `customers@INITIAL` | `customers@INITIAL..HEAD` |
| --- | --- | --- | --- | --- | --- |
| 1 | v1 | `None` | `[]` | `None` | `[]` |
| 2 | v2 | v1 | `[v1]` | v1 | `[v1]` |
| 3 | v3 | v2 | `[v2]` | v1 | `[v1, v2]` |

Version v3 is not lost. `customers@NEW` delivers it on the Function's next run. To read each plan's `customers`, add `customers` to `trigger_by`. Leaving `trigger_by` out does the same. `orders_by_tier` then runs after `clean_customers` and reads `customers` as in [Reading what the plan just wrote](#reading-what-the-plan-just-wrote).

### Reading the Function's own output

A Function can read the Tables it writes. The default `trigger_by` leaves those Tables out. A Function cannot be triggered by its own output. It reads its own output as it was before its plan: the output of its previous run.

```python
@transformer(input_tables=["orders@NEW", "orders_history"], output_tables=["orders_history"])
def append_history(new: TableFramesSpec, history: TableFrameSpec | None) -> TableFrameSpec: ...
```

| Plan | `orders_history` written | `orders_history` (`HEAD`) | `orders_history@NEW` | `orders_history@INITIAL` |
| --- | --- | --- | --- | --- |
| 1 | h1 | `None` | `[]` | `None` |
| 2 | h2 | h1 | `[h1]` | h1 |
| 3 | h3 | h2 | `[h2]` | h1 |

On the first run there is no previous output. `HEAD` and `INITIAL` are `None`. Handle `None` as the starting state.

### A reader that runs before the writer

This shape needs a narrowed `trigger_by` on both Functions. With the default triggers, the two Functions would trigger each other. Tabsdata refuses that cycle.

```python
@transformer(
    input_tables=["orders", "daily_summary"],
    output_tables=["checked_orders"],
    trigger_by=TablesTrigger(tables=["orders"]),
)
def check_orders(orders: TableFrameSpec, last_summary: TableFrameSpec | None) -> TableFrameSpec: ...

@transformer(
    input_tables=["orders"],
    output_tables=["daily_summary"],
    trigger_by=TablesTrigger(tables=["checked_orders"]),
)
def build_summary(orders: TableFrameSpec) -> TableFrameSpec: ...
```

`check_orders` compares new orders with the last summary. `build_summary` is triggered by `checked_orders`. It runs after the check. `check_orders` reads `daily_summary` as it was before the plan:

| Plan | `daily_summary` written | `daily_summary` (`HEAD`) | `daily_summary@NEW` |
| --- | --- | --- | --- |
| 1 | v1 | `None` | `[]` |
| 2 | v2 | v1 | `[v1]` |
| 3 | v3 | v2 | `[v2]` |

A Function triggered by `daily_summary` in the same plan reads v1, v2 and v3. `build_summary` cannot also read `checked_orders`. The two Functions would then read each other's Tables.

### Plans that overlap

Triggering a publisher three times in quick succession creates three plans before the first one finishes. Each plan sees the versions the earlier plans are still writing. Its runs wait for those versions. The results match the examples above. Every `@NEW` version still reaches exactly one run.
