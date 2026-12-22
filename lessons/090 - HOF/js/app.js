/*
  Higher-Order Functions (HOF)

  A Higher-Order Function is a function that:
  1. Accepts another function as an argument.
  2. Returns another function.

  Examples:
  - Array methods with callbacks.
  - addBook() with successAddFn.
  - double() returning another function.
*/

//* Way 1 - Select Elements

const levelButtons = document.querySelectorAll(".level-btn");
const levelDescription = document.querySelector("#level-description");

const conditionSelect = document.querySelector("#condition-select");
const methodButtons = document.querySelectorAll(".method-btn");

const methodTitle = document.querySelector("#method-title");
const methodResult = document.querySelector("#method-result");
const callbackCount = document.querySelector("#callback-count");
const methodExplanation = document.querySelector("#method-explanation");
const arrayCode = document.querySelector("#array-code");

const bookForm = document.querySelector("#book-form");
const bookTitle = document.querySelector("#book-title");
const bookAuthor = document.querySelector("#book-author");
const bookMessage = document.querySelector("#book-message");
const bookList = document.querySelector("#book-list");
const bookCount = document.querySelector("#book-count");
const bookCode = document.querySelector("#book-code");
const callbackExplanation = document.querySelector("#callback-explanation");

const doubleInput = document.querySelector("#double-input");
const runDoubleBtn = document.querySelector("#run-double");
const doubleResult = document.querySelector("#double-result");
const returnedType = document.querySelector("#returned-type");
const innerResult = document.querySelector("#inner-result");
const doubleCode = document.querySelector("#double-code");
const returnExplanation = document.querySelector("#return-explanation");

//* Way 2 - Array Data

const numbers = [12, 31, 42, 89, 56, 73];

let selectedMethod = "forEach";

//* Way 3 - Callback Conditions

function checkNumber(number) {
  const condition = conditionSelect.value;

  if (condition === "greater") {
    return number > 50;
  }

  if (condition === "even") {
    return number % 2 === 0;
  }

  return number > 30;
}

//* Way 4 - Array Method Examples

const methodDetails = {
  forEach: {
    title: "نتیجه forEach()",
    explanation:
      "forEach برای هر عضو آرایه Callback را اجرا می‌کند. این متد آرایه جدیدی برنمی‌گرداند؛ مقدار برگشتی آن undefined است.",
  },

  find: {
    title: "نتیجه find()",
    explanation:
      "find از ابتدا آرایه را بررسی می‌کند و اولین عضوی را برمی‌گرداند که شرط Callback را درست کند.",
  },

  some: {
    title: "نتیجه some()",
    explanation:
      "some بررسی می‌کند که آیا حداقل یک عضو شرط Callback را دارد یا نه. نتیجه فقط true یا false است.",
  },

  filter: {
    title: "نتیجه filter()",
    explanation:
      "filter تمام اعضایی را که شرط Callback را دارند، داخل یک آرایه جدید قرار می‌دهد.",
  },

  every: {
    title: "نتیجه every()",
    explanation:
      "every بررسی می‌کند که آیا تمام اعضای آرایه شرط Callback را دارند یا نه.",
  },

  fill: {
    title: "نتیجه fill()",
    explanation:
      "fill یک مقدار ثابت را در بخش مشخصی از آرایه قرار می‌دهد. این متد Callback نمی‌گیرد و آرایه را تغییر می‌دهد.",
  },
};

//* Way 5 - Show Array Results

function displayArrayResult(values) {
  methodResult.replaceChildren();

  if (values.length === 0) {
    const message = document.createElement("span");
    message.className = "result-placeholder";
    message.textContent = "هیچ نتیجه‌ای پیدا نشد.";
    methodResult.append(message);
    return;
  }

  values.forEach(function (value) {
    const chip = document.createElement("span");

    chip.className = "result-chip";
    chip.textContent = value;

    methodResult.append(chip);
  });
}

//* Way 6 - Run Selected Array Method

function runArrayMethod(method) {
  selectedMethod = method;

  methodButtons.forEach(function (button) {
    button.classList.toggle("active", button.dataset.method === method);
  });

  const condition = conditionSelect.value;
  let executions = 0;
  let code = "";
  let explanation = methodDetails[method].explanation;

  methodTitle.textContent = methodDetails[method].title;

  if (method === "forEach") {
    const processedNumbers = [];

    numbers.forEach(function (number) {
      executions++;

      if (checkNumber(number)) {
        processedNumbers.push(`${number} ✓`);
      } else {
        processedNumbers.push(`${number}`);
      }
    });

    displayArrayResult(processedNumbers);

    callbackCount.textContent = executions;

    code = `numbers.forEach(function (number) {
  if (checkNumber(number)) {
    // This number matches the condition
  }
});`;

    explanation += " در این آزمایش Callback برای هر ۶ عضو اجرا شد.";
  } else if (method === "find") {
    const foundNumber = numbers.find(function (number) {
      executions++;
      return checkNumber(number);
    });

    displayArrayResult(foundNumber === undefined ? [] : [foundNumber]);

    callbackCount.textContent = executions;

    code = `numbers.find(function (number) {
  return checkNumber(number);
});`;

    explanation +=
      foundNumber === undefined
        ? " هیچ عضوی با این شرط پیدا نشد."
        : ` اولین عضو پیدا شده ${foundNumber} است.`;
  } else if (method === "some") {
    const hasMatch = numbers.some(function (number) {
      executions++;
      return checkNumber(number);
    });

    methodResult.replaceChildren();

    const output = document.createElement("strong");
    output.className = "boolean-result";
    output.textContent = String(hasMatch);

    methodResult.append(output);

    callbackCount.textContent = executions;

    code = `numbers.some(function (number) {
  return checkNumber(number);
});`;

    explanation += hasMatch
      ? " حداقل یک عضو شرط را دارد."
      : " هیچ عضوی شرط را ندارد.";
  } else if (method === "filter") {
    const filteredNumbers = numbers.filter(function (number) {
      executions++;
      return checkNumber(number);
    });

    displayArrayResult(filteredNumbers);

    callbackCount.textContent = executions;

    code = `numbers.filter(function (number) {
  return checkNumber(number);
});`;

    explanation += ` تعداد اعضای انتخاب‌شده: ${filteredNumbers.length}.`;
  } else if (method === "every") {
    const allMatch = numbers.every(function (number) {
      executions++;
      return checkNumber(number);
    });

    methodResult.replaceChildren();

    const output = document.createElement("strong");
    output.className = "boolean-result";
    output.textContent = String(allMatch);

    methodResult.append(output);

    callbackCount.textContent = executions;

    code = `numbers.every(function (number) {
  return checkNumber(number);
});`;

    explanation += allMatch
      ? " تمام اعضا شرط را دارند."
      : " حداقل یک عضو شرط را ندارد.";
  } else if (method === "fill") {
    const copiedNumbers = numbers.slice();

    copiedNumbers.fill(0);

    displayArrayResult(copiedNumbers);

    callbackCount.textContent = "0";

    code = `const copiedNumbers = numbers.slice();

copiedNumbers.fill(0);

// No callback is passed to fill().`;

    explanation =
      "در این مثال یک کپی از آرایه ساخته شد و مقدار تمام اعضای کپی با صفر جایگزین شد. fill تابع دیگری دریافت نکرد، پس HOF نیست.";
  }

  arrayCode.textContent = code;
  methodExplanation.textContent = explanation;
}

//* Way 7 - Handle Array Method Buttons

methodButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    runArrayMethod(button.dataset.method);
  });
});

conditionSelect.addEventListener("change", function () {
  runArrayMethod(selectedMethod);
});

//* Way 8 - Book Data

const books = [];

//* Way 9 - Higher-Order Function with Callback

function addBook(title, author, successAddFn) {
  if (title && author) {
    const newBook = {
      title: title,
      author: author,
    };

    books.push(newBook);

    successAddFn(newBook);

    return true;
  }

  return false;
}

//* Way 10 - Add Book to the Interface

function displayBook(book) {
  const listItem = document.createElement("li");
  const title = document.createElement("strong");
  const author = document.createElement("span");

  listItem.className = "book-item";

  title.textContent = book.title;
  author.textContent = `نویسنده: ${book.author}`;

  listItem.append(title, author);
  bookList.append(listItem);
}

function handleBookSubmit(event) {
  event.preventDefault();

  const title = bookTitle.value.trim();
  const author = bookAuthor.value.trim();

  if (!title || !author) {
    bookMessage.textContent = "لطفاً عنوان کتاب و نام نویسنده را وارد کن.";

    return;
  }

  // Pass a callback to addBook().
  const isAdded = addBook(title, author, function (newBook) {
    // This callback runs after the book is added.
    displayBook(newBook);

    bookMessage.textContent = `کتاب «${newBook.title}» با موفقیت اضافه شد.`;

    callbackExplanation.textContent = `پس از اضافه شدن کتاب به آرایه books، تابع successAddFn اجرا شد و کتاب «${newBook.title}» را به صفحه اضافه کرد.`;

    bookCode.textContent = `addBook("${title}", "${author}", function (newBook) {
  displayBook(newBook);

  bookMessage.textContent =
    "Book added successfully";
});`;
  });

  if (isAdded) {
    bookCount.textContent = books.length;
    bookForm.reset();
  }
}

//* Way 11 - Function Returning a Function

function double(number) {
  const doubled = number * 2;

  return function () {
    return `Output function: ${doubled}`;
  };
}

//* Way 12 - Run Returned Function

function runDouble() {
  const value = doubleInput.value.trim();

  if (value === "" || !Number.isFinite(Number(value))) {
    doubleResult.textContent = "—";
    returnedType.textContent = "—";
    innerResult.textContent = "عدد معتبر وارد کن.";
    return;
  }

  const number = Number(value);

  // Call the outer function.
  const returnedFunction = double(number);

  // Check what the outer function returned.
  const type = typeof returnedFunction;

  // Call the returned function.
  const output = returnedFunction();

  doubleResult.textContent = number * 2;
  returnedType.textContent = type;
  innerResult.textContent = output;

  doubleCode.textContent = `function double(number) {
  const doubled = number * 2;

  return function () {
    return \`Output function: \${doubled}\`;
  };
}

const returnedFunction = double(${number});

returnedFunction();`;

  returnExplanation.textContent = `double(${number}) یک تابع دیگر برگرداند. نوع خروجی تابع بیرونی "${type}" است؛ با اجرای آن تابع، نتیجه "${output}" به دست آمد.`;
}

//* Way 13 - Explanation Levels

const levelDetails = {
  beginner:
    "HOF یعنی تابعی که می‌تواند یک تابع دیگر را دریافت کند یا برگرداند. مثل forEach که یک Callback می‌گیرد و addBook که بعد از اضافه کردن کتاب، تابع موفقیت را اجرا می‌کند.",

  intermediate:
    "در Array Methods، تابع Callback برای بررسی یا پردازش اعضای آرایه استفاده می‌شود. در addBook تابع successAddFn به‌عنوان آرگومان دریافت و در زمان مناسب اجرا می‌شود. تابع double هم یک تابع جدید برمی‌گرداند.",

  professional:
    "در JavaScript، توابع First-Class Values هستند؛ بنابراین می‌توان آن‌ها را به‌عنوان آرگومان ارسال کرد، از یک تابع برگرداند و در متغیر ذخیره کرد. Higher-Order Function از این ویژگی برای abstraction و composition استفاده می‌کند. همچنین بعضی متدها مانند find و some با پیدا کردن نتیجه می‌توانند زودتر متوقف شوند.",
};

function changeLevel(event) {
  const selectedButton = event.target.closest(".level-btn");

  if (!selectedButton) return;

  const selectedLevel = selectedButton.dataset.level;

  levelButtons.forEach(function (button) {
    button.classList.remove("active");
  });

  selectedButton.classList.add("active");

  levelDescription.textContent = levelDetails[selectedLevel];
}

//* Way 14 - Event Listeners

bookForm.addEventListener("submit", handleBookSubmit);

runDoubleBtn.addEventListener("click", runDouble);

levelButtons.forEach(function (button) {
  button.addEventListener("click", changeLevel);
});

//* Way 15 - Initial State

runArrayMethod("forEach");

/*
  !NOTE:

  - A Higher-Order Function accepts or returns a function.
  - Callback functions can be passed as arguments.
  - Array methods such as forEach, find, some, filter,
    and every accept callback functions.
  - fill() does not accept a callback.
  - addBook() receives and executes a callback.
  - double() returns another function.
  - Event listeners also receive callback functions.
*/
