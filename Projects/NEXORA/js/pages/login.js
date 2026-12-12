document.addEventListener("DOMContentLoaded", function () {
  const form = document.querySelector("#loginForm");
  if (!form) return;
  const error = document.querySelector("#loginError");
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!window.Nexora?.validateForm(form)) {
      error.textContent = "لطفاً نام کاربری و رمز عبور را کامل وارد کنید.";
      return;
    }
    error.textContent = "اتصال به سرویس ورود هنوز پیکربندی نشده است.";
    window.Nexora?.toast?.("سرویس ورود هنوز متصل نشده است.", "warning");
  });
  form.querySelector("[data-action='forgot-password']")?.addEventListener("click", function (event) {
    event.preventDefault();
    window.Nexora?.toast?.("بازیابی رمز عبور هنوز پیکربندی نشده است.", "info");
  });
});
