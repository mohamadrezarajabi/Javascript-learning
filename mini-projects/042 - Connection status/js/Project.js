const statusElem = document.querySelector(".status");
const statusText = document.querySelector(".status-text");

function setOnline() {
    statusElem.className = 'status online';
    statusText.textContent = 'شما آنلاین هستید';
}

function setOffline() {
    statusElem.className = 'status offline';
    statusText.textContent = 'شما آفلاین هستید';
}

window.addEventListener('online', setOnline);
window.addEventListener('offline', setOffline);

navigator.onLine ? setOnline() : setOffline();