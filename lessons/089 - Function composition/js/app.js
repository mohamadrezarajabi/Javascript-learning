/*
  Function Composition

  Function Composition combines multiple functions
  into one function.

  The output of each function becomes the input
  of the next function.
*/

//* Way 1 - Select Elements

const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");
const todoList = document.querySelector("#todo-list");

const todoCount = document.querySelector("#todo-count");
const emptyState = document.querySelector("#empty-state");

const formMessage = document.querySelector("#form-message");

const stageInput = document.querySelector("#stage-input");
const stageTrim = document.querySelector("#stage-trim");
const stageLowercase = document.querySelector("#stage-lowercase");
const stageGenerate = document.querySelector("#stage-generate");

const flowExplanation = document.querySelector("#flow-explanation");

const levelButtons = document.querySelectorAll(".level-btn");
const levelDescription = document.querySelector("#level-description");

//* Way 2 - Small Functions

function trim(str) {
  return str.trim();
}

function toLowerCase(str) {
  return str.toLowerCase();
}

function generateLi(str) {
  const listItem = document.createElement("li");

  listItem.className = "todo-item";
  listItem.textContent = str;

  return listItem;
}

//* Way 3 - Compose Function

function compose(...functions) {
  return function (value) {
    return functions.reduceRight(function (result, currentFunction) {
      return currentFunction(result);
    }, value);
  };
}

//* Way 4 - Create a Composed Function

const createTodo = compose(generateLi, toLowerCase, trim);

//* Way 5 - Add Todo

function addTodo(event) {
  event.preventDefault();

  const title = todoInput.value;

  // Check if the input contains only spaces.
  if (trim(title) === "") {
    formMessage.textContent = "ابتدا یک متن معتبر وارد کن.";
    todoInput.focus();
    return;
  }

  // Show each transformation in the pipeline.
  const trimmedTitle = trim(title);
  const lowercaseTitle = toLowerCase(trimmedTitle);

  // Run the composed function.
  const todoItem = createTodo(title);

  // Display the result of each function.
  stageInput.textContent = JSON.stringify(title);
  stageTrim.textContent = JSON.stringify(trimmedTitle);
  stageLowercase.textContent = JSON.stringify(lowercaseTitle);

  stageGenerate.textContent = `<li>${todoItem.textContent}</li>`;

  // Add the generated element to the page.
  todoList.append(todoItem);

  // Update the todo list information.
  emptyState.hidden = true;

  const totalTodos = todoList.querySelectorAll(".todo-item").length;

  todoCount.textContent = totalTodos;

  formMessage.textContent =
    "Todo با موفقیت ساخته شد. یک متن دیگر هم امتحان کن.";

  flowExplanation.textContent = `متن "${title}" ابتدا با trim فاصله‌های اضافی ابتدا و انتهایش را حذف کرد. سپس toLowerCase آن را به حروف کوچک تبدیل کرد و در نهایت generateLi یک عنصر li ساخت.`;

  // Clear the input.
  todoInput.value = "";
  todoInput.focus();
}

//* Way 6 - Explanation Levels

const explanations = {
  beginner:
    "Function Composition یعنی چند تابع را به هم وصل کنیم؛ خروجی هر تابع، ورودی تابع بعدی می‌شود. مثل یک خط تولید که متن در هر مرحله تغییر می‌کند.",

  intermediate:
    "تابع createTodo از سه تابع ساخته شده است. ابتدا trim اجرا می‌شود، خروجی آن به toLowerCase می‌رود و نتیجه به generateLi داده می‌شود.",

  professional:
    "compose با reduceRight توابع را از راست به چپ ترکیب می‌کند. createTodo یک تابع جدید برمی‌گرداند. generateLi یک نود جدا از DOM می‌سازد و menu.append تغییر واقعی DOM را انجام می‌دهد.",
};

function changeLevel(event) {
  const selectedButton = event.target.closest(".level-btn");

  if (!selectedButton) return;

  const selectedLevel = selectedButton.dataset.level;

  levelButtons.forEach(function (button) {
    button.classList.remove("active");
  });

  selectedButton.classList.add("active");

  levelDescription.textContent = explanations[selectedLevel];
}

//* Way 7 - Event Listeners

todoForm.addEventListener("submit", addTodo);

levelButtons.forEach(function (button) {
  button.addEventListener("click", changeLevel);
});

/*
  !NOTE:

  - compose combines multiple functions into one.
  - reduceRight executes the functions from right to left.
  - The output of one function becomes the input of the next.
  - Function composition helps organize small reusable functions.
  - menu.append() adds the generated element to the DOM.
*/
