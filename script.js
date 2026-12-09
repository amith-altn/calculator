const resultEl = document.getElementById("result");
const exprEl = document.getElementById("expr");

let current = "0";      // number being typed
let previous = null;    // left operand
let operator = null;    // pending operator
let justEvaluated = false;

const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function format(n) {
  if (!isFinite(n)) return "Error";
  // Trim floating-point noise like 0.1 + 0.2
  return String(parseFloat(n.toPrecision(12)));
}

function compute(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? NaN : a / b;
  }
}

function render() {
  resultEl.textContent = current;
  exprEl.textContent = operator ? `${previous} ${symbols[operator]}` : "";
  document.querySelectorAll(".op").forEach(b =>
    b.classList.toggle("active", b.dataset.op === operator && current === "0" && previous !== null)
  );
}

function inputNumber(d) {
  if (current === "Error" || justEvaluated) { current = "0"; justEvaluated = false; }
  if (current.replace(/[-.]/g, "").length >= 15) return;
  current = current === "0" ? d : current + d;
}

function inputDot() {
  if (current === "Error" || justEvaluated) { current = "0"; justEvaluated = false; }
  if (!current.includes(".")) current += ".";
}

function chooseOperator(op) {
  if (current === "Error") return;
  if (operator && previous !== null && !justEvaluated && current !== "0") {
    current = format(compute(parseFloat(previous), parseFloat(current), operator));
  }
  previous = current;
  operator = op;
  current = "0";
  justEvaluated = false;
}

function equals() {
  if (!operator || previous === null) return;
  const a = previous, b = current;
  current = format(compute(parseFloat(a), parseFloat(b), operator));
  exprEl.textContent = `${a} ${symbols[operator]} ${b} =`;
  previous = null;
  operator = null;
  justEvaluated = true;
  resultEl.textContent = current;
}

function clearAll() {
  current = "0"; previous = null; operator = null; justEvaluated = false;
}

function toggleSign() {
  if (current === "0" || current === "Error") return;
  current = current.startsWith("-") ? current.slice(1) : "-" + current;
}

function percent() {
  if (current === "Error") return;
  current = format(parseFloat(current) / 100);
}

document.querySelector(".keys").addEventListener("click", e => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const { num, op, action } = btn.dataset;
  if (num !== undefined) inputNumber(num);
  else if (op) chooseOperator(op);
  else if (action === "dot") inputDot();
  else if (action === "clear") clearAll();
  else if (action === "sign") toggleSign();
  else if (action === "percent") percent();
  else if (action === "equals") { equals(); return; }
  render();
});

document.addEventListener("keydown", e => {
  const k = e.key;
  if (/^[0-9]$/.test(k)) inputNumber(k);
  else if (["+", "-", "*", "/"].includes(k)) chooseOperator(k);
  else if (k === ".") inputDot();
  else if (k === "Enter" || k === "=") { e.preventDefault(); equals(); return; }
  else if (k === "Escape") clearAll();
  else if (k === "Backspace") {
    if (justEvaluated || current === "Error") return;
    current = current.length > 1 && current !== "-0" ? current.slice(0, -1) : "0";
    if (current === "-") current = "0";
  }
  else if (k === "%") percent();
  else return;
  render();
});

render();
