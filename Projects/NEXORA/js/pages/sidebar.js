const sidebarToggle = document.querySelector("#sidebar-toggle");
const sidebar = document.querySelector(".sidebar");

let statusToggle = "open";

sidebarToggle.addEventListener("click", function () {
  if (statusToggle === "open") {
    sidebar.classList.add("collapsed");
    statusToggle = "closed";
  } else {
    sidebar.classList.remove("collapsed");
    statusToggle = "open";
  }
});