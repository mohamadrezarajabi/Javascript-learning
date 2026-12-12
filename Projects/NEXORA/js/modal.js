(function () {
  window.Nexora = window.Nexora || {};
  window.Nexora.openModal = function (modal) {
    const element = typeof modal === "string" ? document.querySelector(modal) : modal;
    if (!element) return;
    element.classList.add("is-open");
    element.setAttribute("aria-hidden", "false");
  };
  window.Nexora.closeModal = function (modal) {
    const element = typeof modal === "string" ? document.querySelector(modal) : modal;
    if (!element) return;
    element.classList.remove("is-open");
    element.setAttribute("aria-hidden", "true");
  };
  document.addEventListener("click", function (event) {
    const opener = event.target.closest("[data-modal-open]");
    const closer = event.target.closest("[data-modal-close]");
    if (opener) window.Nexora.openModal(opener.dataset.modalOpen);
    if (closer) window.Nexora.closeModal(closer.closest(".modal-overlay"));
    if (event.target.classList.contains("modal-overlay")) window.Nexora.closeModal(event.target);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") document.querySelectorAll(".modal-overlay.is-open").forEach(window.Nexora.closeModal);
  });
})();
