# Execution Plans

Source: https://docs.tabsdata.com/developer/guide/execution/execution-plans

An **execution plan** is the Directed Acyclic Graph that Tabsdata automatically builds whenever a function is triggered. Rather than running only the function you triggered, Tabsdata follows triggers to work out every other function that has to run as a result, and puts them in the order the triggers require. A single plan can cross several collections.

## The graph

A plan is a **directed acyclic graph**. Each node is a function. An edge runs from a function to each function its output tables trigger. When you trigger a publisher, Tabsdata runs that publisher first. It then runs the transformers its tables trigger and keeps working downstream until it reaches the subscribers.

## Where the dependencies come from

Tabsdata works the edges out from triggers. Each table a planned function writes adds the functions that table triggers. Triggers also set the order: a function runs after the functions that write its trigger tables. A table that a function reads without being triggered by it neither adds the function to the plan nor orders it. See [Version Resolution](https://docs.tabsdata.com/developer/guide/execution/version-resolution).

The event that sets this in motion is a **table commit**. A transformer or subscriber is triggered by a commit to any of its input tables unless `trigger_by` narrows it to a specific set, and because every function commits to its own output tables when it finishes, those commits trigger whatever reads them in turn. That cascade is how a single trigger becomes a plan covering many functions. See [Triggers](https://docs.tabsdata.com/developer/guide/execution-and-triggers#trigger_by) for how to configure which tables count.

One consequence worth knowing: a commit does not necessarily mean the data changed. A publisher that writes three tables commits to all three every time it runs, whether or not any of them ended up different, and dependents fire on the commit rather than on a diff.

## Determinism

Execution plans are 100% deterministic. Before anything runs, Tabsdata fixes and records both the graph itself and the exact table versions each function will read and write, so the same starting point always produces the same plan over the same data.

## What a plan is made of

A plan nests three levels below itself, and each level is where a different question gets answered: a transaction is what commits, a function run is one function executing, and a worker is the process doing the work.

A function is triggered

creates

[Execution plan](https://docs.tabsdata.com/developer/guide/execution/execution-plans)One per function triggered

[Transactions](https://docs.tabsdata.com/developer/guide/execution/transactions)One per collection in the execution plan

[Function runs](https://docs.tabsdata.com/developer/guide/execution/function-runs)One per function in the transaction

[Workers](https://docs.tabsdata.com/developer/guide/execution/workers)One per attempted code execution (max 3)

## Inspecting a plan

Four commands cover the four levels: `tdk plan`, `tdk trx`, `tdk fnrun`, and `tdk worker`. See the [CLI Guide](https://docs.tabsdata.com/cli/tdk/#execution) for what each one accepts.

[Execution & Triggers](https://docs.tabsdata.com/developer/guide/execution-and-triggers) covers what fires a plan in the first place, along with the pristine-state guarantee it carries.
