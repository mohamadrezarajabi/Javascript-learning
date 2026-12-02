const productImage = document.querySelector("#product-image");
const productCartCount = document.querySelector(".product-cart-count");

let basket = JSON.parse(localStorage.getItem("basket")) || {};

let total = 0;

Object.values(basket).forEach(function (num) {
  total += num;
});

function render() {
  const idRander = new URLSearchParams(location.search).get("id");
  
  const findObject = products.find(function (product) {
    return product['id'] === +idRander
  });

  productImage.src = findObject.image
  productCartCount.textContent = total;
}

render();
