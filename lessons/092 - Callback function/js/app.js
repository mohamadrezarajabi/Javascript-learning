"use strict";

//* Example 1: Event Listener

const clickBtn = document.querySelector("#clickBtn");
const clickResult = document.querySelector("#clickResult");

const clickHandler = () => {
  clickResult.textContent = "کلیک انجام شد! تابع Callback اجرا شد.";
};

clickBtn.addEventListener("click", clickHandler);

//* Example 2: Array Method

const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const numbersContainer = document.querySelector("#numbers");
const filterBtn = document.querySelector("#filterBtn");
const filterResult = document.querySelector("#filterResult");

const filterEvenNumbers = (number) => number % 2 === 0;

const renderNumbers = (items, className = "") => {
  numbersContainer.replaceChildren();

  items.forEach((number) => {
    const numberElement = document.createElement("span");
    numberElement.className = `number ${className}`.trim();
    numberElement.textContent = number;
    numbersContainer.append(numberElement);
  });
};

renderNumbers(numbers);

filterBtn.addEventListener("click", () => {
  const evenNumbers = numbers.filter(filterEvenNumbers);

  renderNumbers(evenNumbers, "even");
  filterResult.textContent = `اعداد زوج: ${evenNumbers.join(", ")}`;
});

//* Example 3: Custom Callback

const isLogin = true;

const loggerResult = document.querySelector("#loggerResult");
const loginBtn = document.querySelector("#loginBtn");

const addLog = (message) => {
  const logElement = document.createElement("div");
  logElement.textContent = message;
  loggerResult.append(logElement);
};

const logger1 = (cb) => {
  if (isLogin) {
    cb();
  }

  addLog("[Logger 1]");
};

const logger2 = () => {
  addLog("[Logger 2]");
};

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

    if (callback) {
      callback();
    }
  }, 3000);
};

const createLogger = (container) => (message) => {
  const logElement = document.createElement("span");
  logElement.className = "console-line";
  logElement.textContent = message;
  container.append(logElement);
};

const setExperimentState = (button, status, isRunning, message) => {
  button.disabled = isRunning;
  status.textContent = message;
};

nonBlockingBtn.addEventListener("click", () => {
  nonBlockingOutput.replaceChildren();

  const writeLog = createLogger(nonBlockingOutput);

  setExperimentState(
    nonBlockingBtn,
    nonBlockingStatus,
    true,
    "تایمر شروع شد؛ برنامه منتظر نمی‌ماند..."
  );

  firstLogs(writeLog);
  middleLogs(writeLog);
  lastLogs(writeLog);

  setTimeout(() => {
    setExperimentState(
      nonBlockingBtn,
      nonBlockingStatus,
      false,
      "آزمایش تمام شد: Log 3 بعد از حدود ۳ ثانیه اجرا شد."
    );
  }, 3100);
});

sequentialBtn.addEventListener("click", () => {
  sequentialOutput.replaceChildren();

  const writeLog = createLogger(sequentialOutput);

  setExperimentState(
    sequentialBtn,
    sequentialStatus,
    true,
    "ابتدا Log 1 و Log 2؛ سپس منتظر Callback می‌مانیم..."
  );

  firstLogs(writeLog);

  middleLogs(writeLog, () => {
    lastLogs(writeLog);

    setExperimentState(
      sequentialBtn,
      sequentialStatus,
      false,
      "آزمایش تمام شد: Log 4 و Log 5 پس از Log 3 اجرا شدند."
    );
  });
});
