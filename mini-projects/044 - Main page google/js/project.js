const searchForm = document.querySelector(".search-form");
const searchInput = document.querySelector(".searchInput");
const suggestionsElem = document.querySelector(".suggestions");
const history = document.querySelector(".recent-searches");
const recentSearch = document.querySelector(".recent-search");
const recentHeaderBotton = document.querySelector(".recent-header button");

searchInput.addEventListener("click", () => {
  searchForm.classList.add("is-open");
});

document.addEventListener("click", (event) => {
  if (!searchForm.contains(event.target)) {
    searchForm.classList.remove("is-open");
  }
});

function saveLogal(name) {
  if (!localStorage.getItem("history")) {
    localStorage.setItem("history", JSON.stringify([name]));
  } else {
    const history = JSON.parse(localStorage.getItem("history"));
    const nameStatus = history.includes(name);

    if (!nameStatus) {
      history.push(name);

      if (history.length > 4) {
        history.shift();
      }

      localStorage.setItem("history", JSON.stringify(history));
    }
  }

  recentSearch.innerHTML = "";

  const savedHistory = JSON.parse(localStorage.getItem("history"));

  savedHistory.forEach((item) => {
    recentSearch.insertAdjacentHTML(
      "beforeend",
      `<div class="recent-item">${item}</div>`,
    );
  });
}

let suggestionsTimeout;

searchInput.addEventListener("input", () => {
  clearTimeout(suggestionsTimeout);

  const query = searchInput.value.trim();

  if (!query) {
    suggestionsElem.innerHTML = "";
    history.classList.remove("border-side");
    return;
  }

  suggestionsTimeout = setTimeout(async () => {
    try {
      const url = `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(query)}`;

      const response = await fetch(
        `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
      );

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const data = await response.json();
      const suggestions = data[1] || [];

      suggestionsElem.innerHTML = "";

      history.classList.toggle("border-side", suggestions.length > 0);

      suggestions.slice(0, 6).forEach((suggestion) => {
        const item = document.createElement("div");

        item.classList.add("suggestion-item");
        item.textContent = suggestion;

        suggestionsElem.appendChild(item);
      });
    } catch (error) {
      console.error("Error fetching suggestions:", error);
    }
  }, 300);
});

suggestionsElem.addEventListener("click", (event) => {
  const item = event.target.closest(".suggestion-item");

  if (!item) return;

  searchInput.value = item.textContent;
  saveLogal(searchInput.value);
  searchForm.requestSubmit();
});

const savedHistory = JSON.parse(localStorage.getItem("history")) || [];

savedHistory.forEach((item) => {
  recentSearch.insertAdjacentHTML(
    "beforeend",
    `<div class="recent-item">${item}</div>`,
  );
});

recentSearch.addEventListener(
  "click",
  (event) => {
    searchInput.value = event.target.innerHTML;
    searchForm.requestSubmit();
  },
  { capture: true },
);

recentHeaderBotton.addEventListener("click", () => {
  recentSearch.innerHTML = "";
  localStorage.setItem("history", JSON.stringify([]));
});
