const user = JSON.parse(localStorage.getItem("user"));

if (!user || !user.password || !user.name || !user.username) {
  location.href = "../login.html";
}
