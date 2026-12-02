const productImage = document.querySelector("#product-image");
const productCartCount = document.querySelector(".product-cart-count");
const productContent = document.querySelector("#product-content");
const productNotice = document.querySelector("#product-notice");
const quantityControls = document.querySelector("#product-quantity");
const quantityValue = document.querySelector("#quantity-value");
const addButton = document.querySelector("#add-to-basket");
const feedback = document.querySelector("#product-feedback");

const basket = JSON.parse(localStorage.getItem("basket")) || {};

let quantity = 0;
let selectedProduct = null;

function formatNumber(number) {
  return new Intl.NumberFormat("fa-IR").format(number);
}

function formatPrice(price) {
  return `${formatNumber(price)} تومان`;
}

function saveBasket() {
  localStorage.setItem("basket", JSON.stringify(basket));
  updateBasketCount();
}

function updateBasketCount() {
  const total = Object.values(basket).reduce(function (sum, count) {
    return sum + count;
  }, 0);

  productCartCount.textContent = formatNumber(total);
}

function updatePurchaseControls() {
  quantity = selectedProduct ? basket[selectedProduct.id] || 0 : 0;

  quantityValue.textContent = formatNumber(quantity);
  quantityControls.hidden = quantity === 0;
  addButton.hidden = quantity > 0;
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
  document.querySelector("#product-stock").style.cssText = product.inStock
    ? "color: #33b533; background-color: rgb(44 189 55 / 15%);"
    : "color: #d32a2a; background-color: rgb(151 16 36 / 28%);";
  document.querySelector("#fact-category").textContent = product.categoryLabel;
  document.querySelector("#fact-stock").textContent = stockText;
  document.querySelector("#fact-id").textContent = product.id;

  renderPrice(product);

  if (!product.inStock) {
    addButton.disabled = true;
    addButton.textContent = "این محصول ناموجود است";
    quantityControls.hidden = true;
    return;
  }

  updatePurchaseControls();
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

function changeBasketQuantity(change) {
  if (!selectedProduct || !selectedProduct.inStock) return;

  const productId = selectedProduct.id;
  const newQuantity = (basket[productId] || 0) + change;

  if (newQuantity <= 0) {
    delete basket[productId];
    feedback.textContent = "محصول از سبد خرید حذف شد.";
  } else {
    basket[productId] = newQuantity;
    feedback.textContent =
      change > 0 ? "یک عدد به سبد خرید اضافه شد." : "یک عدد از سبد خرید کم شد.";
  }

  saveBasket();
  updatePurchaseControls();
}

document.querySelector("#quantity-plus").addEventListener("click", function () {
  changeBasketQuantity(1);
});

document
  .querySelector("#quantity-minus")
  .addEventListener("click", function () {
    changeBasketQuantity(-1);
  });

addButton.addEventListener("click", function () {
  if (!selectedProduct || !selectedProduct.inStock) return;

  basket[selectedProduct.id] = 1;
  saveBasket();
  updatePurchaseControls();
  feedback.textContent = "محصول به سبد خرید اضافه شد.";
});

render();
