(function () {
  window.Nexora = window.Nexora || {};
  window.Nexora.toast = function (message, type = "info") {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.append(container);
    }
    const toast = document.createElement("div");
    toast.className = "toast toast-" + type;
    toast.textContent = String(message);
    container.append(toast);
    window.setTimeout(() => toast.remove(), 3500);
  };
})();
