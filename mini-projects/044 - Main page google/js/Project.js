const keys = document.querySelector(".piano-keys").children;
const volumeControl = document.querySelector(".volume-slider");

function findKey(e) {
  return Array.from(keys).find(function (key) {
    return key.dataset.key === e.toLowerCase();
  });
}

volumeControl.value = (localStorage.getItem("volume") || 0.7) * 100;

const value = volumeControl.value;
volumeControl.style.background = `linear-gradient(to right, var(--key-active) ${value}%, #ccc ${value}%)`;

volumeControl.addEventListener("input", function () {
  const value = volumeControl.value;

  volumeControl.style.background = `linear-gradient(to right, var(--key-active) ${value}%, #ccc ${value}%)`;

  localStorage.setItem("volume", value / 100);
});

document.addEventListener("keydown", function (event) {
  if (event.repeat) return;

  const selectKey = event.key;
  const key = findKey(selectKey);

  if (key) {
    key.classList.add("active");
    const pianoSound = new Audio(`./tunes/${key.dataset.key}.wav`);
    pianoSound.volume = volumeControl.value / 100;
    pianoSound.play();
  }
});
document.addEventListener("keyup", function (event) {
  const selectKey = event.key;
  const key = findKey(selectKey);

  if (key) {
    key.classList.remove("active");
  }
});

Array.from(keys).forEach(function (keyClick) {
  keyClick.addEventListener("click", function (event) {
    const key = event.target;

    if (key) {
      const pianoSound = new Audio(`./tunes/${key.dataset.key}.wav`);
      pianoSound.volume = volumeControl.value / 100;
      pianoSound.play();
    }
  });
});
