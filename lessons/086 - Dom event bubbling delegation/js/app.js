/*
  Event Bubbling

  Event Bubbling -> Events move from child to parent.
  stopPropagation -> Stops event propagation.
*/

//* Way 1 - Select Elements

const boxes = document.querySelectorAll(".event-demo .box");

const clickedElement = document.querySelector("#clicked-element");
const eventPath = document.querySelector("#event-path");
const codeResult = document.querySelector("#code-result");

//* Way 2 - Add Click Events

boxes.forEach(function (box) {

  box.addEventListener("click", function (event) {

    event.stopPropagation(); //* Prevent Bubbling

    // Reset previous selection
    boxes.forEach(function (item) {
      item.classList.remove("active");
    });
    console.log(box);
    

    // Highlight clicked element
    event.target.classList.add("active");

    const name = event.target.dataset.name;

    clickedElement.textContent = `${name} انتخاب شد`;

    eventPath.textContent =
      `رویداد روی ${name} اجرا شد و به والدها منتقل نشد.`;

    codeResult.textContent =
`box.addEventListener("click", function (event) {
  event.stopPropagation();

  event.target.style.backgroundColor = "green";
});`;

  });

});

/*
  !NOTE:
  - Each div has its own event listener.
  - event.target identifies the clicked element.
  - stopPropagation prevents bubbling to parent elements.
  - Remove stopPropagation to observe Event Bubbling.
*/