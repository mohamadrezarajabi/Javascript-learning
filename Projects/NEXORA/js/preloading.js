fetch("../../assets/preloader/preloader.html")
  .then((response) => response.text())
  .then((html) => {
    html = html.replaceAll(
      "../images/Logo.webp",
      "../../assets/images/Logo.webp",
    );

    document.body.insertAdjacentHTML("afterbegin", html);

    const script = document.createElement("script");
    script.src = "../../assets/preloader/preloader.js";
    document.body.appendChild(script);
  })
  .catch((error) => console.error("Preloader error:", error));
