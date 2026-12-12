document.addEventListener("DOMContentLoaded", function () {
  const dashboard = document.querySelector("[data-page='dashboard']");
  if (!dashboard) return;
  dashboard.addEventListener("click", function (event) {
    const action = event.target.closest("[data-action]");
    if (!action) return;
    if (action.dataset.action === "clear-filters") {
      dashboard.querySelectorAll("[data-filter]").forEach(field => {
        if (field.type === "checkbox") field.checked = false;
        else field.value = "";
      });
      dashboard.dispatchEvent(new CustomEvent("nexora:filters-cleared"));
    }
  });
});
