const feed = document.querySelector('.space-feed');
const photos = [...feed.querySelectorAll('.space-photo')];
const gestureHint = feed.querySelector('.space-gesture');
const visibleRatio = new Map();
let activePhoto;

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    visibleRatio.set(entry.target, entry.intersectionRatio);
  }

  let mostVisible;
  let bestRatio = 0.35;
  for (const [photo, ratio] of visibleRatio) {
    if (ratio > bestRatio) {
      mostVisible = photo;
      bestRatio = ratio;
    }
  }

  if (activePhoto === mostVisible) return;
  activePhoto?.classList.remove('is-visible');
  activePhoto = mostVisible;
  activePhoto?.classList.add('is-visible');
  if (!gestureHint.hidden) activePhoto?.append(gestureHint);
}, { root: feed, threshold: [0, 0.35, 0.5, 0.65, 0.8, 0.95, 1] });

const panKeys = {
  ArrowLeft: [12, 0],
  ArrowRight: [-12, 0],
  ArrowUp: [0, 12],
  ArrowDown: [0, -12]
};

for (const photo of photos) {
  observer.observe(photo);
  const image = photo.querySelector('img');
  let drag;
  let x = 50;
  let y = 50;
  let initialX = 50;
  let initialY = 50;
  let offsetX = 0;
  let offsetY = 0;
  let zoom = 1.3;

  function pan(nextX, nextY) {
    x = Math.min(100, Math.max(0, nextX));
    y = Math.min(100, Math.max(0, nextY));
    const limit = (zoom - 1) * 50;
    const shiftX = Math.min(limit, Math.max(-limit, offsetX + (x - initialX) * .4));
    const shiftY = Math.min(limit, Math.max(-limit, offsetY + (y - initialY) * .4));
    photo.style.setProperty('--photo-position-x', `${100 - x}%`);
    photo.style.setProperty('--photo-position-y', `${100 - y}%`);
    photo.style.setProperty('--photo-offset-x', `${shiftX}%`);
    photo.style.setProperty('--photo-offset-y', `${shiftY}%`);
    photo.style.setProperty('--photo-zoom', zoom);
    photo.classList.add('is-manual');
  }

  function startManual() {
    if (photo.classList.contains('is-manual')) return;
    const style = getComputedStyle(image);
    const [left, top] = style.objectPosition.split(' ').map(parseFloat);
    const transform = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform);
    initialX = 100 - left;
    initialY = 100 - top;
    offsetX = 100 * transform.e / photo.clientWidth;
    offsetY = 100 * transform.f / photo.clientHeight;
    zoom = Math.max(1.18, transform.a);
    pan(initialX, initialY);
  }

  photo.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    gestureHint.hidden = true;
    drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY };
    photo.setPointerCapture(event.pointerId);
  });

  photo.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;

    if (!photo.classList.contains('is-dragging')) {
      if (Math.hypot(dx, dy) < 8) return;
      startManual();
      drag.x = x;
      drag.y = y;
      photo.classList.add('is-dragging');
    }

    pan(drag.x + 160 * dx / photo.clientWidth, drag.y + 160 * dy / photo.clientHeight);
  });

  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    drag = undefined;
    photo.classList.remove('is-dragging');
  }

  photo.addEventListener('pointerup', endDrag);
  photo.addEventListener('pointercancel', endDrag);
  photo.addEventListener('lostpointercapture', endDrag);

  photo.addEventListener('keydown', event => {
    const delta = panKeys[event.key];
    if (!delta || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    gestureHint.hidden = true;
    startManual();
    pan(x + delta[0], y + delta[1]);
  });
}
