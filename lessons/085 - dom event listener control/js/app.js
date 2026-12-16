/*
  JavaScript Events:
  removeEventListener and once

  removeEventListener -> Removes an event listener.
  once: true           -> Runs an event listener only once.
*/

//* Way 1 - removeEventListener

const removeBtn = document.querySelector("#remove-btn");
const removeResult = document.querySelector("#remove-result");

function clickHandler() {
  removeResult.textContent = "رویداد اجرا شد و سپس حذف شد!";

  removeBtn.removeEventListener("click", clickHandler);
}

removeBtn.addEventListener("click", clickHandler);

//* Way 2 - once: true

const onceBtn = document.querySelector("#once-btn");
const onceResult = document.querySelector("#once-result");

onceBtn.addEventListener(
  "click",
  function () {
    onceResult.textContent = "این رویداد فقط یک بار اجرا شد!";
  },
  {
    once: true,
  },
);

//* Way 3 - Timed Click Game

const gameBtn = document.querySelector("#game-btn");
const timer = document.querySelector("#timer");
const score = document.querySelector("#score");

let timeLeft = 10;
let clicks = 0;

// Count button clicks
gameBtn.addEventListener("click", function () {
  clicks++;
  score.textContent = `تعداد کلیک: ${clicks}`;
});

// Start countdown
const countdown = setInterval(function () {
  timeLeft--;
  timer.textContent = timeLeft;

  if (timeLeft === 0) {
    clearInterval(countdown);

    gameBtn.disabled = true;
    gameBtn.textContent = "زمان تمام شد!";
  }
}, 1000);

/*
  !NOTE:
  - removeEventListener removes a specific event listener.
  - once: true automatically removes the listener after its first execution.
  - clearInterval stops the countdown.
  - disabled prevents further button clicks.
*/
