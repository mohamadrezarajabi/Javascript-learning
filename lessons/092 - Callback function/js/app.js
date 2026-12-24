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

// Display all numbers
numbersContainer.innerHTML = numbers
  .map((number) => `<span class="number">${number}</span>`)
  .join("");

filterBtn.addEventListener("click", () => {
  const evenNumbers = numbers.filter(filterEvenNumbers);

  numbersContainer.innerHTML = evenNumbers
    .map((number) => `<span class="number even">${number}</span>`)
    .join("");

  filterResult.textContent = `اعداد زوج: ${evenNumbers.join(", ")}`;
});

//* Example 3: Custom Callback

let isLogin = true;

const loggerResult = document.querySelector("#loggerResult");
const loginBtn = document.querySelector("#loginBtn");

const logger1 = (cb) => {
  if (isLogin) {
    cb();
  }

  loggerResult.innerHTML += "<div>[Logger 1]</div>";
};

const logger2 = () => {
  loggerResult.innerHTML += "<div>[Logger 2]</div>";
};

loginBtn.addEventListener("click", () => {
  loggerResult.innerHTML = "";

  logger1(logger2);
});
