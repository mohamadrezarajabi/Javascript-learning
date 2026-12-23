const inputName = document.querySelector(".input-group input[type='text']");
const inputEmail = document.querySelector(".input-group input[type='email']");
const inputSubject = document.querySelector(".contact-us > input[type='text']");
const btnSubmit = document.querySelector(".contact-us button");
const textarea = document.querySelector("textarea");
const form = document.querySelector("form");

const messages = [];

function validateForm() {
  const name = inputName.value.trim();
  const email = inputEmail.value.trim();
  const subject = inputSubject.value.trim();
  const message = textarea.value.trim();

  const isValid =
    name &&
    email.endsWith("@gmail.com") &&
    email.length >= 14 &&
    subject &&
    message.length >= 10;

  btnSubmit.disabled = !isValid;

  return isValid;
}

form.addEventListener("input", validateForm);
form.addEventListener("submit", (eve) => {
  eve.preventDefault();

  if (!validateForm()) return;

  messages.push({
    name: inputName.value.trim(),
    email: inputEmail.value.trim(),
    subject: inputSubject.value.trim(),
    message: textarea.value.trim(),
  });

  alert("Message successful");
});
