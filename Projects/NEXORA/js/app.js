import { initSidebar } from "./pages/sidebar.js";

async function loadSidebar() {
  const sidebarContainer = document.querySelector("#sidebar");
  const response = await fetch("./sidebar.html");

  if (!response.ok) {
    throw new Error("Sidebar could not be loaded.");
  }

  const html = await response.text();
  const sidebarDocument = new DOMParser().parseFromString(html, "text/html");
  const sidebar = sidebarDocument.querySelector(".sidebar");

  if (!sidebar) {
    throw new Error("Sidebar markup was not found.");
  }

  sidebarContainer.replaceWith(sidebar);
  initSidebar();
  window.lucide?.createIcons();
}

loadSidebar().catch((error) => console.error(error));
