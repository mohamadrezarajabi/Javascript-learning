"use strict";

//* Example 1: Event Listener

const clickBtn = document.querySelector("#clickBtn");
const clickResult = document.querySelector("#clickResult");

const clickHandler = () => {
  clickResult.textContent = "کلیک انجام شد؛ Callback اجرا شد.";
};

clickBtn.addEventListener("click", clickHandler);

//* Example 2: Array Method

const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const numbersContainer = document.querySelector("#numbers");
const filterBtn = document.querySelector("#filterBtn");
const resetNumbersBtn = document.querySelector("#resetNumbersBtn");
const filterResult = document.querySelector("#filterResult");

const filterEvenNumbers = (number) => number % 2 === 0;

const renderNumbers = (items, isFiltered = false) => {
  numbersContainer.replaceChildren();
  items.forEach((number) => {
    const numberElement = document.createElement("span");
    numberElement.className = isFiltered ? "number even" : "number";
    numberElement.textContent = number;
    numbersContainer.append(numberElement);
  });
};

renderNumbers(numbers);

filterBtn.addEventListener("click", () => {
  const evenNumbers = numbers.filter(filterEvenNumbers);
  renderNumbers(evenNumbers, true);
  filterResult.textContent = "اعداد زوج: " + evenNumbers.join(", ");
});

resetNumbersBtn.addEventListener("click", () => {
  renderNumbers(numbers);
  filterResult.textContent = "آرایه به حالت اولیه برگشت.";
});

//* Example 3: Custom Callback

const isLogin = true;
const loginBtn = document.querySelector("#loginBtn");
const loggerResult = document.querySelector("#loggerResult");

const addLog = (message) => {
  const logElement = document.createElement("span");
  logElement.className = "console-line";
  logElement.textContent = message;
  loggerResult.append(logElement);
};

const logger1 = (callback) => {
  if (isLogin) callback();
  addLog("[Logger 1]");
};

const logger2 = () => addLog("[Logger 2]");

loginBtn.addEventListener("click", () => {
  loggerResult.replaceChildren();
  logger1(logger2);
});

//* Example 4: Synchronous and Asynchronous Execution

const nonBlockingBtn = document.querySelector("#nonBlockingBtn");
const nonBlockingOutput = document.querySelector("#nonBlockingOutput");
const nonBlockingStatus = document.querySelector("#nonBlockingStatus");
const sequentialBtn = document.querySelector("#sequentialBtn");
const sequentialOutput = document.querySelector("#sequentialOutput");
const sequentialStatus = document.querySelector("#sequentialStatus");

const firstLogs = (writeLog) => {
  writeLog("Log 1");
  writeLog("Log 2");
};

const lastLogs = (writeLog) => {
  writeLog("Log 4");
  writeLog("Log 5");
};

const middleLogs = (writeLog, callback) => {
  setTimeout(() => {
    writeLog("Log 3");
    if (callback) callback();
  }, 3000);
};

const createLogger = (container) => (message) => {
  const logElement = document.createElement("span");
  logElement.className = "console-line";
  logElement.textContent = message;
  container.append(logElement);
};

const setRunningState = (button, status, isRunning, message) => {
  button.disabled = isRunning;
  status.textContent = message;
};

const clearOutput = (container) => container.replaceChildren();

// Experiment A: Log 4 and Log 5 run before the delayed Log 3.
nonBlockingBtn.addEventListener("click", () => {
  clearOutput(nonBlockingOutput);
  const writeLog = createLogger(nonBlockingOutput);
  setRunningState(nonBlockingBtn, nonBlockingStatus, true, "تایمر Log 3 شروع شد؛ اجرای کد ادامه پیدا می‌کند...");
  firstLogs(writeLog);
  middleLogs(writeLog, () => {
    setRunningState(nonBlockingBtn, nonBlockingStatus, false, "تمام شد؛ Log 3 بعد از حدود سه ثانیه اجرا شد.");
  });
  lastLogs(writeLog);
});

// Experiment B: Log 4 and Log 5 are called from the callback.
sequentialBtn.addEventListener("click", () => {
  clearOutput(sequentialOutput);
  const writeLog = createLogger(sequentialOutput);
  setRunningState(sequentialBtn, sequentialStatus, true, "Log 1 و 2 اجرا شدند؛ منتظر اجرای Callback می‌مانیم...");
  firstLogs(writeLog);
  middleLogs(writeLog, () => {
    lastLogs(writeLog);
    setRunningState(sequentialBtn, sequentialStatus, false, "تمام شد؛ Log 4 و 5 بعد از Log 3 اجرا شدند.");
  });
});

//* Example 5: Check Understanding

const quizOptions = document.querySelectorAll(".quiz-option");
const quizResult = document.querySelector("#quizResult");

quizOptions.forEach((option) => {
  option.addEventListener("click", () => {
    quizOptions.forEach((item) => item.classList.remove("correct", "wrong"));
    const isCorrect = option.dataset.answer === "correct";
    option.classList.add(isCorrect ? "correct" : "wrong");
    quizResult.textContent = isCorrect
      ? "درست است! Callback می‌تواند هم‌زمان یا غیرهم‌زمان اجرا شود."
      : "این پاسخ درست نیست. به مثال filter و setTimeout دوباره توجه کن.";
  });
});
