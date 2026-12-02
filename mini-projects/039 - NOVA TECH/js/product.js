const productImage = document.querySelector("#product-image");
const productCartCount = document.querySelector(".product-cart-count");
const productContent = document.querySelector("#product-content");
const productNotice = document.querySelector("#product-notice");

const basket = JSON.parse(localStorage.getItem("basket")) || {};

let quantity = 0;
let selectedProduct = null;

function formatNumber(number) {
  return new Intl.NumberFormat("fa-IR").format(number);
}

function formatPrice(price) {
  return `${formatNumber(price)} تومان`;
}

function updateBasketCount() {
  const total = Object.values(basket).reduce(function (sum, count) {
    return sum + count;
  }, 0);

  productCartCount.textContent = formatNumber(total);
}

function renderPrice(product) {
  const priceArea = document.querySelector("#product-price-area");

  priceArea.innerHTML = `
    ${product.oldPrice ? `<span class="old-price">${formatPrice(product.oldPrice)}</span>` : ""}
    <strong>${formatPrice(product.price)}</strong>
    ${product.discountPercent ? `<span class="discount-badge">${formatNumber(product.discountPercent)}٪ تخفیف</span>` : ""}
  `;
}

function renderProduct(product) {
  document.title = `${product.name} | NOVA TECH`;

  productImage.src = product.image;
  productImage.alt = product.name;

  document.querySelector("#breadcrumb-category").textContent =
    product.categoryLabel;
  document.querySelector("#breadcrumb-name").textContent = product.name;
  document.querySelector("#product-category").textContent =
    product.categoryLabel;
  document.querySelector("#product-name").textContent = product.name;
  document.querySelector("#rating-value").textContent = formatNumber(
    product.rating,
  );
  document.querySelector("#review-count").textContent =
    `(${formatNumber(product.reviews)} نظر)`;

  const stockText = product.inStock ? "موجود" : "ناموجود";
  document.querySelector("#product-stock").textContent = stockText;
  document.querySelector("#fact-category").textContent = product.categoryLabel;
  document.querySelector("#fact-stock").textContent = stockText;
  document.querySelector("#fact-id").textContent = product.id;

  renderPrice(product);

  quantity = basket[product.id] || 0;

  document.querySelector("#quantity-value").textContent =
    formatNumber(quantity);

  const addButton = document.querySelector("#add-to-basket");

  if (!product.inStock) {
    addButton.disabled = true;
    addButton.textContent = "این محصول ناموجود است";
  }
}

function render() {
  const productId = new URLSearchParams(location.search).get("id");

  selectedProduct = products.find(function (product) {
    return product.id === Number(productId);
  });

  if (!selectedProduct) {
    productContent.hidden = true;
    productNotice.hidden = false;
    updateBasketCount();
    return;
  }

  renderProduct(selectedProduct);
  updateBasketCount();
}

document.querySelector("#quantity-plus").addEventListener("click", function () {
  if (!selectedProduct || !selectedProduct.inStock) return;

  quantity++;
  document.querySelector("#quantity-value").textContent =
    formatNumber(quantity);
});

document
  .querySelector("#quantity-minus")
  .addEventListener("click", function () {
    if (!selectedProduct || !selectedProduct.inStock || quantity === 0) return;

    quantity--;
    document.querySelector("#quantity-value").textContent =
      formatNumber(quantity);
  });

document.querySelector("#add-to-basket").addEventListener("click", function () {
  if (!selectedProduct || !selectedProduct.inStock || quantity === 0) return;

  const productId = selectedProduct.id;
  basket[productId] = (basket[productId] || 0) + quantity;

  localStorage.setItem("basket", JSON.stringify(basket));
  updateBasketCount();

  const feedback = document.querySelector("#product-feedback");
  feedback.textContent = `${formatNumber(quantity)} عدد به سبد خرید اضافه شد.`;

  quantity = 0;
  document.querySelector("#quantity-value").textContent =
    formatNumber(quantity);
});

render();
