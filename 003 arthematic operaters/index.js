// ARITHMETIC OPERATORS  (+, -, *, /, **, %, ++, --)
// All repeated calculate-and-log patterns now use shared utils.

// --- Demonstrate all operators on a single pair ---
demonstrateAll(2, 4);

// --- Individual operations ---
calcAndLog(3, 8, "/");

// --- Expression with multiple additions ---
logResult("4 + 2 + 5", calculate(calculate(4, 2, "+"), 5, "+"));

// --- String concatenation (JS coercion, not arithmetic) ---
logResult('"2" + 2 + 5', "2" + 2 + 5);

// --- Exponentiation ---
calcAndLog(12, 3, "**");

// --- Modulus examples ---
calcAndLog(36, 5, "%");
calcAndLog(89, 30, "%");
