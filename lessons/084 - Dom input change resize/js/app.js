/*
  JavaScript Events:
  input, change, and resize

  input  -> Fires continuously while the input value changes.
  change -> Fires when the changed value is committed.
  resize -> Fires when the browser window is resized.
*/

//* Way 1 - Select Elements

const volumeInput = document.querySelector("#volume-demo");
const volumeValue = document.querySelector("#volume-value");

const inputResult = document.querySelector("#input-result");
const changeResult = document.querySelector("#change-result");
const sliderExplanation = document.querySelector("#slider-explanation");

const windowWidth = document.querySelector("#window-width");
const windowHeight = document.querySelector("#window-height");
const resizeResult = document.querySelector("#resize-result");

const codeResult = document.querySelector("#code-result");
const result = document.querySelector("#result");

//* Way 2 - Input Event

volumeInput.addEventListener("input", function (event) {
  const value = event.target.value;

  volumeValue.textContent = `${value}%`;

  inputResult.textContent = `در حال تغییر مقدار: ${value}%`;

  sliderExplanation.textContent =
    "رویداد input با هر تغییر مقدار اسلایدر اجرا می‌شود.";

  codeResult.textContent =
    `volumeInput.addEventListener("input", function (event) {
  const value = event.target.value;
  volumeValue.textContent = value + "%";
});`;

  result.textContent =
    `input اجرا شد؛ مقدار فعلی اسلایدر ${value}% است.`;
});

//* Way 3 - Change Event

volumeInput.addEventListener("change", function (event) {
  const value = event.target.value;

  changeResult.textContent = `مقدار نهایی ثبت شد: ${value}%`;

  sliderExplanation.textContent =
    "رویداد change زمانی اجرا می‌شود که تغییر مقدار ثبت شود؛ در اسلایدر معمولاً با رها کردن آن.";

  codeResult.textContent =
    `volumeInput.addEventListener("change", function (event) {
  const value = event.target.value;
});`;

  result.textContent =
    `change اجرا شد؛ مقدار ${value}% ثبت شده است.`;
});

//* Way 4 - Resize Event

function resizeWindow() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  windowWidth.textContent = `${width}px`;
  windowHeight.textContent = `${height}px`;

  resizeResult.textContent =
    "رویداد resize اجرا شد؛ اندازه پنجره تغییر کرده است.";

  codeResult.textContent =
    `window.addEventListener("resize", resizeWindow);

function resizeWindow() {
  const width = window.innerWidth;
  const height = window.innerHeight;
}`;

  result.textContent =
    `اندازه فعلی پنجره: ${width} × ${height} پیکسل`;
}

window.addEventListener("resize", resizeWindow);

//* Way 5 - Initial Window Size

resizeWindow();

/*
  !NOTE:
  - input fires while the value is being changed.
  - change fires when the value is committed.
  - resize fires when the window dimensions change.
  - window.innerWidth and innerHeight represent the viewport size.
*/