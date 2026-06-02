// Shared Arithmetic Utilities

const OPERATORS = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => a / b,
  "%": (a, b) => a % b,
  "**": (a, b) => a ** b,
};

/**
 * Perform an arithmetic operation on two operands.
 * @param {number} a - First operand
 * @param {number} b - Second operand
 * @param {string} operator - One of +, -, *, /, %, **
 * @returns {number} Result of the operation
 */
function calculate(a, b, operator) {
  const fn = OPERATORS[operator];
  if (!fn) {
    throw new Error(`Unknown operator: ${operator}`);
  }
  return fn(a, b);
}

/**
 * Log a labelled result to the console.
 * @param {string} label - Description of the operation
 * @param {*} value - Value to display
 */
function logResult(label, value) {
  console.log(`${label} = ${value}`);
}

/**
 * Calculate and log a single operation in one step.
 * Replaces the repeated pattern:
 *   let z = x OP y;
 *   console.log(z);
 * @param {number} a
 * @param {number} b
 * @param {string} operator
 */
function calcAndLog(a, b, operator) {
  const result = calculate(a, b, operator);
  logResult(`${a} ${operator} ${b}`, result);
  return result;
}

/**
 * Demonstrate every arithmetic operator on two numbers.
 * Replaces the block where all six operators were applied
 * to the same pair of variables and logged individually.
 * @param {number} a
 * @param {number} b
 */
function demonstrateAll(a, b) {
  console.log(`--- All operations on (${a}, ${b}) ---`);
  Object.keys(OPERATORS).forEach((op) => {
    calcAndLog(a, b, op);
  });
}
