export function initSidebar() {
  const sidebar = document.querySelector("#sidebar");
  const sidebarToggle = document.querySelector("#sidebar-toggle");

  sidebarToggle.addEventListener("click", function () {
    sidebar.classList.toggle("collapsed");
  });

  const currentPage = location.pathname.split("/").pop().replace(".html", "");

  const sidebarLinks = sidebar.querySelectorAll(".sidebar-link");

  sidebarLinks.forEach((link) => {
    if (link.dataset.page === currentPage) {
      link.classList.add("select");
    }
  });
}
