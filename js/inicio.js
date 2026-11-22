const languageKey = 'ocha-yaki-language';
const languageButtons = document.querySelectorAll('[data-language]');
const footerTitle = document.querySelector('.footer-title');
const spanishFooterTitle = Array.from(footerTitle.children, letter => letter.textContent).join('');
const translatedText = Array.from(document.querySelectorAll('[data-en]'), element => ({
  element,
  spanish: element.textContent
}));
const translatedLabels = Array.from(document.querySelectorAll('[data-en-label]'), element => ({
  element,
  spanish: element.getAttribute('aria-label')
}));

function setLanguage(language) {
  const english = language === 'en';
  document.documentElement.lang = language;
  footerTitle.replaceChildren(...Array.from(english ? 'EXPLORE\u00a0ME!' : spanishFooterTitle, character => {
    const letter = document.createElement('span');
    letter.textContent = character;
    return letter;
  }));
  translatedText.forEach(({ element, spanish }) => {
    element.textContent = english ? element.dataset.en : spanish;
  });
  translatedLabels.forEach(({ element, spanish }) => {
    element.setAttribute('aria-label', english ? element.dataset.enLabel : spanish);
  });
  languageButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  });
}

let language = 'es';
try {
  if (localStorage.getItem(languageKey) === 'en') language = 'en';
} catch {}
setLanguage(language);

languageButtons.forEach(button => {
  button.addEventListener('click', () => {
    const selectedLanguage = button.dataset.language;
    setLanguage(selectedLanguage);
    try { localStorage.setItem(languageKey, selectedLanguage); } catch {}
  });
});

document.querySelectorAll('[data-panel]').forEach(button => {
  const panel = document.getElementById(button.dataset.panel);
  button.addEventListener('click', () => panel.showModal());
});
