(function () {
  window.Nexora = window.Nexora || {};
  window.Nexora.navigate = function (url) {
    if (typeof url === "string" && url.trim()) window.location.assign(url);
  };
  document.addEventListener("click", function (event) {
    const link = event.target.closest("[data-navigate]");
    if (!link) return;
    event.preventDefault();
    window.Nexora.navigate(link.dataset.navigate);
  });
})();
