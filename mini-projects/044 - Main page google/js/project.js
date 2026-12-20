const searchForm = document.querySelector(".search-form");
const searchInput = document.querySelector(".searchInput");
const suggestionsElem = document.querySelector(".suggestions");
const history = document.querySelector(".recent-searches");
const recentSearch = document.querySelector(".recent-search");
const recentHeaderBotton = document.querySelector(".recent-header button");

searchInput.addEventListener("click", function () {
  searchForm.classList.add("is-open");
});

document.addEventListener("click", function (event) {
  if (!searchForm.contains(event.target)) {
    searchForm.classList.remove("is-open");
  }
});

function saveLogal(name) {
  const savedHistory = JSON.parse(localStorage.getItem("history")) || [];
  const updatedHistory = savedHistory.filter((item) => item !== name);

  updatedHistory.push(name);

  if (updatedHistory.length > 5) {
    updatedHistory.shift();
  }

  localStorage.setItem("history", JSON.stringify(updatedHistory));
  recentSearch.innerHTML = "";

  updatedHistory.slice().reverse().forEach(function (item) {
    const recentItem = document.createElement("div");
    recentItem.className = "recent-item";
    recentItem.textContent = item;
    recentSearch.appendChild(recentItem);
  });
}

searchInput.addEventListener("input", async function () {
  const query = searchInput.value.trim();

  if (!query) {
    suggestionsElem.innerHTML = "";
    history.classList.remove("border-side");
    return;
  }

  try {
    const response = await fetch(
      `https://proxy.cors.dev/https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(query)}`,
    );

    const data = await response.json();
    const suggestions = data[1] || [];

    suggestionsElem.innerHTML = "";
    history.classList.toggle("border-side", suggestions.length > 0);

    for (let i = 0; i < 6 && i < suggestions.length; i++) {
      const suggestionItem = document.createElement("div");
      suggestionItem.className = "suggestion-item";
      suggestionItem.textContent = suggestions[i];
      suggestionsElem.appendChild(suggestionItem);
    }
  } catch (error) {
    console.log("Error fetching suggestions:", error);
  }
});

suggestionsElem.addEventListener("click", function (event) {
  const suggestionItem = event.target.closest(".suggestion-item");

  if (!suggestionItem) {
    return;
  }

  searchInput.value = suggestionItem.textContent;
  searchForm.requestSubmit();
});

searchForm.addEventListener("submit", function () {
  const query = searchInput.value.trim();

  if (query) {
    saveLogal(query);
  }
});

const savedHistory = JSON.parse(localStorage.getItem("history")) || [];

savedHistory.slice().reverse().forEach(function (item) {
  const recentItem = document.createElement("div");
  recentItem.className = "recent-item";
  recentItem.textContent = item;
  recentSearch.appendChild(recentItem);
});

recentSearch.addEventListener("click", function (event) {
  const recentItem = event.target.closest(".recent-item");

  if (!recentItem) {
    return;
  }

  searchInput.value = recentItem.textContent;
  searchForm.requestSubmit();
});

recentHeaderBotton.addEventListener("click", function () {
  recentSearch.innerHTML = "";
  localStorage.setItem("history", JSON.stringify([]));
});
