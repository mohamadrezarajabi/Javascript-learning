const userAgent = navigator.userAgent;

const browserElement = document.querySelector(".subtitle-td_broswer");
const systemElement = document.querySelector(".subtitle-td_system");

const browserIcon = document.querySelector(".svg-brower");
const systemIcon = document.querySelector(".svg-system");

function detectBrowser() {
  if (
    userAgent.includes("EdgA") ||
    userAgent.includes("EdgiOS") ||
    userAgent.includes("Edg")
  ) {
    return "Microsoft Edge";
  } else if (userAgent.includes("OPR") || userAgent.includes("Opera")) {
    return "Opera";
  } else if (userAgent.includes("SamsungBrowser")) {
    return "Samsung Internet";
  } else if (userAgent.includes("Firefox") || userAgent.includes("FxiOS")) {
    return "Mozilla Firefox";
  } else if (userAgent.includes("Chrome") || userAgent.includes("CriOS")) {
    return "Google Chrome";
  } else if (userAgent.includes("Safari")) {
    return "Apple Safari";
  }

  return "ناشناخته";
}

function detectOS() {
  if (userAgent.includes("Windows NT") || userAgent.includes("Windows")) {
    return "Windows";
  } else if (userAgent.includes("Android")) {
    return "Android";
  } else if (
    userAgent.includes("iPhone") ||
    userAgent.includes("iPad") ||
    userAgent.includes("iPod")
  ) {
    return "iOS";
  } else if (
    userAgent.includes("Macintosh") ||
    userAgent.includes("Mac OS X")
  ) {
    return "macOS";
  } else if (userAgent.includes("Linux")) {
    return "Linux";
  }

  return "ناشناخته";
}

const browser = detectBrowser();
const system = detectOS();

browserElement.textContent = browser;
systemElement.textContent = system;

if (browser === "Microsoft Edge") {
  browserIcon.style.backgroundImage = 'url("images/microsoft.png")';
} else if (browser === "Opera") {
  browserIcon.style.backgroundImage = 'url("images/opera.png")';
} else if (browser === "Samsung Internet") {
  browserIcon.style.backgroundImage = 'url("images/samsung.png")';
} else if (browser === "Mozilla Firefox") {
  browserIcon.style.backgroundImage = 'url("images/firefox.png")';
} else if (browser === "Google Chrome") {
  browserIcon.style.backgroundImage = 'url("images/google.png")';
} else if (browser === "Apple Safari") {
  browserIcon.style.backgroundImage = 'url("images/safari.png")';
}

if (system === "Windows") {
  systemIcon.style.backgroundImage = 'url("images/windows.png")';
} else if (system === "Android") {
  systemIcon.style.backgroundImage = 'url("images/android.png")';
} else if (system === "iOS") {
  systemIcon.style.backgroundImage = 'url("images/IOS.png")';
} else if (system === "macOS") {
  systemIcon.style.backgroundImage = 'url("images/macOS.png")';
} else if (system === "Linux") {
  systemIcon.style.backgroundImage = 'url("images/linux.png")';
}
