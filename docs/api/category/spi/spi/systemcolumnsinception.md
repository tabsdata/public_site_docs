# SystemColumnsInception

> Which system columns serving creates for a frame.

Source: https://docs.tabsdata.com/api/category/spi/spi/systemcolumnsinception

class

```python
class SystemColumnsInception(
    CREATE_ALL = 'create_all',
    CREATE_MISSING = 'create_missing',
)
```

Bases: [Enum](https://docs.python.org/3/library/enum.html#enum.Enum)

**Categories:** spi

Which system columns serving creates for a frame.

-   `CREATE_ALL` -- Every system column, even if the frame already has it.
-   `CREATE_MISSING` -- Only the system columns the frame does not have.

## Parameters

parameter

`CREATE_ALL`

parameter

`CREATE_MISSING`
