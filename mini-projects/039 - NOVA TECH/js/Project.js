const basket = JSON.parse(localStorage.getItem("basket")) || {};
const shopingCard = document.querySelector(".shoping-card");

const ulElem = document.querySelector(".cards-ul");
const categorySelect = document.querySelector('[name="category"]');
const sortSelect = document.querySelector('[name="sort"]');
const availabilityFilter = document.querySelector(".availability-filter input");
const clearFilters = document.querySelector(".clear-filters");
const searchInput = document.querySelector('[name="product"]');

const categorySynonyms = {
  گوشی: ["موبایل", "تلفن همراه", "phone", "mobile"],
  موبایل: ["گوشی", "تلفن همراه", "phone", "mobile"],
  تلفنهمراه: ["گوشی", "موبایل", "phone", "mobile"],
  لپتاپ: ["لپ تاپ", "نوت بوک", "لپ‌تاپ", "notebook", "laptop"],
  نوتبوک: ["لپتاپ", "لپ تاپ", "notebook", "laptop"],
  تبلت: ["tablet", "ipad"],
  هدفون: ["هندزفری", "headphone", "earphone"],
  هندزفری: ["هدفون", "earphone", "headphone"],
  ساعت: ["ساعت هوشمند", "smartwatch", "watch"],
  مانیتور: ["نمایشگر", "monitor", "display"]
};

function normalizeText(value) {
  return String(value)
    .toLocaleLowerCase("fa")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[ۀة]/g, "ه")
    .replace(/[ًٌٍَُِّْٰـ]/g, "")
    .replace(/[‌\s_-]+/g, "")
    .replace(/[^\p{L}\p{N}.]/gu, "");
}

function getSearchWords(value) {
  return String(value)
    .toLocaleLowerCase("fa")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[ۀة]/g, "ه")
    .replace(/[ًٌٍَُِّْٰـ]/g, "")
    .split(/[\s‌_-]+/)
    .map(function (word) {
      return normalizeText(word).replace(/(های|ها)$/u, "");
    })
    .filter(function (word) {
      return word && !["و", "از", "برای", "های", "ها"].includes(word);
    });
}

function getProductSearchText(product) {
  function collectValues(value) {
    if (value === null || value === undefined) return [];
    if (typeof value === "object") {
      return Object.values(value).flatMap(collectValues);
    }
    return [String(value)];
  }

  return normalizeText(collectValues(product).join(" "));
}

function matchesSearch(product, query) {
  const words = getSearchWords(query);
  if (!words.length) return true;

  const productText = getProductSearchText(product);
  const fullQuery = normalizeText(query);
  const fullAliases = categorySynonyms[fullQuery] || [];

  if (fullQuery && productText.includes(fullQuery)) return true;

  const fullAliasMatch = fullAliases.some(function (alias) {
    return productText.includes(normalizeText(alias));
  });

  if (fullAliasMatch) return true;

  return words.every(function (word) {
    const aliases = categorySynonyms[word] || [];
    return (
      productText.includes(word) ||
      aliases.some(function (alias) {
        return productText.includes(normalizeText(alias));
      })
    );
  });
}

function saveBasket() {
  localStorage.setItem("basket", JSON.stringify(basket));
}

function formatNumber(number) {
  return new Intl.NumberFormat("fa-IR").format(number);
}

function formatPrice(price) {
  return formatNumber(price) + " تومان";
}

function renderProducts() {
  const selectedCategory = categorySelect.value;
  const selectedSort = sortSelect.value;
  const searchQuery = searchInput.value.trim();

  let filteredProducts = products.filter(function (product) {
    return matchesSearch(product, searchQuery);
  });

  if (selectedCategory !== "all") {
    filteredProducts = filteredProducts.filter(function (product) {
      return product.category === selectedCategory;
    });
  }

  if (availabilityFilter.checked) {
    filteredProducts = filteredProducts.filter(function (product) {
      return product.inStock === true;
    });
  }

  switch (selectedSort) {
    case "cheapest":
      filteredProducts.sort((a, b) => a.price - b.price);
      break;
    case "expensive":
      filteredProducts.sort((a, b) => b.price - a.price);
      break;
    case "popular":
      filteredProducts.sort((a, b) => b.reviews - a.reviews);
      break;
    case "newest":
      filteredProducts.sort((a, b) => b.id - a.id);
      break;
    default:
      filteredProducts.sort((a, b) => a.id - b.id);
  }

  ulElem.innerHTML = "";

  if (!filteredProducts.length) {
    ulElem.innerHTML =
      '<li class="no-results">محصولی با این مشخصات پیدا نشد. عبارت جستجو را تغییر بده.</li>';
    return;
  }

  filteredProducts.forEach(function (product) {
    const quantity = basket[product.id] || 0;
    const purchaseControl = quantity > 0
      ? '<div class="append-product"><button class="minus" type="button" aria-label="کاهش تعداد">−</button><p class="count-product">' + formatNumber(quantity) + '</p><button class="plus" type="button" aria-label="افزایش تعداد">+</button></div>'
      : '<button class="card-add-button" type="button" data-id="' + product.id + '"' + (!product.inStock ? " disabled" : "") + '><span>' + (product.inStock ? "افزودن به سبد خرید" : "ناموجود") + '</span></button>';

    ulElem.insertAdjacentHTML(
      "beforeend",
      '<li class="card-li" data-id="' + product.id + '">' +
        '<span class="card-category">' + product.categoryLabel + '</span>' +
        '<div class="card-image"><img src="' + product.image + '" alt="' + product.name + '" loading="lazy" /></div>' +
        '<h3 class="card-title" dir="ltr">' + product.name + '</h3>' +
        '<div class="card-rating" dir="rtl"><span class="rating-score">' + formatNumber(product.rating) + '</span><span class="rating-star" aria-hidden="true">★</span><span class="rating-reviews">(' + formatNumber(product.reviews) + ' نظر)</span></div>' +
        '<div class="card-price" dir="rtl">' +
          (product.oldPrice ? '<span class="old-price">' + formatPrice(product.oldPrice) + '</span>' : "") +
          '<strong>' + formatPrice(product.price) + '</strong>' +
          (product.discountPercent ? '<span class="discount-badge">' + formatNumber(product.discountPercent) + '٪</span>' : "") +
        '</div>' +
        purchaseControl +
        '<button class="card-details-button" type="button" data-id="' + product.id + '"><span>مشاهده جزئیات</span></button>' +
      '</li>'
    );
  });
}

categorySelect.addEventListener("change", renderProducts);
sortSelect.addEventListener("change", renderProducts);
availabilityFilter.addEventListener("change", renderProducts);
searchInput.addEventListener("input", renderProducts);

clearFilters.addEventListener("click", function () {
  categorySelect.value = "all";
  sortSelect.value = "default";
  availabilityFilter.checked = false;
  searchInput.value = "";
  renderProducts();
});

function updateBasketCount() {
  const total = Object.values(basket).reduce(function (sum, count) {
    return sum + count;
  }, 0);

  shopingCard.dataset.count = formatNumber(total);
  shopingCard.dataset.show = total === 0 ? "hidden" : "visible";
}

ulElem.addEventListener("click", function (event) {
  const card = event.target.closest(".card-li");
  if (!card) return;

  const productId = card.dataset.id;
  const addButton = event.target.closest(".card-add-button");
  const plus = event.target.closest(".plus");
  const minus = event.target.closest(".minus");
  const detailsButton = event.target.closest(".card-details-button");

  if (detailsButton) {
    window.location.href = "product.html?id=" + productId;
    return;
  }

  if (addButton && !addButton.disabled) {
    basket[productId] = 1;
  } else if (plus) {
    basket[productId] = (basket[productId] || 0) + 1;
  } else if (minus) {
    basket[productId] = (basket[productId] || 0) - 1;
    if (basket[productId] <= 0) delete basket[productId];
  } else {
    return;
  }

  saveBasket();
  updateBasketCount();
  renderProducts();
});

renderProducts();
updateBasketCount();