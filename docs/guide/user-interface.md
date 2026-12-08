# User Interface

> Tabsdata web UI pages for the Overview, Projects, Collections, Functions, Tables, Executions, Worker logs, Triggers, Search, Tabby, Security, System, and Account, plus the local URL and demo.

Source: https://docs.tabsdata.com/guide/user-interface

The Tabsdata **User Interface** (UI) is a web interface for inspecting and managing the resources within a Tabsdata Server.

When running Tabsdata locally, the UI is available at `http://localhost:2457`, where `2457` is the Server's default public port. Sign in using the same username and password used with the `tdk` CLI.

## Projects

The Projects list shows each Project's activity over a chosen time range, as an activity bar and run counts. Pinned Projects show their activity too. A Project's error count links to the runs that ended in error. Projects can be searched by name.

Opening a Project shows a graph of its data flow or its execution flow. Selecting a group, Collection, Table, Function or Execution shows its details in the panel on the right.

The graph draws sources and destinations as external systems. Triggers are drawn differently from data dependencies. After an Execution, the graph marks each Table that got new data, a version without new data, or a new schema. A failed Function run has a button by its node that opens its log.

**Graph settings** sets node spacing, node centering, the grid, the Collection contour, whether triggers are shown, and how many relation levels are shown. A lock toggle shows or hides private Tables.

The timeline sets the data flow window in hours, days, weeks or months. Selecting a Table or Function on the timeline opens it in each Execution.

From a Project, you can:

-   Switch between the data flow and execution flow views
-   View a Collection's Tables, Functions and Connection
-   Inspect a Table's data, schema, versions, lineage and data quality, in one dialog with a tab for each
-   Filter a Table's versions to schema changes, new data or no new data
-   Compare the schemas of any two Table versions
-   View data quality trends by run, week or month
-   Run a SQL query against a Table's data
-   Read a Function's registered code
-   Share the Project with other users
-   Pin items for quick access

## Executions

From the **Executions** pages, you can:

-   Filter Executions, Transactions, Function Runs and Workers by status
-   Open an Execution to see the status of each run on its graph
-   Cancel or recover an Execution
-   Open a Worker's log
-   View cron triggers and stream sources

When a Function Run fails, its Worker logs contain the output and errors produced during execution.

## Tabby

**Tabby** is the built-in Tabsdata agent for interacting with and inspecting a Tabsdata Server. Tabby is available on every page. Outside a Project, Tabby keeps a conversation of its own. It requires an Anthropic or OpenAI API key to be configured on the Server. See [Tabby](https://docs.tabsdata.com/guide/tabby) for setup, commands, and an example chat.

From Tabby, you can:

-   Ask about the Project you are viewing
-   Start a new conversation
-   Open a past conversation of any Project, from a dialog in Tabby's window
-   Rename a conversation
-   Copy a conversation
-   Choose the model

## Search

**Search** finds Collections, Tables and Functions by name within a Project.

## Admin

From **Admin**, you can:

-   View the Server's users
-   Set a user's system permissions
-   Check the Server's status and version
-   View Executions and triggers across every Project

## Account

From **Account**, you can:

-   Change your password
-   Switch between light and dark themes
-   See your roles
-   Set the time zone dates are shown in
-   Create and revoke service tokens
-   Log out

A service token lets scripts and CI jobs act on your behalf. Clients send it in the `Authorization` header as a bearer token.
