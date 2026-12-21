"use strict";(self.webpackChunktabsdata_docs=self.webpackChunktabsdata_docs||[]).push([["220210"],{215118(e,n,t){t.r(n),t.d(n,{metadata:()=>s,CONNECTOR_TREE:()=>j,default:()=>g,contentTitle:()=>u,frontMatter:()=>p,assets:()=>x,toc:()=>m});var s=JSON.parse('{"id":"guide/custom-connectors-rewritten","title":"Custom Connectors","description":"A custom connector is a Python package that defines how Tabsdata connects to an external system. It contains the configuration classes and the code needed to read from or write to that system.","source":"@site/versioned_docs/version-2.5.0/guide/custom-connectors-rewritten.mdx","sourceDirName":"guide","slug":"/guide/custom-connectors-rewritten","permalink":"/2.5.0/guide/custom-connectors-rewritten","draft":false,"unlisted":false,"tags":[],"version":"2.5.0","frontMatter":{"title":"Custom Connectors","sidebarTitle":"Custom Connectors","sidebar_class_name":"nav-icon-plugins","toc_max_heading_level":3}}'),r=t(474848),i=t(28453),o=t(781925),c=t(343052),a=t(647776),l=t(238077),d=t(1113),h=t(475342);let p={title:"Custom Connectors",sidebarTitle:"Custom Connectors",sidebar_class_name:"nav-icon-plugins",toc_max_heading_level:3},u,x={},j={name:"sqlite_connector",downloadPath:"/downloads/sqlite_connector.zip",children:[{name:"pyproject.toml",type:"toml"},{name:"src",children:[{name:"tabsdata_sqlite",children:[{name:"error.py",type:"py"},{name:"__init__.py",type:"py"},{name:"_plugin.py",type:"py"}]}]}]},m=[{value:"File structure",id:"file-structure",level:2},{value:"pyproject.toml",id:"pyprojecttoml",level:3},{value:"error.py",id:"errorpy",level:3},{value:"<strong>init</strong>.py",id:"initpy",level:3},{value:"_plugin.py",id:"_pluginpy",level:3},{value:"Installing a connector",id:"installing-a-connector",level:2},{value:"Using the connector",id:"using-the-connector",level:2}];function f(e){let n={a:"a",admonition:"admonition",code:"code",h2:"h2",h3:"h3",li:"li",ol:"ol",p:"p",pre:"pre",strong:"strong",ul:"ul",...(0,i.R)(),...e.components};return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsxs)(n.p,{children:["A ",(0,r.jsx)(n.strong,{children:"custom connector"})," is a Python package that defines how Tabsdata connects to an external system. It contains the configuration classes and the code needed to read from or write to that system."]}),"\n",(0,r.jsx)(n.p,{children:"Once installed, the connector becomes available as a Publisher source, Subscriber destination, or both."}),"\n",(0,r.jsxs)(n.p,{children:["Coding agents working with Tabsdata through ",(0,r.jsx)(n.code,{children:"tdk"})," can also create custom connectors."]}),"\n",(0,r.jsx)(n.h2,{id:"file-structure",children:"File structure"}),"\n",(0,r.jsx)(n.p,{children:"This guide builds a SQLite connector as an example."}),"\n",(0,r.jsxs)(n.p,{children:["Create a directory named ",(0,r.jsx)(n.code,{children:"sqlite_connector"})," with the following files. The Python package lives in ",(0,r.jsx)(n.code,{children:"src/tabsdata_sqlite"}),"."]}),"\n",(0,r.jsxs)(a.A,{children:[(0,r.jsx)(c.A,{data:j}),(0,r.jsxs)(a.Q,{children:[(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"pyproject.toml"})," defines the package, dependencies, and entry points Tabsdata uses to discover the connector."]}),(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"error.py"})," defines errors for invalid configuration and failed reads or writes."]}),(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"__init__.py"})," defines the connection and function configuration classes users import."]}),(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"_plugin.py"})," implements the read and write logic and registers the connector with Tabsdata."]})]})]}),"\n",(0,r.jsxs)(n.p,{children:["Download the complete connector directory using the button beside ",(0,r.jsx)(n.code,{children:"sqlite_connector"}),", or copy the files below. The highlighted lines are the main parts you would change when adapting this example to another system."]}),"\n",(0,r.jsx)(n.h3,{id:"pyprojecttoml",children:"pyproject.toml"}),"\n",(0,r.jsx)(o.A,{n:"1",children:"Define the package and entry points"}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"pyproject.toml"})," defines the package metadata, Python dependencies, and entry points Tabsdata uses to load the connector."]}),"\n",(0,r.jsx)("div",{id:"connector-entry-points"}),"\n",(0,r.jsx)(n.p,{children:"When adapting this file:"}),"\n",(0,r.jsxs)(n.ol,{children:["\n",(0,r.jsxs)(n.li,{children:["Set the package ",(0,r.jsx)(n.code,{children:"name"}),", ",(0,r.jsx)(n.code,{children:"version"}),", and ",(0,r.jsx)(n.code,{children:"description"}),"."]}),"\n",(0,r.jsxs)(n.li,{children:["Add any Python packages the connector needs to ",(0,r.jsx)(n.code,{children:"dependencies"}),"."]}),"\n",(0,r.jsx)(n.li,{children:"Define one entry point for each source or destination the package provides."}),"\n"]}),"\n",(0,r.jsx)(l.Ay,{name:"pyproject.toml",children:(0,r.jsx)(d.A,{language:"toml",metastring:"{6-8,10-12,19-20}",children:`[build-system]
requires = ["setuptools>=69"]
build-backend = "setuptools.build_meta"

[project]
name = "tabsdata-conn-sqlite"
version = "0.1.0"
description = "Tabsdata source and destination connector for SQLite databases."
requires-python = ">=3.12"
dependencies = [
  "tabsdata>=2.1,<2.2",
]

[tool.setuptools.packages.find]
where = ["src"]

[project.entry-points."tabsdatak.connectors"]
src_sqlite = "tabsdata_sqlite._plugin:SQLITE_SRC"
dest_sqlite = "tabsdata_sqlite._plugin:SQLITE_DEST"`})}),"\n",(0,r.jsx)(n.h3,{id:"errorpy",children:"error.py"}),"\n",(0,r.jsx)(o.A,{n:"2",children:"Define connector errors"}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"SqliteRuntimeException"})," extends ",(0,r.jsx)(n.code,{children:"ConnException"})," for errors that happen while reading or writing data."]}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"SqliteErrorCode"})," defines the errors the connector can raise and maps each one to an exception type and message."]}),"\n",(0,r.jsx)("div",{id:"connector-error-codes"}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"SQLITE_1"})," through ",(0,r.jsx)(n.code,{children:"SQLITE_4"})," are used when validating the configuration classes in ",(0,r.jsx)(n.code,{children:"__init__.py"}),"."]}),"\n",(0,r.jsx)(n.p,{children:"The plugins use:"}),"\n",(0,r.jsxs)(n.ul,{children:["\n",(0,r.jsxs)(n.li,{children:[(0,r.jsx)(n.code,{children:"SQLITE_5"})," when a query fails."]}),"\n",(0,r.jsxs)(n.li,{children:[(0,r.jsx)(n.code,{children:"SQLITE_6"})," when the number of returned tables does not match the configured destination tables."]}),"\n",(0,r.jsxs)(n.li,{children:[(0,r.jsx)(n.code,{children:"SQLITE_7"})," when a write fails."]}),"\n"]}),"\n",(0,r.jsxs)(n.p,{children:["Message placeholders such as ",(0,r.jsx)(n.code,{children:"{table}"})," are filled when ",(0,r.jsx)(n.code,{children:".exception()"})," is called."]}),"\n",(0,r.jsx)(l.Ay,{name:"error.py",children:(0,r.jsx)(d.A,{language:"python",metastring:"{5-6,9-19}",children:`from tabsdatak.conn.common.error import ConnException, ConnInitException
from tabsdatak.error import ErrorCode, ErrorDef


class SqliteRuntimeException(ConnException):
  """A SQLite read or write failed."""


class SqliteErrorCode(ErrorCode):
  SQLITE_1 = ErrorDef(ConnInitException, "SqliteSrcConn validation failed")
  SQLITE_2 = ErrorDef(ConnInitException, "SqliteDestConn validation failed")
  SQLITE_3 = ErrorDef(ConnInitException, "SqliteSrc validation failed")
  SQLITE_4 = ErrorDef(ConnInitException, "SqliteDest validation failed")
  SQLITE_5 = ErrorDef(SqliteRuntimeException, "SQLite query {index} failed")
  SQLITE_6 = ErrorDef(
      SqliteRuntimeException,
      "SQLite received {slots} table(s) for {tables} target table(s)",
  )
  SQLITE_7 = ErrorDef(SqliteRuntimeException, "SQLite write to {table} failed")`})}),"\n",(0,r.jsxs)(n.h3,{id:"initpy",children:[(0,r.jsx)(n.strong,{children:"init"}),".py"]}),"\n",(0,r.jsx)(o.A,{n:"3",children:"Define connection and function settings"}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"__init__.py"})," defines the classes users import from ",(0,r.jsx)(n.code,{children:"tabsdata_sqlite"}),"."]}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"StrOrSecretSpec"})," allows a field to accept either a plain string or a Tabsdata secret. The ",(0,r.jsx)(n.code,{children:"resolve"})," helper returns the underlying value."]}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"TableName"})," restricts SQLite table names to letters, numbers, and underscores, with the first character limited to a letter or underscore."]}),"\n",(0,r.jsx)("div",{id:"connector-connection-classes"}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"SqliteSrcConn"})," and ",(0,r.jsx)(n.code,{children:"SqliteDestConn"})," define the database path stored in the Collection's connection document."]}),"\n",(0,r.jsxs)(n.p,{children:["Both extend ",(0,r.jsx)(n.code,{children:"Conn"})," and require a ",(0,r.jsx)(n.code,{children:"path"})," field. In the connection document, that value appears as ",(0,r.jsx)(n.code,{children:"spec.path"}),"."]}),"\n",(0,r.jsx)("div",{id:"connector-function-classes"}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"SqliteSrc"})," defines the queries a Publisher should run."]}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"SqliteDest"})," defines the tables a Subscriber should write to and whether existing tables should be replaced or appended to."]}),"\n",(0,r.jsx)(n.p,{children:"The order matters:"}),"\n",(0,r.jsxs)(n.ul,{children:["\n",(0,r.jsxs)(n.li,{children:["Query results are returned in the same order as ",(0,r.jsx)(n.code,{children:"queries"}),"."]}),"\n",(0,r.jsxs)(n.li,{children:["Subscriber results are written in the same order as ",(0,r.jsx)(n.code,{children:"tables"}),"."]}),"\n"]}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"if_table_exists"})," accepts ",(0,r.jsx)(n.code,{children:'"append"'})," or ",(0,r.jsx)(n.code,{children:'"replace"'})," and defaults to ",(0,r.jsx)(n.code,{children:'"replace"'}),"."]}),"\n",(0,r.jsxs)(n.p,{children:["The ",(0,r.jsx)(n.code,{children:"@_api.dataclass"})," decorator validates each class using the provided error code. ",(0,r.jsx)(n.code,{children:"kw_only=True"})," requires named arguments, such as ",(0,r.jsx)(n.code,{children:'SqliteSrcConn(path="/data/shop.db")'}),"."]}),"\n",(0,r.jsx)(l.Ay,{name:"__init__.py",children:(0,r.jsx)(d.A,{language:"python",metastring:"{8,11,18-22,25-29,32-36,39-44}",children:`from typing import Annotated, Literal

from pydantic import StringConstraints

import tabsdatak._api as _api
from tabsdatak.api import Dest, Secret, Src, StrOrSecretSpec
from tabsdatak.spi import Conn
from tabsdata_sqlite.error import SqliteErrorCode


TableName = Annotated[str, StringConstraints(pattern=r"^[A-Za-z_][A-Za-z0-9_]*$")]


def resolve(spec: StrOrSecretSpec) -> str:
  return spec.value() if isinstance(spec, Secret) else spec


@_api.dataclass(SqliteErrorCode.SQLITE_1, kw_only=True)
class SqliteSrcConn(Conn):
  """Connection to the SQLite database a publisher reads."""

  path: StrOrSecretSpec


@_api.dataclass(SqliteErrorCode.SQLITE_2, kw_only=True)
class SqliteDestConn(Conn):
  """Connection to the SQLite database a subscriber writes."""

  path: StrOrSecretSpec


@_api.dataclass(SqliteErrorCode.SQLITE_3, kw_only=True)
class SqliteSrc(Src):
  """Queries a publisher runs against SQLite."""

  queries: list[str]


@_api.dataclass(SqliteErrorCode.SQLITE_4, kw_only=True)
class SqliteDest(Dest):
  """SQLite tables that receive a subscriber's returned data."""

  tables: list[TableName]
  if_table_exists: Literal["append", "replace"] = "replace"`})}),"\n",(0,r.jsxs)(n.p,{children:["The connection defines ",(0,r.jsx)(n.strong,{children:"where"})," Tabsdata connects. The Publisher or Subscriber defines ",(0,r.jsx)(n.strong,{children:"what"})," to read or write."]}),"\n",(0,r.jsx)(n.p,{children:"During execution, Tabsdata passes both objects to the connector plugin."}),"\n",(0,r.jsx)(h.A,{}),"\n",(0,r.jsx)(n.h3,{id:"_pluginpy",children:"_plugin.py"}),"\n",(0,r.jsx)(o.A,{n:"4",children:"Implement and register the reads and writes"}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"_plugin.py"})," contains the connector's runtime logic."]}),"\n",(0,r.jsxs)(n.p,{children:["The plugins receive the connection and function settings defined in ",(0,r.jsx)(n.code,{children:"__init__.py"}),". The shared ",(0,r.jsx)(n.code,{children:"connect"})," helper resolves the configured database path and opens the SQLite connection."]}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"SqliteSrcPlugin.read_in"}),":"]}),"\n",(0,r.jsxs)(n.ol,{children:["\n",(0,r.jsx)(n.li,{children:"Runs each query from the Publisher configuration."}),"\n",(0,r.jsxs)(n.li,{children:["Wraps each query result as a polars ",(0,r.jsx)(n.code,{children:"LazyFrame"}),"."]}),"\n",(0,r.jsxs)(n.li,{children:["Returns the frames as ",(0,r.jsx)(n.code,{children:"LazyFrameInput"}),"s with ",(0,r.jsx)(n.code,{children:"to_lazy_frame_inputs"}),", in the same order as ",(0,r.jsx)(n.code,{children:"src.queries"}),"."]}),"\n"]}),"\n",(0,r.jsxs)(n.p,{children:["Each result is wrapped in its own inner list because the connector uses ",(0,r.jsx)(n.code,{children:"TableMode.SINGLE"}),"."]}),"\n",(0,r.jsxs)(n.p,{children:["If a query fails, the plugin raises ",(0,r.jsx)(n.code,{children:"SQLITE_5"})," with the query index and original exception."]}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"SqliteDestPlugin.write_out"}),":"]}),"\n",(0,r.jsxs)(n.ol,{children:["\n",(0,r.jsxs)(n.li,{children:["Checks that the number of returned table slots matches ",(0,r.jsx)(n.code,{children:"dest.tables"}),"."]}),"\n",(0,r.jsx)(n.li,{children:"Matches each returned file to the destination table in the same position."}),"\n",(0,r.jsxs)(n.li,{children:["Skips any ",(0,r.jsx)(n.code,{children:"None"})," file reference."]}),"\n",(0,r.jsx)(n.li,{children:"Reads each remaining Parquet file."}),"\n",(0,r.jsxs)(n.li,{children:["Replaces or appends to the destination table based on ",(0,r.jsx)(n.code,{children:"dest.if_table_exists"}),"."]}),"\n"]}),"\n",(0,r.jsxs)(n.p,{children:["The explicit ",(0,r.jsx)(n.code,{children:"BEGIN"})," keeps table creation, replacement, and inserts in the same transaction. If a write fails, those changes are rolled back together."]}),"\n",(0,r.jsx)(n.admonition,{type:"note",children:(0,r.jsx)(n.p,{children:"The database path is resolved on the machine running the Function. If Functions run on separate workers, the SQLite file must also be accessible from those workers."})}),"\n",(0,r.jsx)("div",{id:"connector-registration"}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"SQLITE_SRC"})," and ",(0,r.jsx)(n.code,{children:"SQLITE_DEST"})," register the connection classes, function settings, and plugin implementations with Tabsdata."]}),"\n",(0,r.jsxs)(n.p,{children:["Their names must match the entry points defined in ",(0,r.jsx)(n.code,{children:"pyproject.toml"}),"."]}),"\n",(0,r.jsx)(l.Ay,{name:"_plugin.py",children:(0,r.jsx)(d.A,{language:"python",metastring:"{1,18-25,28-29,42-46,68-69,75-89,94-104,107-116}",children:`import sqlite3
from collections.abc import Iterable

import polars as pl

from tabsdatak.spi import (
  DestContext,
  DestDef,
  DestPlugin,
  LazyFrameInput,
  SrcDef,
  SrcPlugin,
  SrcPluginCtx,
  TableFileSpec,
  TableMode,
  to_lazy_frame_inputs,
)
from tabsdata_sqlite import (
  SqliteDest,
  SqliteDestConn,
  SqliteSrc,
  SqliteSrcConn,
  resolve,
)
from tabsdata_sqlite.error import SqliteErrorCode


def connect(conn: SqliteSrcConn | SqliteDestConn) -> sqlite3.Connection:
  return sqlite3.connect(resolve(conn.path))


class SqliteSrcPlugin(SrcPlugin[SqliteSrcConn, SqliteSrc]):
  def read_in(
      self,
      ctx: SrcPluginCtx,
      conn: SqliteSrcConn,
      src: SqliteSrc,
  ) -> list[Iterable[LazyFrameInput]]:
      con = connect(conn)
      try:
          frames = []
          for index, query in enumerate(src.queries):
              try:
                  frame = pl.read_database(query, con)
              except Exception as e:
                  raise SqliteErrorCode.SQLITE_5.exception(cause=e, index=index)
              frames.append([frame.lazy()])
          return to_lazy_frame_inputs(frames)
      finally:
          con.close()


class SqliteDestPlugin(DestPlugin[SqliteDestConn, SqliteDest]):
  def write_out(
      self,
      ctx: DestContext,
      conn: SqliteDestConn,
      dest: SqliteDest,
      tables: list[TableFileSpec],
  ) -> None:
      if len(tables) != len(dest.tables):
          raise SqliteErrorCode.SQLITE_6.exception(
              slots=len(tables), tables=len(dest.tables)
          )

      con = connect(conn)
      try:
          with con:
              con.execute("BEGIN")
              for table, parquet in zip(dest.tables, tables):
                  if parquet is None:
                      continue
                  try:
                      frame = pl.read_parquet(parquet)
                      columns = ", ".join(
                          '"' + c.replace('"', '""') + '"' for c in frame.columns
                      )
                      if dest.if_table_exists == "replace":
                          con.execute(f'DROP TABLE IF EXISTS "{table}"')
                      con.execute(
                          f'CREATE TABLE IF NOT EXISTS "{table}" ({columns})'
                      )
                      marks = ", ".join("?" for _ in frame.columns)
                      con.executemany(
                          f'INSERT INTO "{table}" ({columns}) VALUES ({marks})',
                          frame.iter_rows(),
                      )
                  except Exception as e:
                      raise SqliteErrorCode.SQLITE_7.exception(cause=e, table=table)
      finally:
          con.close()


SQLITE_SRC = SrcDef(
  conn=SqliteSrcConn,
  type_="sqlite-sql-in",
  system="SQLite",
  src_version="v1",
  src=SqliteSrc,
  table_mode=TableMode.SINGLE,
  cardinality=lambda src: len(src.queries),
  plugin=SqliteSrcPlugin,
  explorer=None,
  icon=None,
)

SQLITE_DEST = DestDef(
  conn=SqliteDestConn,
  type_="sqlite-sql-out",
  system="SQLite",
  dest_version="v1",
  dest=SqliteDest,
  cardinality=lambda dest: len(dest.tables),
  plugin=SqliteDestPlugin,
  explorer=None,
  icon=None,
)`})}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"type_"})," is the connector's registration identifier and must be unique across installed connectors."]}),"\n",(0,r.jsxs)(n.p,{children:["It is different from the ",(0,r.jsx)(n.code,{children:"type"})," field in a connection document. The connection document's ",(0,r.jsx)(n.code,{children:"type"})," identifies the Python connection class to instantiate."]}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"cardinality"})," tells Tabsdata how many results the source or destination expects."]}),"\n",(0,r.jsxs)(n.p,{children:["For the source, ",(0,r.jsx)(n.code,{children:"TableMode.SINGLE"})," means each query result contains one file."]}),"\n",(0,r.jsxs)(n.p,{children:["This connector does not provide an explorer or icon, so both are set to ",(0,r.jsx)(n.code,{children:"None"}),"."]}),"\n",(0,r.jsx)(n.h2,{id:"installing-a-connector",children:"Installing a connector"}),"\n",(0,r.jsx)(n.p,{children:"The connector package must be installed in two places:"}),"\n",(0,r.jsxs)(n.ol,{children:["\n",(0,r.jsxs)(n.li,{children:["Wherever ",(0,r.jsx)(n.code,{children:"tdk"})," runs, so Tabsdata can validate connections and register Functions."]}),"\n",(0,r.jsx)(n.li,{children:"In the server's Function environment, so the connector is available when those Functions execute."}),"\n"]}),"\n",(0,r.jsx)(o.A,{n:"5a",children:"Install the package where tdk runs"}),"\n",(0,r.jsxs)(n.p,{children:["From the directory that contains ",(0,r.jsx)(n.code,{children:"sqlite_connector"}),", run:"]}),"\n",(0,r.jsx)(n.pre,{children:(0,r.jsx)(n.code,{className:"language-bash",children:"pip install ./sqlite_connector\n"})}),"\n",(0,r.jsx)(o.A,{n:"5b",children:"Install the package in the server's function environment"}),"\n",(0,r.jsx)(n.p,{children:"Make the package available to the server, such as through a Git repository."}),"\n",(0,r.jsxs)(n.p,{children:["Replace ",(0,r.jsx)(n.code,{children:"<org>"})," and ",(0,r.jsx)(n.code,{children:"<repo>"})," with the repository that contains ",(0,r.jsx)(n.code,{children:"sqlite_connector"}),", then add the package to a requirements file:"]}),"\n",(0,r.jsx)(n.pre,{children:(0,r.jsx)(n.code,{className:"language-text",metastring:'title="connectors.txt"',children:"tabsdata-conn-sqlite @ git+https://github.com/<org>/<repo>.git#subdirectory=sqlite_connector\n"})}),"\n",(0,r.jsx)(n.p,{children:"Update the Function environment, then restart the instance. Updating the environment stops the instance."}),"\n",(0,r.jsx)(n.pre,{children:(0,r.jsx)(n.code,{className:"language-bash",children:"tdkserver venv update --name fn --requirements connectors.txt\ntdkserver start\n"})}),"\n",(0,r.jsx)(n.p,{children:"The requirements file replaces the environment's current list of complementary packages. Include every complementary package the server still needs."}),"\n",(0,r.jsx)(n.h2,{id:"using-the-connector",children:"Using the connector"}),"\n",(0,r.jsx)(o.A,{n:"6a",children:"Create the connections and attach them to Collections"}),"\n",(0,r.jsx)(n.p,{children:"Create connection documents for the source and destination."}),"\n",(0,r.jsxs)(n.p,{children:["The ",(0,r.jsx)(n.code,{children:"type"})," field selects one of the connection classes defined in ",(0,r.jsx)(n.a,{href:"#connector-connection-classes",children:"the connection classes"}),"."]}),"\n",(0,r.jsxs)(n.p,{children:[(0,r.jsx)(n.code,{children:"spec.path"})," provides the required ",(0,r.jsx)(n.code,{children:"path"})," value. The ",(0,r.jsx)(n.code,{children:"str:"})," prefix marks it as a literal string."]}),"\n",(0,r.jsx)(n.pre,{children:(0,r.jsx)(n.code,{className:"language-yaml",metastring:'title="conn-sqlite-in.yaml"',children:"kind: connectionDef\napiVersion: '1.0'\ntype: tabsdata_sqlite:SqliteSrcConn\nspec:\n  path: str:/data/shop.db\n"})}),"\n",(0,r.jsx)(n.pre,{children:(0,r.jsx)(n.code,{className:"language-yaml",metastring:'title="conn-sqlite-out.yaml"',children:"kind: connectionDef\napiVersion: '1.0'\ntype: tabsdata_sqlite:SqliteDestConn\nspec:\n  path: str:/data/warehouse.db\n"})}),"\n",(0,r.jsxs)(n.p,{children:["The source database must already contain the ",(0,r.jsx)(n.code,{children:"customers"})," and ",(0,r.jsx)(n.code,{children:"orders"})," tables used by the Publisher."]}),"\n",(0,r.jsx)(n.p,{children:"The destination database is created the first time SQLite opens it if it does not already exist. Its parent directory must already exist and be writable."}),"\n",(0,r.jsxs)(n.p,{children:["Attach the source connection to a ",(0,r.jsx)(n.code,{children:"shop"})," Collection in the ",(0,r.jsx)(n.code,{children:"sources"})," group and the destination connection to a ",(0,r.jsx)(n.code,{children:"warehouse"})," Collection in the ",(0,r.jsx)(n.code,{children:"destinations"})," group:"]}),"\n",(0,r.jsx)(n.pre,{children:(0,r.jsx)(n.code,{className:"language-bash",children:"tdk collection create --name shop --group sources --conn-file conn-sqlite-in.yaml\ntdk collection create --name warehouse --group destinations --conn-file conn-sqlite-out.yaml\n"})}),"\n",(0,r.jsx)(o.A,{n:"6b",children:"Use the source in a Publisher"}),"\n",(0,r.jsxs)(n.p,{children:["Create ",(0,r.jsx)(n.code,{children:"pub_shop.py"}),"."]}),"\n",(0,r.jsxs)(n.p,{children:["Set ",(0,r.jsx)(n.code,{children:"queries"})," on ",(0,r.jsx)(n.code,{children:"SqliteSrc"}),", which is the source field defined in ",(0,r.jsx)(n.a,{href:"#connector-function-classes",children:"the function settings"}),"."]}),"\n",(0,r.jsxs)(n.p,{children:["Before ",(0,r.jsx)(n.code,{children:"pub_shop"})," runs, the source plugin executes both queries and passes their results into the Function."]}),"\n",(0,r.jsxs)(n.p,{children:["The Function returns those results as the ",(0,r.jsx)(n.code,{children:"customers"})," and ",(0,r.jsx)(n.code,{children:"orders"})," Tabsdata tables."]}),"\n",(0,r.jsx)(n.pre,{children:(0,r.jsx)(n.code,{className:"language-python",metastring:'title="pub_shop.py"',children:'from tabsdatak.api import publisher, TableFrameSpec\nfrom tabsdata_sqlite import SqliteSrc\n\n\n@publisher(\n    source=SqliteSrc(queries=["SELECT * FROM customers", "SELECT * FROM orders"]),\n    output_tables=["customers", "orders"],\n)\ndef pub_shop(\n    customers: TableFrameSpec, orders: TableFrameSpec\n) -> tuple[TableFrameSpec, TableFrameSpec]:\n    return customers, orders\n'})}),"\n",(0,r.jsxs)(n.p,{children:["Register the Publisher in the ",(0,r.jsx)(n.code,{children:"shop"})," Collection. It automatically uses the source connection attached to that Collection."]}),"\n",(0,r.jsx)(n.pre,{children:(0,r.jsx)(n.code,{className:"language-bash",children:"tdk fn register --coll shop --path pub_shop.py::pub_shop\n"})}),"\n",(0,r.jsx)(o.A,{n:"6c",children:"Use the destination in a Subscriber"}),"\n",(0,r.jsxs)(n.p,{children:["Create ",(0,r.jsx)(n.code,{children:"sub_warehouse.py"}),"."]}),"\n",(0,r.jsxs)(n.p,{children:["Set ",(0,r.jsx)(n.code,{children:"tables"})," and ",(0,r.jsx)(n.code,{children:"if_table_exists"})," on ",(0,r.jsx)(n.code,{children:"SqliteDest"}),", which are the destination fields defined in ",(0,r.jsx)(n.a,{href:"#connector-function-classes",children:"the function settings"}),"."]}),"\n",(0,r.jsxs)(n.p,{children:["The Subscriber reads ",(0,r.jsx)(n.code,{children:"shop/customers"})," and ",(0,r.jsx)(n.code,{children:"shop/orders"}),", then returns those tables to the destination plugin."]}),"\n",(0,r.jsxs)(n.p,{children:["Use ",(0,r.jsx)(n.code,{children:'"replace"'})," to drop and recreate each configured SQLite table on every write."]}),"\n",(0,r.jsxs)(n.p,{children:["Use ",(0,r.jsx)(n.code,{children:'"append"'})," to keep the existing rows and add the returned rows."]}),"\n",(0,r.jsx)(n.pre,{children:(0,r.jsx)(n.code,{className:"language-python",metastring:'title="sub_warehouse.py"',children:'from tabsdatak.api import subscriber, TableFrameSpec\nfrom tabsdata_sqlite import SqliteDest\n\n\n@subscriber(\n    destination=SqliteDest(tables=["customers", "orders"], if_table_exists="replace"),\n    input_tables=["shop/customers", "shop/orders"],\n)\ndef sub_warehouse(\n    customers: TableFrameSpec, orders: TableFrameSpec\n) -> tuple[TableFrameSpec, TableFrameSpec]:\n    return customers, orders\n'})}),"\n",(0,r.jsxs)(n.p,{children:["Register the Subscriber in the ",(0,r.jsx)(n.code,{children:"warehouse"})," Collection. It automatically uses the destination connection attached to that Collection."]}),"\n",(0,r.jsx)(n.pre,{children:(0,r.jsx)(n.code,{className:"language-bash",children:"tdk fn register --coll warehouse --path sub_warehouse.py::sub_warehouse\n"})})]})}function g(e={}){let{wrapper:n}={...(0,i.R)(),...e.components};return n?(0,r.jsx)(n,{...e,children:(0,r.jsx)(f,{...e})}):f(e)}},475342(e,n,t){t.d(n,{A:()=>d});var s=t(474848),r=t(296540),i=t(634164);let o="mappingRow_jyfE",c="arrow_LHMw";function a({lines:e}){return(0,s.jsx)("pre",{className:"code_ZqaY",children:(0,s.jsx)("code",{children:e.map((e,n)=>(0,s.jsxs)("span",{className:(0,i.A)("line_Nkv3",e.highlight&&"highlight_P5cx"),children:[e.text,"\n"]},n))})})}function l({name:e,lines:n}){let[t,i]=(0,r.useState)("idle");async function o(){try{await navigator.clipboard.writeText(n.map(e=>e.text).join("\n")),i("copied")}catch{i("error")}}(0,r.useEffect)(()=>{if("idle"===t)return;let e=window.setTimeout(()=>i("idle"),2e3);return()=>window.clearTimeout(e)},[t]);let c="copied"===t?"Copied!":"error"===t?"Copy failed. Try again.":`Copy ${e}`;return(0,s.jsxs)("div",{className:"file_R1WF",children:[(0,s.jsxs)("div",{className:"filename_sXr5",children:[(0,s.jsx)("span",{children:e}),(0,s.jsx)("button",{type:"button",className:"copyButton_b60S",onClick:o,"aria-label":c,title:c,children:(0,s.jsx)("svg",{"aria-hidden":"true",width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:"copied"===t?(0,s.jsx)("path",{d:"m5 12 4 4L19 6"}):(0,s.jsxs)(s.Fragment,{children:[(0,s.jsx)("rect",{x:"8",y:"8",width:"12",height:"12",rx:"2"}),(0,s.jsx)("path",{d:"M16 8V4H4v12h4"})]})})}),(0,s.jsx)("span",{className:"copyStatus_JWHJ",role:"status",children:"idle"===t?"":c})]}),(0,s.jsx)(a,{lines:n})]})}function d(){return(0,s.jsx)("section",{className:"wrapper_psQo","aria-label":"Connector field definitions and values",children:(0,s.jsxs)("div",{className:"mapping_tyZn",children:[(0,s.jsxs)("div",{className:o,children:[(0,s.jsx)(l,{name:"__init__.py \xb7 Connection",lines:[{text:"class SqliteSrcConn(Conn):"},{text:"    path: StrOrSecretSpec",highlight:!0}]}),(0,s.jsx)("span",{className:c,"aria-hidden":"true",children:"\u2192"}),(0,s.jsx)(l,{name:"conn-sqlite-in.yaml",lines:[{text:"kind: connectionDef"},{text:"apiVersion: '1.0'"},{text:"type: tabsdata_sqlite:SqliteSrcConn"},{text:"spec:"},{text:"  path: str:/data/shop.db",highlight:!0}]})]}),(0,s.jsxs)("div",{className:o,children:[(0,s.jsx)(l,{name:"__init__.py \xb7 Source",lines:[{text:"class SqliteSrc(Src):"},{text:"    queries: list[str]",highlight:!0}]}),(0,s.jsx)("span",{className:c,"aria-hidden":"true",children:"\u2192"}),(0,s.jsx)(l,{name:"pub_shop.py",lines:[{text:"source=SqliteSrc("},{text:"    queries=[",highlight:!0},{text:'        "SELECT * FROM customers",',highlight:!0},{text:'        "SELECT * FROM orders",',highlight:!0},{text:"    ],",highlight:!0},{text:")"}]})]})]})})}},343052(e,n,t){t.d(n,{A:()=>x});var s=t(474848),r=t(296540),i=t(634164),o=t(366497);function c({path:e}){let n=(0,o.Ay)(e),t=e.split("/").pop();return(0,s.jsx)("a",{className:"download_ELew",href:n,download:t,"aria-label":`Download ${t}`,title:`Download ${t}`,children:(0,s.jsx)("svg",{"aria-hidden":"true",width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:(0,s.jsx)("path",{d:"M12 3v12m-5-5 5 5 5-5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"})})})}let a="treeName_KaXb",l="treeFileIcon_z0ri";function d(){return(0,s.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",children:(0,s.jsx)("path",{d:"M3 6.5A1.5 1.5 0 014.5 5h4.7l1.6 1.8h9.2A1.5 1.5 0 0121.5 8.3v9.2A1.5 1.5 0 0120 19H4.5A1.5 1.5 0 013 17.5v-11Z",stroke:"var(--ft-tree-folder)",strokeWidth:"1.6",strokeLinejoin:"round"})})}function h(){return(0,s.jsx)("span",{className:(0,i.A)(l,"treeFileYaml_eS18"),children:(0,s.jsxs)("svg",{width:"10",height:"10",viewBox:"0 0 24 24",fill:"none",children:[(0,s.jsx)("path",{d:"M5 3h10l4 4v14a1 1 0 01-1 1H5a1 1 0 01-1-1V4a1 1 0 011-1Z",stroke:"#fff",strokeWidth:"1.8",strokeLinejoin:"round"}),(0,s.jsx)("line",{x1:"7",y1:"12",x2:"17",y2:"12",stroke:"#fff",strokeWidth:"1.8",strokeLinecap:"round"}),(0,s.jsx)("line",{x1:"7",y1:"16",x2:"17",y2:"16",stroke:"#fff",strokeWidth:"1.8",strokeLinecap:"round"})]})})}let p={csv:(0,s.jsx)(function(){return(0,s.jsx)("span",{className:(0,i.A)(l,"treeFileCsv_IXSz"),children:(0,s.jsxs)("svg",{width:"10",height:"10",viewBox:"0 0 24 24",fill:"none",children:[(0,s.jsx)("rect",{x:"3",y:"3",width:"18",height:"18",rx:"2",stroke:"#fff",strokeWidth:"2"}),(0,s.jsx)("line",{x1:"3",y1:"10",x2:"21",y2:"10",stroke:"#fff",strokeWidth:"2"}),(0,s.jsx)("line",{x1:"9",y1:"10",x2:"9",y2:"21",stroke:"#fff",strokeWidth:"2"})]})})},{}),jsonl:(0,s.jsx)(function(){return(0,s.jsx)("span",{className:(0,i.A)(l,"treeFileJsonl_qdSd"),children:(0,s.jsx)("svg",{width:"10",height:"10",viewBox:"0 0 24 24",fill:"none",children:(0,s.jsx)("path",{d:"M9 3c-2 0-3 1-3 3v3c0 1.2-.6 2-2 2 1.4 0 2 .8 2 2v3c0 2 1 3 3 3M15 3c2 0 3 1 3 3v3c0 1.2.6 2 2 2-1.4 0-2 .8-2 2v3c0 2-1 3-3 3",stroke:"#fff",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round"})})})},{}),yaml:(0,s.jsx)(h,{}),toml:(0,s.jsx)(h,{}),txt:(0,s.jsx)(function(){return(0,s.jsx)("span",{className:(0,i.A)(l,"treeFileTxt_YAu7"),children:(0,s.jsxs)("svg",{width:"10",height:"10",viewBox:"0 0 24 24",fill:"none",children:[(0,s.jsx)("circle",{cx:"12",cy:"12",r:"9",stroke:"#fff",strokeWidth:"1.8"}),(0,s.jsx)("line",{x1:"12",y1:"11",x2:"12",y2:"16",stroke:"#fff",strokeWidth:"1.8",strokeLinecap:"round"}),(0,s.jsx)("circle",{cx:"12",cy:"7.8",r:"1",fill:"#fff"})]})})},{}),py:(0,s.jsx)(function(){return(0,s.jsx)("span",{className:(0,i.A)(l,"treeFilePy_ySAz"),children:(0,s.jsxs)("svg",{width:"10",height:"10",viewBox:"0 0 24 24",fill:"none",children:[(0,s.jsx)("path",{d:"m18 16 4-4-4-4",stroke:"#fff",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round"}),(0,s.jsx)("path",{d:"m6 8-4 4 4 4",stroke:"#fff",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round"})]})})},{})};function u({node:e,depth:n,highlight:t,collapsed:o}){let l=t.includes(e.name),[h,x]=(0,r.useState)(!o.includes(e.name)),j=(0,i.A)("treeLine_Tovd",l&&"treeLineActive_mlOj"),m={paddingLeft:16*n};return e.children?(0,s.jsxs)("div",{children:[(0,s.jsxs)("div",{className:(0,i.A)("folderRow_e0rO",0===n&&"rootFolderRow_diXu"),children:[(0,s.jsxs)("button",{type:"button",className:(0,i.A)(j,"treeFolderButton_XrVN"),style:m,"aria-expanded":h,onClick:()=>x(e=>!e),children:[(0,s.jsx)("span",{className:(0,i.A)("treeChevron_lKOM",!h&&"treeChevronClosed_EXRL"),children:"\u2304"}),(0,s.jsx)(d,{}),(0,s.jsx)("span",{className:a,children:e.name})]}),e.downloadPath&&(0,s.jsx)(c,{path:e.downloadPath})]}),h&&e.children.map(e=>(0,s.jsx)(u,{node:e,depth:n+1,highlight:t,collapsed:o},e.name))]}):(0,s.jsxs)("div",{className:j,style:m,children:[(0,s.jsx)("span",{className:"treeChevronSpacer_X5mr"}),p[e.type],(0,s.jsx)("span",{className:a,children:e.name})]})}function x({data:e,highlight:n=[],collapsed:t=[]}){return(0,s.jsx)("div",{className:"treeBox_U8zF",children:(0,s.jsx)(u,{node:e,depth:0,highlight:n,collapsed:t})})}},647776(e,n,t){t.d(n,{Q:()=>a,A:()=>c});var s=t(474848),r=t(296540),i=t(634164);let o="col_BGC7";function c({children:e,wrap:n=!1}){let[t,...i]=r.Children.toArray(e);return n?(0,s.jsxs)("div",{className:"wrapRow_RlgU",children:[(0,s.jsx)("div",{className:"floatCol_T3Pm",children:t}),i]}):(0,s.jsxs)("div",{className:"row_urB2",children:[(0,s.jsx)("div",{className:o,children:t}),(0,s.jsx)("div",{className:o,children:i[0]})]})}function a({children:e,className:n}){return(0,s.jsx)("div",{className:(0,i.A)("textPane_Y9At",n),children:e})}},781925(e,n,t){t.d(n,{A:()=>r});var s=t(474848);t(296540);function r({n:e,children:n}){return(0,s.jsxs)("div",{className:"row_D783",children:[(0,s.jsxs)("span",{className:"tag_Qpdz",children:["Step ",e]}),(0,s.jsx)("span",{className:"title_TIiH",children:n})]})}},28453(e,n,t){t.d(n,{R:()=>o,x:()=>c});var s=t(296540);let r={},i=s.createContext(r);function o(e){let n=s.useContext(i);return s.useMemo(function(){return"function"==typeof e?e(n):{...n,...e}},[n,e])}function c(e){let n;return n=e.disableParentContext?"function"==typeof e.components?e.components(r):e.components||r:o(e.components),s.createElement(i.Provider,{value:n},e.children)}}}]);