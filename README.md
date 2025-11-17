# @odel/calculator-basic

> Basic calculator module for Odel - provides arithmetic operations

A simple calculator module that provides four basic arithmetic operations: addition, subtraction, multiplication, and division.

## Features

- **Addition** - Add two numbers together
- **Subtraction** - Subtract second number from first
- **Multiplication** - Multiply two numbers
- **Division** - Divide first number by second (with zero-division protection)

## Tools

### `add`

Add two numbers together.

**Parameters:**
- `a` (number) - First number
- `b` (number) - Second number

**Returns:**
```typescript
{
  success: true,
  result: number  // Sum of a and b
}
```

### `subtract`

Subtract second number from first number.

**Parameters:**
- `a` (number) - First number
- `b` (number) - Second number

**Returns:**
```typescript
{
  success: true,
  result: number  // Difference (a - b)
}
```

### `multiply`

Multiply two numbers together.

**Parameters:**
- `a` (number) - First number
- `b` (number) - Second number

**Returns:**
```typescript
{
  success: true,
  result: number  // Product of a and b
}
```

### `divide`

Divide first number by second number.

**Parameters:**
- `a` (number) - Dividend
- `b` (number) - Divisor

**Returns:**
```typescript
{
  success: true,
  result: number  // Quotient (a / b)
}
```

Or on error (division by zero):
```typescript
{
  success: false,
  error: "Division by zero"
}
```

## License

MIT

## Links

- [GitHub Repository](https://github.com/odel-ai/calculator-basic)
- [Odel Platform](https://odel.app)
