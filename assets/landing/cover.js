/* Wallpaper order adapted from dmego/home.github.io. See LICENSE. */
// https://github.com/dmego/home.github.io/blob/gh-pages/assets/json/images.js
const coverWallpapers = [
  { src: "/assets/landing/wallpapers/megaptera.webp", theme: "tide" },
  { src: "/assets/landing/wallpapers/barn-owls-unite.webp", theme: "amber" },
  { src: "/assets/landing/wallpapers/first-frost.webp", theme: "lilac" },
  { src: "/assets/landing/wallpapers/blue-hk.webp", theme: "tide" },
  { src: "/assets/landing/wallpapers/trail-cedars.webp", theme: "leaf" },
];

const wallpaper = document.querySelector("#wallpaper");
const indexKey = `cover-wallpaper-index:${coverWallpapers.map(({ src }) => src).join("|")}`;
let index = 0;

try {
  const previous = Number.parseInt(sessionStorage.getItem(indexKey), 10);
  if (Number.isInteger(previous) && previous >= 0) {
    index = (previous + 1) % coverWallpapers.length;
  }
  sessionStorage.setItem(indexKey, String(index));
} catch {
  // A browser without session storage can still show the first wallpaper.
}

const { src, theme } = coverWallpapers[index];
const panel = document.querySelector("#panel");
const avatar = document.querySelector(".avatar-flip");

if (panel) panel.dataset.theme = theme;

if (avatar) {
  const setFlipped = (flipped) => avatar.setAttribute("aria-pressed", String(flipped));

  avatar.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") setFlipped(true);
  });
  avatar.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") setFlipped(false);
  });
  avatar.addEventListener("click", () => setFlipped(avatar.getAttribute("aria-pressed") !== "true"));
}

if (wallpaper) {
  const markLoaded = () => wallpaper.classList.add("is-loaded");
  wallpaper.addEventListener("load", markLoaded, { once: true });
  wallpaper.src = src;
  if (wallpaper.complete && wallpaper.naturalWidth > 0) {
    markLoaded();
  }
}
