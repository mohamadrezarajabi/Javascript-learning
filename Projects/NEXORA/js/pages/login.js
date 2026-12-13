const warUsername = document.querySelector(".warning-Username");
const username = document.querySelector("#username");

const warPassword = document.querySelector(".warning-password");
const password = document.querySelector("#password");

const loginSubmit = document.querySelector(".login-submit");
const loginForm = document.querySelector(".login-form");

let usernameStatus = false;
let passwordStatus = false;

function checkFormStatus() {
  loginSubmit.disabled = !(usernameStatus && passwordStatus);
}

function checkFromUser() {
  const user = JSON.parse(localStorage.getItem("user")) || {};

  if (
    user.username === username.value.trim() &&
    user.password === password.value.trim()
  ) {
    return user.name;
  }

  return false;
}

username.addEventListener("input", function () {
  const usernameValue = username.value.trim();

  if (usernameValue === "") {
    warUsername.textContent = "لطفاً نام کاربری خود را وارد کنید.";
    usernameStatus = false;
  } else if (!isNaN(usernameValue)) {
    warUsername.textContent = "نام کاربری نمی‌تواند فقط شامل عدد باشد.";
    usernameStatus = false;
  } else if (usernameValue.length < username.minLength) {
    warUsername.textContent = `نام کاربری باید حداقل ${username.minLength} کاراکتر باشد.`;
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

password.addEventListener("input", function () {
  const passwordValue = password.value.trim();

  if (passwordValue === "") {
    warPassword.textContent = "لطفاً رمز عبور خود را وارد کنید.";
    passwordStatus = false;
  } else if (passwordValue.length < password.minLength) {
    warPassword.textContent = `رمز عبور باید حداقل ${password.minLength} کاراکتر باشد.`;
    passwordStatus = false;
  } else if (!/[A-Z]/.test(passwordValue)) {
    warPassword.textContent =
      "رمز عبور باید حداقل یک حرف بزرگ انگلیسی داشته باشد.";
    passwordStatus = false;
  } else if (!/[a-z]/.test(passwordValue)) {
    warPassword.textContent =
      "رمز عبور باید حداقل یک حرف کوچک انگلیسی داشته باشد.";
    passwordStatus = false;
  } else if (!/[0-9]/.test(passwordValue)) {
    warPassword.textContent = "رمز عبور باید حداقل یک عدد داشته باشد.";
    passwordStatus = false;
  } else {
    warPassword.textContent = "";
    passwordStatus = true;
  }

  if (!passwordStatus) {
    password.classList.add("border-danger");
    warPassword.classList.remove("hidden");
  } else {
    password.classList.remove("border-danger");
    warPassword.classList.add("hidden");
  }

  checkFormStatus();
});

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  checkFormStatus();

  if (!usernameStatus || !passwordStatus) return;

  const modal = document.querySelector(".modal-login__overllay");
  const progressOvellay = document.querySelector(".progress-overllay");
  const progressBar = document.querySelector(".progress-bar-modal");
  const statusLogin = document.querySelector(".status-login");
  const statusTransfer = document.querySelector(".status-transfer");
  const statusUser = document.querySelector(".status-user");
  const circle = document.querySelector(".circle");
  const welcomeModal = document.querySelector(".welcome-modal");
  const welcomeName = document.querySelector(".welcome-modal .name");

  function addORremove(action) {
    statusUser.classList[action]("wrong");
    circle.classList[action]("wrong");
    progressOvellay.classList[action]("wrong");
    progressBar.classList[action]("wrong");
    welcomeModal.classList[action]("wrong");
  }

  const userName = checkFromUser();

  modal.classList.remove("hidden");
  progressBar.style.width = "0%";

  let progress = 0;

  if (!userName) {
    addORremove("add");

    statusLogin.textContent = "ورود ناموفق بود";
    statusTransfer.textContent = "حساب کاربری پیدا نشد.";

    welcomeName.textContent = "";
    welcomeModal.lastChild.textContent = "چند دقیقه دیگر تلاش کنید";
    statusUser.classList.remove("hidden");
  } else {
    addORremove("remove");

    statusLogin.textContent = "ورود موفقیت‌آمیز بود";
    statusTransfer.textContent = "در حال انتقال به داشبورد...";

    welcomeName.textContent = userName;
    welcomeModal.lastChild.textContent = "، خوش برگشتی!";
    statusUser.classList.remove("hidden");
  }

  const interval = setInterval(() => {
    progress += 1;
    progressBar.style.width = `${progress}%`;

    if (progress >= 100) {
      clearInterval(interval);

      if (userName) {
        location.href = "./pages/dashboard.html";
      } else {
        modal.classList.add("hidden");

        password.value = "";
        passwordStatus = false;

        password.classList.remove("border-danger");
        warPassword.classList.add("hidden");

        checkFormStatus();
        progressBar.style.width = "0%";
      }
    }
  }, 40);
});
