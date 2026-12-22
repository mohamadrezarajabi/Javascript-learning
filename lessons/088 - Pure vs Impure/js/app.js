/*
  Pure vs Impure Functions

  Pure Function:
  - Depends only on its input.
  - Returns a value without changing external state.

  Impure Function:
  - Can create side effects.
  - This example modifies an external variable.
*/

//* Way 1 - Select Elements

const numberInput = document.querySelector("#number-input");

const runPureBtn = document.querySelector("#run-pure");
const runImpureBtn = document.querySelector("#run-impure");
const runBothBtn = document.querySelector("#run-both");
const resetBtn = document.querySelector("#reset-btn");

const pureInput = document.querySelector("#pure-input");
const pureOutput = document.querySelector("#pure-output");

const impureInput = document.querySelector("#impure-input");
const impureOutput = document.querySelector("#impure-output");

const pureFeedback = document.querySelector("#pure-feedback");
const impureFeedback = document.querySelector("#impure-feedback");

const stateBefore = document.querySelector("#state-before");
const stateAfter = document.querySelector("#state-after");
const currentResult = document.querySelector("#current-result");
const stateMessage = document.querySelector("#state-message");

const inputError = document.querySelector("#input-error");
const discoveryResult = document.querySelector("#discovery-result");

const levelButtons = document.querySelectorAll(".level-btn");
const levelExplanation = document.querySelector("#level-explanation");

//* Way 2 - External Variable

let result = 0;

//* Way 3 - Pure Function

function double(number) {
  return number * 2;
}

//* Way 4 - Impure Function

function doubleAndStore(number) {
  result = number * 2;

  return result;
}

//* Way 5 - Read Input

function getInput() {
  const value = numberInput.value.trim();

  if (value === "") {
    inputError.textContent = "لطفاً یک عدد وارد کن.";
    return null;
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    inputError.textContent = "عدد وارد شده معتبر نیست.";
    return null;
  }

  inputError.textContent = "";

  return number;
}

//* Way 6 - Update External State Display

function updateState(before, after, message) {
  stateBefore.textContent = before;
  stateAfter.textContent = after;

  currentResult.textContent = result;

  stateMessage.textContent = message;
}

//* Way 7 - Run Pure Function

function runPure() {
  const number = getInput();

  if (number === null) return;

  // Execute the pure function.
  const output = double(number);

  pureInput.textContent = number;
  pureOutput.textContent = output;

  pureFeedback.textContent = `تابع عدد ${number} را دریافت کرد و ${output} را برگرداند.`;

  // External state remains unchanged.
  updateState(
    result,
    result,
    `تابع Pure اجرا شد. مقدار result قبل و بعد از اجرا ${result} باقی ماند؛ چون تابع آن را تغییر نمی‌دهد.`,
  );

  discoveryResult.textContent =
    "تابع Pure فقط محاسبه را انجام داد و خروجی را برگرداند. هیچ تغییری در متغیر بیرونی ایجاد نشد.";
}

//* Way 8 - Run Impure Function

function runImpure() {
  const number = getInput();

  if (number === null) return;

  // Save the previous external value.
  const previousResult = result;

  // Execute the impure function.
  const output = doubleAndStore(number);

  impureInput.textContent = number;
  impureOutput.textContent = output;

  impureFeedback.textContent = `تابع علاوه بر برگرداندن ${output}، متغیر بیرونی result را هم مقداردهی کرد.`;

  updateState(
    previousResult,
    result,
    `Side Effect اتفاق افتاد! تابع مقدار result را از ${previousResult} به ${result} تغییر داد.`,
  );

  discoveryResult.textContent =
    "تابع Impure هم مانند تابع Pure خروجی را برگرداند؛ اما یک تغییر اضافی هم ایجاد کرد: متغیر بیرونی result را تغییر داد.";
}

//* Way 9 - Run Both Functions

function runBoth() {
  const number = getInput();

  if (number === null) return;

  // Execute the pure function first.
  const pureValue = double(number);

  pureInput.textContent = number;
  pureOutput.textContent = pureValue;

  pureFeedback.textContent =
    "تابع Pure فقط نتیجه را برگرداند و به متغیر بیرونی دست نزد.";

  // Execute the impure function.
  const previousResult = result;
  const impureValue = doubleAndStore(number);

  impureInput.textContent = number;
  impureOutput.textContent = impureValue;

  impureFeedback.textContent =
    "تابع Impure نتیجه را برگرداند و متغیر بیرونی result را هم تغییر داد.";

  updateState(
    previousResult,
    result,
    `تابع Impure مقدار result را از ${previousResult} به ${result} تغییر داد.`,
  );

  // Compare the returned values.
  if (Object.is(pureValue, impureValue)) {
    discoveryResult.textContent = `هر دو تابع ورودی ${number} را دریافت کردند و خروجی ${pureValue} را برگرداندند. تفاوت اینجاست: Pure هیچ تغییر بیرونی ایجاد نکرد، اما Impure مقدار result را تغییر داد.`;
  } else {
    discoveryResult.textContent =
      "خروجی دو تابع متفاوت است. رفتار و وضعیت بیرونی برنامه را بررسی کن.";
  }
}

//* Way 10 - Reset Experiment

function resetExperiment() {
  result = 0;

  pureInput.textContent = "—";
  pureOutput.textContent = "—";

  impureInput.textContent = "—";
  impureOutput.textContent = "—";

  pureFeedback.textContent = "تابع را اجرا کن تا نتیجه را ببینی.";

  impureFeedback.textContent = "تابع را اجرا کن تا نتیجه را ببینی.";

  updateState(
    0,
    0,
    "متغیر بیرونی به مقدار اولیه برگشت. می‌توانی آزمایش را دوباره شروع کنی.",
  );

  inputError.textContent = "";

  discoveryResult.textContent =
    "هر دو تابع را با یک ورودی اجرا کن و تفاوت رفتارشان را بررسی کن.";
}

//* Way 11 - Change Explanation Level

const levelDetails = {
  beginner:
    "تابع Pure فقط محاسبه می‌کند و جواب را برمی‌گرداند. تابع Impure علاوه بر جواب، می‌تواند چیزی را خارج از خودش تغییر دهد.",

  intermediate:
    "هر دو تابع به ازای این ورودی خروجی یکسانی دارند. تفاوت این است که doubleAndStore مقدار متغیر بیرونی result را تغییر می‌دهد. این تغییر یک Side Effect است.",

  professional:
    "تابع Pure به ورودی خود وابسته است و Side Effect قابل مشاهده ندارد. در این مثال double(number) قابل جایگزینی با مقدار بازگشتی آن است (Referential Transparency). اما doubleAndStore با تغییر binding بیرونی result وضعیت برنامه را تغییر می‌دهد.",
};

function changeLevel(event) {
  const selectedButton = event.target.closest(".level-btn");

  if (!selectedButton) return;

  const selectedLevel = selectedButton.dataset.level;

  levelButtons.forEach(function (button) {
    button.classList.remove("active");
  });

  selectedButton.classList.add("active");

  levelExplanation.textContent = levelDetails[selectedLevel];
}

//* Way 12 - Event Listeners

runPureBtn.addEventListener("click", runPure);

runImpureBtn.addEventListener("click", runImpure);

runBothBtn.addEventListener("click", runBoth);

resetBtn.addEventListener("click", resetExperiment);

levelButtons.forEach(function (button) {
  button.addEventListener("click", changeLevel);
});

/*
  !NOTE:

  - Both functions receive the same input.
  - Both functions return the same result in this example.
  - A pure function does not create observable side effects.
  - The impure function modifies the external variable result.
  - Changing external state is a side effect.
  - Local variables inside a function do not make it impure.
*/
