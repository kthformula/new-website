// If a portrait fails, leave the original initials without a broken-image icon.
document.querySelectorAll('.acaptain__portrait img, .amem__portrait img').forEach((photo) => {
  if (photo.complete) {
    if (!photo.naturalWidth) photo.remove();
  } else {
    photo.addEventListener('error', () => photo.remove(), { once: true });
  }
});
