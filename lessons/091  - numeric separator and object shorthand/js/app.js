/*
  Numeric Separator & Object Shorthand
*/

//* Way 1 - Numeric Separator

const productPrice = 9_000_000;
const postCost = 450_000;

const totalPrice = productPrice + postCost;

console.group("Numeric Separator");

console.log("Product Price:", productPrice);
console.log("Post Cost:", postCost);
console.log("Total Price:", totalPrice);
console.log(9_000_000 === 9000000); // true

console.groupEnd();

//* Way 2 - Object Property Shorthand

const id = 1;
const title = "Laptop 15.6";
const price = 15_000_000;
const qty = 12;

const product = {
  id,
  title,
  price,
  qty,
};

console.group("Object Shorthand");

console.log("Product:", product);

//* Way 3 - Shorthand Inside Functions

function generateUser(username, email, password) {
  return {
    username,
    email,
    password,
  };
}

const ali = generateUser("ali_mmdi", "ali@example.com", "demo-password");

console.log("User:", ali);

console.groupEnd();
