const Ghobh = (() => {
  const paths = {
    'arrow-left': '<path d="M20 12H4m7-7-7 7 7 7"/>',
    'up-left': '<path d="M17 17 7 7m0 9V7h9"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
    phone: '<path d="M22 17v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.2 2h3a2 2 0 0 1 2 1.7l.5 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5l2.9.5A2 2 0 0 1 22 17Z"/>',
    activity: '<path d="M2 12h5l3-7 4 14 3-7h5"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    overview: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
    market: '<path d="M4 13h16l2 6H2l2-6Zm3 0 2-7h6l2 7"/>',
    orders: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 9h6m-6 4h6m-6 4h3"/>',
    logout: '<path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4m5-13 5 5-5 5m5-5H8"/>',
    eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
    moon: '<path d="M20.9 13.2A9 9 0 0 1 10.8 3.1a9 9 0 1 0 10.1 10.1Z"/>',
    report: '<path d="M4 20h16M7 16v-4m5 4V8m5 8V5"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4 4"/>',
    scale: '<path d="M12 3v17m-5 0h10M4 7h16M5 7l-3 7h6L5 7Zm14 0-3 7h6l-3-7Z"/>'
  };
  const numberFormat = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 2 });
  const dateFormat = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Tehran' });
  const timeFormat = new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Tehran' });
  const interval = 45000;
  const changes = [0, 18000, 12000, 34000, 26000, -7000, 10000, 21000];

  function icons(root = document) {
    root.querySelectorAll('[data-icon]:empty').forEach(element => {
      const path = paths[element.dataset.icon];
      if (path) element.innerHTML = '<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24">' + path + '</svg>';
    });
  }

  function digits(value) {
    return value.replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15));
  }

  function quotes() {
    // Sample snapshots share one clock across both pages. No market data is fetched.
    const tick = Math.floor(Date.now() / interval);
    const gold18 = 14820000 + changes[tick % changes.length];
    return {
      gold18,
      gold21: Math.round(gold18 * 21 / 18),
      gold24: Math.round(gold18 * 24 / 18),
      mithqal: Math.round(gold18 * 4.3318),
      melted750: gold18 - 85000,
      melted705: Math.round((gold18 - 85000) * 705 / 750),
      at: new Date(tick * interval)
    };
  }

  function paintQuotes(snapshot) {
    document.querySelectorAll('[data-quote]').forEach(element => {
      element.textContent = numberFormat.format(snapshot[element.dataset.quote]);
    });
    document.querySelectorAll('[data-quote-time]').forEach(element => {
      element.dateTime = snapshot.at.toISOString();
      element.textContent = timeFormat.format(snapshot.at);
    });
  }

  function watchQuotes(render) {
    let last = 0;
    function update() {
      const snapshot = quotes();
      if (+snapshot.at === last) return;
      last = +snapshot.at;
      paintQuotes(snapshot);
      render?.(snapshot);
    }
    update();
    window.setInterval(update, 1000);
    window.addEventListener('focus', update);
  }

  icons();
  return {
    icons, digits, quotes, watchQuotes, number: value => numberFormat.format(value),
    date: value => dateFormat.format(new Date(value)),
    time: value => timeFormat.format(new Date(value))
  };
})();
