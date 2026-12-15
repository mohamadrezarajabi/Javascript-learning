import { initSidebar } from "./pages/sidebar.js";

const sidebarContainer = document.querySelector("#sidebar");

async function loadSidebar() {
  const response = await fetch("./sidebar.html");
  const html = await response.text();

  sidebarContainer.innerHTML = html;

  initSidebar();
}

loadSidebar();
