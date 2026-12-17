/*
  Event Delegation and Event Capturing

  Event Delegation -> One parent handles child events.
  Event Capturing -> Events move from parent toward target.
*/

//* Way 1 - Select Elements

const parent = document.querySelector("#parent");

const selected = document.querySelector("#selected");
const result = document.querySelector("#result");
const codeResult = document.querySelector("#code-result");

//* Way 2 - Event Capturing

parent.addEventListener("click", function (event) {

  if (event.target.tagName === "BUTTON") {

    selected.textContent = event.target.textContent;

    result.textContent =
      `${event.target.textContent} توسط والد شناسایی شد.`;

    codeResult.textContent =
`parent.addEventListener("click", function (event) {
  if (event.target.tagName === "BUTTON") {
    // Handle the clicked button
  }
}, true);`;

  }

}, true);

/*
  !NOTE:
  - Only the parent has an event listener.
  - event.target identifies the clicked child.
  - true enables the capturing phase.
*/