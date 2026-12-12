const warFullname = document.querySelector("#fullnameError");
const fullname = document.querySelector("#fullname");

const warPassword = document.querySelector("#passwordError");
const newPassword = document.querySelector("#newPassword");

const warConfirm = document.querySelector("#confirmError");
const confirmPassword = document.querySelector("#confirmPassword");

const resetButton = document.querySelector("#resetButton");
const resetPasswordForm = document.querySelector("#resetPasswordForm");

const warUsername = document.querySelector("#usernameError");
const username = document.querySelector("#username");

let fullnameStatus = false;
let passwordStatus = false;
let confirmStatus = false;
let usernameStatus = false;

let user = JSON.parse(localStorage.getItem("user")) || {};

function checkFormStatus() {
  if (usernameStatus && fullnameStatus && passwordStatus && confirmStatus) {
    resetButton.disabled = false;
  } else {
    resetButton.disabled = true;
  }
}

fullname.addEventListener("input", function () {
  const fullnameValue = fullname.value.trim();

  if (fullnameValue === "") {
    warFullname.textContent = "لطفاً نام و نام خانوادگی خود را وارد کنید.";
    fullnameStatus = false;
  } else if (!/^[\p{L}]+(?:[\s‌-][\p{L}]+)+$/u.test(fullnameValue)) {
    warFullname.textContent = "نام و نام خانوادگی واردشده معتبر نیست.";
    fullnameStatus = false;
  } else {
    warFullname.textContent = "";
    fullnameStatus = true;
  }

  if (!fullnameStatus) {
    fullname.classList.add("border-danger");
    warFullname.classList.remove("hidden");
  } else {
    fullname.classList.remove("border-danger");
    warFullname.classList.add("hidden");
  }

  checkFormStatus();
});

username.addEventListener("input", function () {
  const usernameValue = username.value.trim();

  if (usernameValue === "") {
    warUsername.textContent = "لطفاً نام کاربری خود را وارد کنید.";
    usernameStatus = false;
  } else if (!/^[a-zA-Z0-9_]{3,20}$/.test(usernameValue)) {
    warUsername.textContent =
      "نام کاربری باید ۳ تا ۲۰ کاراکتر و شامل حروف انگلیسی، عدد یا _ باشد.";
    usernameStatus = false;
  } else {
    warUsername.textContent = "";
    usernameStatus = true;
  }

  if (!usernameStatus) {
    username.classList.add("border-danger");
    warUsername.classList.remove("hidden");
  } else {
    username.classList.remove("border-danger");
    warUsername.classList.add("hidden");
  }

  checkFormStatus();
});

newPassword.addEventListener("input", function () {
  const passwordValue = newPassword.value;

  if (passwordValue === "") {
    warPassword.textContent = "لطفاً رمز عبور جدید را وارد کنید.";
    passwordStatus = false;
  } else if (passwordValue.length < 8) {
    warPassword.textContent = "رمز عبور باید حداقل ۸ کاراکتر باشد.";
    passwordStatus = false;
  } else if (!/[A-Z]/.test(passwordValue)) {
    warPassword.textContent =
      "رمز عبور باید حداقل یک حرف بزرگ انگلیسی داشته باشد.";
    passwordStatus = false;
  } else if (!/[a-z]/.test(passwordValue)) {
    warPassword.textContent =
      "رمز عبور باید حداقل یک حرف کوچک انگلیسی داشته باشد.";
    passwordStatus = false;
  } else if (user.password === passwordValue) {
    warPassword.textContent = "رمز عبور تکراری میباشد";
    passwordStatus = false;
  } else if (!/[0-9]/.test(passwordValue)) {
    warPassword.textContent = "رمز عبور باید حداقل یک عدد داشته باشد.";
    passwordStatus = false;
  } else {
    warPassword.textContent = "";
    passwordStatus = true;
  }

  if (!passwordStatus) {
    newPassword.classList.add("border-danger");
    warPassword.classList.remove("hidden");
  } else {
    newPassword.classList.remove("border-danger");
    warPassword.classList.add("hidden");
  }

  confirmPassword.dispatchEvent(new Event("input"));

  checkFormStatus();
});

confirmPassword.addEventListener("input", function () {
  const confirmValue = confirmPassword.value;

  if (confirmValue === "") {
    warConfirm.textContent = "لطفاً تکرار رمز عبور را وارد کنید.";
    confirmStatus = false;
  } else if (confirmValue !== newPassword.value) {
    warConfirm.textContent = "رمزهای عبور با یکدیگر مطابقت ندارند.";
    confirmStatus = false;
  } else {
    warConfirm.textContent = "";
    confirmStatus = true;
  }

  if (!confirmStatus) {
    confirmPassword.classList.add("border-danger");
    warConfirm.classList.remove("hidden");
  } else {
    confirmPassword.classList.remove("border-danger");
    warConfirm.classList.add("hidden");
  }

  checkFormStatus();
});

resetPasswordForm.addEventListener("submit", function (event) {
  event.preventDefault();

  checkFormStatus();

  if (fullnameStatus && passwordStatus && confirmStatus && usernameStatus) {
    localStorage.setItem(
      "user",
      JSON.stringify({
        name: fullname.value.trim(),
        username: username.value.trim(),
        password: newPassword.value.trim(),
      }),
    );
    window.location.href = "../login.html";
  }
});
