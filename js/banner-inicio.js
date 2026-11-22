(() => {
  const gallery = document.querySelector('.home-gallery');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const effects = ['corner', 'top', 'bottom', 'page'];
  const categories = ['dedicacion', 'instalaciones'];
  const photos = categories.map(id => [...document.querySelectorAll(`#${id} .space-photo img`)]);
  const decks = categories.map(() => []);
  let current = gallery.querySelector('.home-gallery-image');
  let category = 0;
  let previousEffect;
  let visible = false;
  let timer;
  let loading = false;

  function drawPhoto() {
    const deck = decks[category];
    if (!deck.length) {
      deck.push(...photos[category]);
      for (let index = deck.length - 1; index > 0; index--) {
        const other = Math.floor(Math.random() * (index + 1));
        [deck[index], deck[other]] = [deck[other], deck[index]];
      }
    }
    const next = deck.pop();
    category = (category + 1) % categories.length;
    return next;
  }

  function canAdvance() {
    return !reducedMotion.matches && visible && !document.hidden;
  }

  function schedule() {
    clearTimeout(timer);
    if (canAdvance() && !loading) timer = setTimeout(advance, 2500);
  }

  async function advance() {
    if (!canAdvance()) return;
    if (document.querySelector('dialog[open]')) {
      schedule();
      return;
    }

    loading = true;
    const source = drawPhoto();
    const next = new Image();
    next.className = 'home-gallery-image';
    next.alt = '';
    next.decoding = 'async';
    next.src = source.src;
    const focus = source.parentElement.style.getPropertyValue('--focus-y');
    if (focus) next.style.setProperty('--gallery-focus', focus);

    try {
      await next.decode();
      if (!canAdvance() || document.querySelector('dialog[open]')) return;

      const previous = current;
      current = next;
      if (!reducedMotion.matches) {
        const choices = effects.filter(effect => effect !== previousEffect);
        previousEffect = choices[Math.floor(Math.random() * choices.length)];
        next.dataset.transition = previousEffect;
      }
      gallery.append(next);
      const animation = next.getAnimations()[0];
      if (animation) await animation.finished.catch(() => {});
      previous.remove();
      delete next.dataset.transition;
    } catch {
      // Keep the current photo if the next one cannot be loaded.
    } finally {
      loading = false;
      schedule();
    }
  }

  reducedMotion.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(gallery);
})();
