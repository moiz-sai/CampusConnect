/* Shared application shell behaviour: theme switching and the mobile menu.
   Used by every page so the sidebar, header and tab bar behave the same way. */

const THEME_KEY = 'cc-theme';
const root = document.documentElement;

const readTheme = () => {
  try {
    return localStorage.getItem(THEME_KEY) ?? 'light';
  } catch {
    return 'light';
  }
};

const saveTheme = (theme) => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Theme still works for the current page when storage is unavailable.
  }
};

export const initTheme = (button = document.querySelector('.theme-toggle')) => {
  const applyTheme = (theme) => {
    if (theme === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  };

  applyTheme(readTheme());

  button.addEventListener('click', () => {
    const nextTheme = root.hasAttribute('data-theme') ? 'light' : 'dark';
    applyTheme(nextTheme);
    saveTheme(nextTheme);
  });
};

export const initMobileMenu = ({
  sidebar = document.querySelector('.sidebar'),
  menuButton = document.querySelector('[aria-label="Open menu"]')
} = {}) => {
  const setOpen = (isOpen) => {
    sidebar.classList.toggle('is-open', isOpen);
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  };

  menuButton.addEventListener('click', () => setOpen(!sidebar.classList.contains('is-open')));

  sidebar.addEventListener('click', ({ target }) => {
    if (target.closest('a')) setOpen(false);
  });
};
