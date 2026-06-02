// ARITHMETIC OPERATORS
// +, -, *, /, **, %, ++, --

// ---------------------------------------------------------------------------
// Helper: validate that a value is a finite number, throw a descriptive error
// if it is not. This prevents NaN / Infinity from silently propagating.
// ---------------------------------------------------------------------------
function requireNumber(value, label) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new TypeError(
      label + " must be a valid number, but received: " + String(value)
    );
  }
  if (!Number.isFinite(value)) {
    throw new RangeError(
      label + " must be a finite number, but received: " + String(value)
    );
  }
}

// ---------------------------------------------------------------------------
// Arithmetic helpers – each one validates its inputs and guards against the
// edge cases that JavaScript normally swallows silently.
// ---------------------------------------------------------------------------

function add(a, b) {
  requireNumber(a, "a");
  requireNumber(b, "b");
  var result = a + b;
  if (!Number.isFinite(result)) {
    throw new RangeError("Addition overflow: " + a + " + " + b);
  }
  return result;
}

function subtract(a, b) {
  requireNumber(a, "a");
  requireNumber(b, "b");
  var result = a - b;
  if (!Number.isFinite(result)) {
    throw new RangeError("Subtraction overflow: " + a + " - " + b);
  }
  return result;
}

function multiply(a, b) {
  requireNumber(a, "a");
  requireNumber(b, "b");
  var result = a * b;
  if (!Number.isFinite(result)) {
    throw new RangeError("Multiplication overflow: " + a + " * " + b);
  }
  return result;
}

function divide(a, b) {
  requireNumber(a, "a");
  requireNumber(b, "b");
  if (b === 0) {
    throw new RangeError("Division by zero: " + a + " / " + b);
  }
  return a / b;
}

function modulo(a, b) {
  requireNumber(a, "a");
  requireNumber(b, "b");
  if (b === 0) {
    throw new RangeError("Modulo by zero: " + a + " % " + b);
  }
  return a % b;
}

function power(base, exponent) {
  requireNumber(base, "base");
  requireNumber(exponent, "exponent");
  var result = base ** exponent;
  if (!Number.isFinite(result)) {
    throw new RangeError(
      "Exponentiation overflow: " + base + " ** " + exponent
    );
  }
  return result;
}

function increment(value) {
  requireNumber(value, "value");
  var result = value + 1;
  if (!Number.isFinite(result)) {
    throw new RangeError("Increment overflow: " + value + " + 1");
  }
  return result;
}

function decrement(value) {
  requireNumber(value, "value");
  var result = value - 1;
  if (!Number.isFinite(result)) {
    throw new RangeError("Decrement overflow: " + value + " - 1");
  }
  return result;
}

// ---------------------------------------------------------------------------
// Demo – exercises every operator and shows that errors are now surfaced
// instead of being silently swallowed.
// ---------------------------------------------------------------------------

// --- Valid operations (same examples as before, now with error handling) ---
try {
  var x = 2;
  var y = 4;
  console.log("add:       ", add(x, y));        // 6
  console.log("subtract:  ", subtract(x, y));    // -2
  console.log("multiply:  ", multiply(x, y));    // 8
  console.log("divide:    ", divide(x, y));      // 0.5
  console.log("modulo:    ", modulo(x, y));       // 2
  console.log("power:     ", power(x, y));        // 16
  console.log("increment: ", increment(x));       // 3
  console.log("decrement: ", decrement(y));       // 3
} catch (error) {
  console.error("Unexpected error in basic operations:", error.message);
}

// --- Division by zero – previously produced Infinity silently ---
try {
  console.log("divide(10, 0):", divide(10, 0));
} catch (error) {
  console.error("Caught:", error.message);
  // "Caught: Division by zero: 10 / 0"
}

// --- Modulo by zero – previously produced NaN silently ---
try {
  console.log("modulo(36, 0):", modulo(36, 0));
} catch (error) {
  console.error("Caught:", error.message);
  // "Caught: Modulo by zero: 36 % 0"
}

// --- String coercion – previously "2"+2+5 silently gave "225" ---
try {
  console.log('add("2", 5):', add("2", 5));
} catch (error) {
  console.error("Caught:", error.message);
  // "Caught: a must be a valid number, but received: 2"
}

// --- NaN propagation – previously NaN flowed through silently ---
try {
  console.log("add(NaN, 5):", add(NaN, 5));
} catch (error) {
  console.error("Caught:", error.message);
  // "Caught: a must be a valid number, but received: NaN"
}

// --- Overflow – previously produced Infinity silently ---
try {
  console.log("power(10, 1000):", power(10, 1000));
} catch (error) {
  console.error("Caught:", error.message);
  // "Caught: Exponentiation overflow: 10 ** 1000"
}

