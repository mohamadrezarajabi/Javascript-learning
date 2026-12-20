const searchForm = document.querySelector(".search-form");
const searchInput = document.querySelector(".searchInput");

searchInput.addEventListener("click", function () {
  searchForm.classList.add("is-open");
});

searchInput.addEventListener('blur', function (){
  searchForm.classList.remove("is-open");
})