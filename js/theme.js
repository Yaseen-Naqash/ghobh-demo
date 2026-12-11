(() => {
  const root = document.documentElement;
  const key = 'ghobh-demo.theme';
  const url = new URL(location.href);
  const requested = url.searchParams.get('theme');
  let saved;
  const valid = value => value === 'light' || value === 'dark';
  try {
    saved = localStorage.getItem(key);
    if (valid(requested)) localStorage.setItem(key, requested);
  } catch { /* Use the page theme. */ }

  function apply(theme) {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#e7dbca' : '#171310');
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      button.setAttribute('aria-pressed', String(theme === 'light'));
      button.title = theme === 'light' ? 'رفتن به نمای تیره' : 'رفتن به نمای روشن';
    });
    if (location.protocol === 'file:') {
      document.querySelectorAll('a[href^="index.html"], a[href^="partners.html"]').forEach(link => {
        const destination = new URL(link.getAttribute('href'), location.href);
        destination.searchParams.set('theme', theme);
        link.setAttribute('href', destination.pathname.split('/').pop() + destination.search + destination.hash);
      });
    }
  }

  const initialTheme = valid(requested) ? requested : valid(saved) ? saved : 'dark';
  apply(initialTheme);
  document.addEventListener('DOMContentLoaded', () => {
    apply(root.dataset.theme);
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      button.addEventListener('click', () => {
        const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem(key, theme); } catch { /* Keep this view usable. */ }
        if (location.protocol === 'file:' || url.searchParams.has('theme')) {
          const current = new URL(location.href);
          current.searchParams.set('theme', theme);
          try { history.replaceState(null, '', current); } catch { /* File links still carry the selection. */ }
        }
        apply(theme);
      });
    });
  });
  window.addEventListener('storage', event => {
    if (event.key === key && valid(event.newValue)) apply(event.newValue);
  });
})();
