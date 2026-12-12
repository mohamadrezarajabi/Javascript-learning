(function () {
  document.addEventListener("click", function (event) {
    const trigger = event.target.closest("[data-dropdown-toggle]");
    document.querySelectorAll(".dropdown.is-open").forEach(item => {
      if (!trigger || item !== trigger.closest(".dropdown")) item.classList.remove("is-open");
    });
    if (trigger) trigger.closest(".dropdown")?.classList.toggle("is-open");
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") document.querySelectorAll(".dropdown.is-open").forEach(item => item.classList.remove("is-open"));
  });
})();
