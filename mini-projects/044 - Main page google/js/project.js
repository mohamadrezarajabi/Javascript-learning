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

  savedHistory.forEach(function (item) {
    recentSearch.insertAdjacentHTML(
      "beforeend",
      `<div class="recent-item">${item}</div>`,
    );
  });
}

searchInput.addEventListener("input", async function () {
  const query = searchInput.value.trim();

  if (!query) {
    return;
  }

  try {
    const response = await fetch(
      `https://proxy.cors.dev/https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(query)}`,
    );

    const data = await response.json();

    const suggestions = data[1];

    suggestionsElem.innerHTML = "";
    if (suggestions.length === 0) {
      history.classList.remove("border-side");
    } else {
      history.classList.add("border-side");
    }
    for (let i = 0; i < 6 && i < suggestions.length; i++) {
      suggestionsElem.insertAdjacentHTML(
        "beforeend",
        `
        <div class="suggestion-item">${suggestions[i]}</div>
        `,
      );
    }
    suggestionsElem.addEventListener(
      "click",
      function (event) {
        searchInput.value = event.target.innerHTML;
        saveLogal(searchInput.value);
        searchForm.requestSubmit();
      },
      { capture: true },
    );
  } catch (error) {
    console.log("Error fetching suggestions:", error);
  }
});

const savedHistory = JSON.parse(localStorage.getItem("history")) || [];

savedHistory.forEach(function (item) {
  recentSearch.insertAdjacentHTML(
    "beforeend",
    `<div class="recent-item">${item}</div>`,
  );
});

recentSearch.addEventListener(
  "click",
  function (event) {
    searchInput.value = event.target.innerHTML;
    searchForm.requestSubmit();
  },
  { capture: true },
);

recentHeaderBotton.addEventListener('click', function (){
  recentSearch.innerHTML = ''
  localStorage.setItem('history',JSON.stringify([]))
})