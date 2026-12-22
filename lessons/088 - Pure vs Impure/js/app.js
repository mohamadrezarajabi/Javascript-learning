/*
  Pure vs Impure Functions

  Pure Function:
  - Same input always produces the same output.
  - Does not create side effects.

  Impure Function:
  - Can modify external variables.
  - Can create side effects.
*/

//* Way 1 - Select Elements

const numberInput = document.querySelector("#number-input");

const pureBtn = document.querySelector("#pure-btn");
const impureBtn = document.querySelector("#impure-btn");
const resetBtn = document.querySelector("#reset-btn");

const pureResult = document.querySelector("#pure-result");
const impureResult = document.querySelector("#impure-result");

const globalResult = document.querySelector("#global-result");
const changeCount = document.querySelector("#change-count");

const sideEffectMessage = document.querySelector("#side-effect-message");

const codeResult = document.querySelector("#code-result");
const finalResult = document.querySelector("#final-result");

//* Way 2 - External Variables

let result = 0;
let changes = 0;

//* Way 3 - Pure Function

function double(number) {
  return number * 2;
}

//* Way 4 - Impure Function

function impureDouble(number) {
  result = number * 2;

  changes++;

  return result;
}

//* Way 5 - Run Pure Function

pureBtn.addEventListener("click", function () {
  const number = Number(numberInput.value);

  // Call the pure function.
  const output = double(number);

  pureResult.textContent = output;

  codeResult.textContent = `function double(number) {
  return number * 2;
}

const output = double(${number});`;

  finalResult.textContent = `تابع Pure عدد ${number} رو دو برابر کرد و مقدار ${output} رو برگردوند. هیچ متغیر بیرونی تغییر نکرد.`;

  sideEffectMessage.textContent =
    "تابع Pure اجرا شد؛ مقدار متغیر بیرونی همچنان بدون تغییر باقی موند.";
});

//* Way 6 - Run Impure Function

impureBtn.addEventListener("click", function () {
  const number = Number(numberInput.value);

  // Call the impure function.
  const output = impureDouble(number);

  impureResult.textContent = output;

  globalResult.textContent = result;
  changeCount.textContent = changes;

  codeResult.textContent = `let result = ${result};

function impureDouble(number) {
  result = number * 2;
  return result;
}

const output = impureDouble(${number});`;

  sideEffectMessage.textContent = `متغیر بیرونی result تغییر کرد و مقدار جدید آن ${result} است.`;

  finalResult.textContent = `تابع Impure عدد ${number} رو دو برابر کرد؛ علاوه بر خروجی، متغیر بیرونی result هم تغییر کرد.`;
});

//* Way 7 - Reset Experiment

resetBtn.addEventListener("click", function () {
  result = 0;
  changes = 0;

  globalResult.textContent = result;
  changeCount.textContent = changes;

  pureResult.textContent = "منتظر اجرا...";
  impureResult.textContent = "منتظر اجرا...";

  sideEffectMessage.textContent = "متغیر بیرونی به مقدار اولیه برگشت.";

  codeResult.textContent = "برای شروع یکی از توابع رو اجرا کن.";

  finalResult.textContent = "آزمایش بازنشانی شد. حالا دوباره توابع رو اجرا کن.";
});

/*
  !NOTE:

  - Pure functions do not modify external state.
  - Impure functions can create side effects.
  - Changing an external variable is a side effect.
  - Local variables inside a function are allowed.
*/
