export function initSidebar() {
  const sidebar = document.querySelector("#sidebar");
  const sidebarToggle = document.querySelector("#sidebar-toggle");
  const mobileMenuToggle = document.querySelector("#mobile-menu-toggle");
  const sidebarBackdrop = document.querySelector("#sidebar-backdrop");

  sidebarToggle.addEventListener("click", function () {
    sidebar.classList.toggle("collapsed");
  });

  if (mobileMenuToggle && sidebarBackdrop) {
    function closeMobileSidebar() {
      sidebar.classList.remove("mobile-open");
      sidebarBackdrop.classList.remove("is-visible");
      mobileMenuToggle.setAttribute("aria-expanded", "false");
      mobileMenuToggle.setAttribute("aria-label", "باز کردن منو");
    }

    mobileMenuToggle.addEventListener("click", function () {
      const isOpen = sidebar.classList.toggle("mobile-open");
      if (isOpen) sidebar.classList.remove("collapsed");
      sidebarBackdrop.classList.toggle("is-visible", isOpen);
      mobileMenuToggle.setAttribute("aria-expanded", String(isOpen));
      mobileMenuToggle.setAttribute("aria-label", isOpen ? "بستن منو" : "باز کردن منو");
    });

    sidebarBackdrop.addEventListener("click", closeMobileSidebar);

    sidebar.querySelectorAll(".sidebar-link").forEach((link) => {
      link.addEventListener("click", closeMobileSidebar);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeMobileSidebar();
      }
    });
  }

  const currentPage = location.pathname.split("/").pop().replace(".html", "");
  const sidebarLinks = sidebar.querySelectorAll(".sidebar-link");

  sidebarLinks.forEach((link) => {
    if (link.dataset.page === currentPage) {
      link.classList.add("select");
    }
  });
}
