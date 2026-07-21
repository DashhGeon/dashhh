// ---------- Element references ----------
const expressionEl = document.getElementById("expression");
const currentEl = document.getElementById("current");
const easterEggEl = document.getElementById("easterEgg");
const eggAudio = document.getElementById("eggAudio");
const buttons = document.querySelector(".buttons");

// ---------- Calculator state ----------
const state = {
  current: "0", // the number currently being typed
  previous: null, // the stored operand (as a string)
  operator: null, // pending operator: + - * /
  overwrite: true, // true when the next digit should replace the display
};

// Human-readable symbols for the expression line.
const OPERATOR_SYMBOLS = { "+": "+", "-": "−", "*": "×", "/": "÷" };

// ---------- Rendering ----------
function render() {
  currentEl.textContent = state.current;
  if (state.previous !== null && state.operator) {
    expressionEl.textContent = `${state.previous} ${OPERATOR_SYMBOLS[state.operator]}`;
  } else {
    expressionEl.textContent = "";
  }
}

// ---------- Input handlers ----------
function inputDigit(digit) {
  hideEasterEgg();
  if (state.overwrite) {
    state.current = digit;
    state.overwrite = false;
  } else {
    // Avoid leading zeros like "007".
    state.current = state.current === "0" ? digit : state.current + digit;
  }
  render();
}

function inputDecimal() {
  hideEasterEgg();
  if (state.overwrite) {
    state.current = "0.";
    state.overwrite = false;
  } else if (!state.current.includes(".")) {
    state.current += ".";
  }
  render();
}

function chooseOperator(nextOperator) {
  hideEasterEgg();
  // If an operation is already pending, evaluate it first (operator chaining).
  if (state.operator && !state.overwrite) {
    const result = compute(state.previous, state.current, state.operator);
    state.previous = result;
    state.current = result;
  } else {
    state.previous = state.current;
  }
  state.operator = nextOperator;
  state.overwrite = true;
  render();
}

function equals() {
  if (state.operator === null || state.previous === null) return;

  // ---------- Easter egg: exactly "100 + 43" ----------
  if (state.previous === "100" && state.operator === "+" && state.current === "43") {
    triggerEasterEgg();
    // Still show the real result so the calculator stays consistent.
    finalize("143");
    return;
  }

  const result = compute(state.previous, state.current, state.operator);
  finalize(result);
}

// Store the result and reset the pending operation.
function finalize(result) {
  state.current = result;
  state.previous = null;
  state.operator = null;
  state.overwrite = true;
  render();
}

function clearAll() {
  hideEasterEgg();
  state.current = "0";
  state.previous = null;
  state.operator = null;
  state.overwrite = true;
  render();
}

function deleteLast() {
  hideEasterEgg();
  if (state.overwrite) return;
  state.current = state.current.slice(0, -1);
  if (state.current === "" || state.current === "-") {
    state.current = "0";
    state.overwrite = true;
  }
  render();
}

// ---------- Math ----------
function compute(a, b, operator) {
  const x = parseFloat(a);
  const y = parseFloat(b);
  if (Number.isNaN(x) || Number.isNaN(y)) return "0";

  let result;
  switch (operator) {
    case "+": result = x + y; break;
    case "-": result = x - y; break;
    case "*": result = x * y; break;
    case "/":
      if (y === 0) return "Error";
      result = x / y;
      break;
    default: return b;
  }

  // Round away floating point noise (e.g. 0.1 + 0.2) and drop trailing zeros.
  return String(Math.round((result + Number.EPSILON) * 1e10) / 1e10);
}

// ---------- Easter egg helpers ----------
function triggerEasterEgg() {
  easterEggEl.hidden = false;
  // Attempt to play the local audio file if it exists. play() returns a
  // promise that rejects when the file is missing or autoplay is blocked;
  // we swallow the error so the calculator keeps working regardless.
  if (eggAudio) {
    eggAudio.currentTime = 0;
    const playAttempt = eggAudio.play();
    if (playAttempt && typeof playAttempt.catch === "function") {
      playAttempt.catch(() => {
        /* Audio unavailable — message is still shown. */
      });
    }
  }
}

function hideEasterEgg() {
  if (!easterEggEl.hidden) {
    easterEggEl.hidden = true;
    if (eggAudio) {
      eggAudio.pause();
      eggAudio.currentTime = 0;
    }
  }
}

// ---------- Event wiring (button clicks) ----------
buttons.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const { action, value } = button.dataset;
  switch (action) {
    case "digit": inputDigit(value); break;
    case "decimal": inputDecimal(); break;
    case "operator": chooseOperator(value); break;
    case "equals": equals(); break;
    case "clear": clearAll(); break;
    case "delete": deleteLast(); break;
  }
});

// ---------- Keyboard support ----------
document.addEventListener("keydown", (event) => {
  const { key } = event;
  if (key >= "0" && key <= "9") inputDigit(key);
  else if (key === ".") inputDecimal();
  else if (["+", "-", "*", "/"].includes(key)) chooseOperator(key);
  else if (key === "Enter" || key === "=") { event.preventDefault(); equals(); }
  else if (key === "Backspace") deleteLast();
  else if (key === "Escape") clearAll();
});

// Initial paint.
render();
