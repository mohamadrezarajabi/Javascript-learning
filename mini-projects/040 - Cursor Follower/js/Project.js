const cursor = document.querySelector(".cursor-follower");

document.addEventListener("mousemove", (e) => {
  setTimeout(function (){
    cursor.style.left = `${e.clientX}px`;
    cursor.style.top = `${e.clientY}px`;
  },100)
});

document.addEventListener("mousedown", () => cursor.classList.add("active"));
document.addEventListener("mouseup", () => cursor.classList.remove("active"));
document.addEventListener(
  "touchmove",
  (event) => {
    const touch = event.touches[0];
    setTimeout(function (){
      cursor.style.left = `${touch.clientX}px`;
      cursor.style.top = `${touch.clientY}px`;
    },100)
  },
  { passive: true },
);
