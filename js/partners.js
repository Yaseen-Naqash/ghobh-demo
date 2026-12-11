(() => {
  const $ = selector => document.querySelector(selector);
  const { number, date, time, digits } = Ghobh;
  const { account, products, orders: sampleOrders, transactions } = PartnerData;
  const orderPrefix = 'ghobh-demo.order.';
  const sessionKey = 'ghobh-demo.session';
  const views = ['overview', 'market', 'orders', 'reports'];
  const statuses = { pending: 'در انتظار بررسی', confirmed: 'تأیید شده', completed: 'تسویه شده', cancelled: 'لغو شده' };
  const kinds = { buy: 'خرید', sell: 'فروش' };
  const login = $('#login-view');
  const dashboard = $('#dashboard');
  const loginForm = $('#login-form');
  const phone = $('#phone');
  const password = $('#password');
  const orderDialog = $('#order-dialog');
  const detailsDialog = $('#details-dialog');
  const orderForm = $('#order-form');
  const weight = $('#order-weight');
  const saleProduct = $('#sale-product');
  const orderFilter = $('#order-status');
  const reportFilter = $('#report-kind');

  let signedIn = false;
  let draft;
  let toastTimer;
  let storageAvailable = true;
  let savedOrders = [];
  let balance = 0;
  const report = transactions.map(entry => {
    balance += entry.amount;
    return { ...entry, balance };
  }).reverse();

  function element(tag, value = '', className = '') {
    const node = document.createElement(tag);
    node.textContent = value;
    if (className) node.className = className;
    return node;
  }

  function productById(id) {
    return products.find(product => product.id === id);
  }

  function loadSavedOrders() {
    try {
      const saved = [];
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (!key?.startsWith(orderPrefix)) continue;
        try {
          const order = JSON.parse(localStorage.getItem(key));
          if (order && /^Q-[\w-]{4,36}$/u.test(order.id) && key === orderPrefix + order.id
              && productById(order.product) && Object.hasOwn(kinds, order.kind) && order.status === 'pending'
              && Number.isFinite(order.grams) && Number.isFinite(order.rate)
              && typeof order.notes === 'string' && Number.isFinite(Date.parse(order.at))) saved.push(order);
        } catch { /* Skip a damaged sample order. */ }
      }
      return saved;
    } catch {
      return [];
    }
  }

  function allOrders() {
    return [...savedOrders, ...sampleOrders].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  }

  function money(amount) {
    return number(amount) + ' تومان';
  }

  function balanceLabel(amount) {
    if (!amount) return 'تسویه';
    return amount > 0 ? 'بستانکار' : 'بدهکار';
  }

  function finenessLabel(order) {
    const product = productById(order.product);
    const fineness = order.fineness ?? product.fineness;
    const karat = product.fineness === fineness ? product.karat : null;
    return karat ? number(karat) + ' عیار (' + number(fineness) + ')' : number(fineness) + ' از هزار';
  }

  function orderTotal(order) {
    return Math.round(order.grams * order.rate);
  }

  function statusBadge(status) {
    return element('span', statuses[status], 'status status-' + status);
  }

  function code(id) {
    const value = element('bdi', id);
    value.dir = 'ltr';
    return value;
  }

  function orderLink(id, label) {
    const button = element('button', label, 'text-link');
    button.type = 'button';
    button.setAttribute('aria-label', 'جزئیات سفارش ' + id);
    button.addEventListener('click', () => openDetails(allOrders().find(order => order.id === id)));
    return button;
  }

  function table(container, headers, rows, emptyMessage) {
    if (!rows.length) {
      const empty = element('p', emptyMessage, 'empty');
      empty.setAttribute('role', 'status');
      container.replaceChildren(empty);
      return;
    }
    const scroll = element('div', '', 'table-scroll');
    scroll.tabIndex = 0;
    scroll.setAttribute('role', 'region');
    scroll.setAttribute('aria-label', container.id === 'transactions' ? 'جدول گزارش معاملات' : 'جدول سفارش‌ها');
    const grid = element('table', '', 'data-table');
    grid.setAttribute('role', 'table');
    const head = grid.createTHead();
    head.setAttribute('role', 'rowgroup');
    const headings = head.insertRow();
    headings.setAttribute('role', 'row');
    headers.forEach(header => {
      const cell = element('th', header);
      cell.scope = 'col';
      cell.setAttribute('role', 'columnheader');
      headings.append(cell);
    });
    const body = grid.createTBody();
    body.setAttribute('role', 'rowgroup');
    rows.forEach(row => {
      const tr = body.insertRow();
      tr.setAttribute('role', 'row');
      row.forEach((value, index) => {
        const cell = tr.insertCell();
        cell.dataset.label = headers[index];
        cell.setAttribute('role', 'cell');
        cell.append(value);
      });
    });
    scroll.append(grid);
    container.replaceChildren(scroll);
  }

  function renderOrders() {
    const orders = allOrders();
    const headers = ['سفارش', 'محصول', 'نوع', 'عیار', 'وزن', 'نرخ ثبت‌شده / گرم', 'تاریخ', 'وضعیت', 'پیگیری'];
    const row = order => [
      code(order.id), productById(order.product).name, kinds[order.kind],
      finenessLabel(order), number(order.grams) + ' گرم', money(order.rate), date(order.at),
      statusBadge(order.status), orderLink(order.id, 'جزئیات')
    ];
    table($('#recent-orders'), headers, orders.slice(0, 3).map(row), 'هنوز سفارشی ثبت نشده است.');
    const status = orderFilter.value;
    const filtered = status === 'all' ? orders : orders.filter(order => order.status === status);
    table($('#all-orders'), headers, filtered.map(row), 'سفارشی با این وضعیت پیدا نشد.');
    $('[data-active-count]').textContent = number(orders.filter(order => ['pending', 'confirmed'].includes(order.status)).length) + ' سفارش';
  }

  function renderReport() {
    const completed = allOrders().filter(order => order.status === 'completed');
    const totals = kind => {
      const trades = completed.filter(order => order.kind === kind);
      return {
        count: trades.length,
        grams: trades.reduce((sum, order) => sum + order.grams, 0),
        value: trades.reduce((sum, order) => sum + orderTotal(order), 0)
      };
    };
    const buy = totals('buy');
    const sell = totals('sell');
    const tradingSummary = total => number(total.count) + ' معامله · ' + number(total.grams) + ' گرم';
    const balanceText = money(Math.abs(balance)) + ' · ' + balanceLabel(balance);
    $('[data-balance]').textContent = balanceText;
    const stats = [
      ['مجموع خرید قطعی', buy.value, tradingSummary(buy), 'market'],
      ['مجموع فروش قطعی', sell.value, tradingSummary(sell), 'activity'],
      ['ماندهٔ پس از تسویه', Math.abs(balance), balanceLabel(balance), 'scale']
    ];
    $('#report-stats').replaceChildren(...stats.map(([label, amount, description, icon]) => {
      const tile = element('article');
      const stamp = element('span', '', 'tile-icon');
      stamp.dataset.icon = icon;
      tile.append(stamp, element('h2', label), element('strong', money(amount)), element('small', description));
      Ghobh.icons(tile);
      return tile;
    }));
    const type = reportFilter.value;
    const entries = type === 'all' ? report : report.filter(entry => entry.type === type);
    const rows = entries.map(entry => {
      const trade = entry.type === 'payment' ? null : completed.find(order => order.id === entry.order);
      return [
        date(entry.at), entry.label, entry.description || productById(trade.product).name,
        orderLink(entry.order, entry.order),
        trade ? finenessLabel(trade) : '—',
        trade ? number(trade.grams) + ' گرم' : '—',
        trade ? money(trade.rate) : '—',
        money(Math.abs(entry.amount)),
        number(Math.abs(entry.balance)) + ' · ' + balanceLabel(entry.balance)
      ];
    });
    table($('#transactions'), ['تاریخ', 'نوع', 'شرح', 'سفارش', 'عیار', 'وزن', 'نرخ معامله / گرم', 'مبلغ', 'مانده (تومان)'], rows, 'موردی با این نوع ثبت پیدا نشد.');
  }

  function productRate(product, snapshot) {
    return Math.round(snapshot[product.quote] * (product.factor || 1));
  }

  function renderMarket() {
    const template = $('#market-card');
    $('#market-products').replaceChildren(...products.map(product => {
      const card = template.content.cloneNode(true);
      const photo = card.querySelector('.market-image');
      const source = new URL('assets/images/' + product.image, document.baseURI).href;
      photo.style.setProperty('--item-photo-dark', 'url("' + source + '.webp")');
      photo.style.setProperty('--item-photo-light', 'url("' + source + '-light.webp")');
      card.querySelector('h2').textContent = product.name;
      card.querySelector('.market-label').textContent = product.group;
      card.querySelector('.market-fineness').textContent = 'عیار ' + number(product.fineness) + ' از هزار';
      card.querySelector('.market-meta').textContent = 'موجودی نمونه: ' + number(product.max) + ' گرم · حداقل سفارش ' + number(product.min) + ' گرم';
      card.querySelector('[data-market-quote]').dataset.marketQuote = product.id;
      card.querySelector('button').addEventListener('click', () => openOrder('buy', product.id));
      Ghobh.icons(card);
      return card;
    }));
  }

  function showMessage(message) {
    const toast = $('#toast');
    window.clearTimeout(toastTimer);
    toast.hidden = false;
    toast.textContent = message;
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 7000);
  }

  function readWeight() {
    const value = digits(weight.value).trim().replace('٫', '.');
    if (!/^\d+(?:\.\d{1,2})?$/u.test(value)) return NaN;
    return Number(value);
  }

  function activeProduct() {
    return productById(draft.kind === 'sell' ? saleProduct.value : draft.product);
  }

  function weightLimits(product) {
    return draft.kind === 'sell' ? { min: 1, max: 500 } : product;
  }

  function updateEstimate(snapshot = Ghobh.quotes()) {
    if (!orderDialog.open || !draft) return;
    const product = activeProduct();
    const { min, max } = weightLimits(product);
    const rate = productRate(product, snapshot);
    $('#order-product-name').textContent = product.name;
    $('#order-rate').textContent = money(rate);
    $('#weight-range').textContent = 'وزن مجاز: ' + number(min) + ' تا ' + number(max) + ' گرم، حداکثر دو رقم اعشار';
    const grams = readWeight();
    const valid = Number.isFinite(grams) && grams >= min && grams <= max;
    $('#order-estimate').textContent = valid ? money(Math.round(grams * rate)) : '—';
  }

  function openOrder(kind, product) {
    if (!signedIn) return;
    draft = { kind, product };
    orderForm.reset();
    weight.removeAttribute('aria-invalid');
    $('#order-error').hidden = true;
    $('#sale-product-field').hidden = kind !== 'sell';
    $('#order-dialog-title').textContent = kind === 'sell' ? 'درخواست فروش آب‌شده' : 'ثبت سفارش خرید';
    orderDialog.showModal();
    (kind === 'sell' ? saleProduct : weight).focus();
    updateEstimate();
  }

  function openDetails(order) {
    if (!order || !signedIn) return;
    $('#details-id').textContent = order.id;
    $('#details-status').replaceChildren(statusBadge(order.status));
    const facts = [
      ['محصول', productById(order.product).name], ['نوع سفارش', kinds[order.kind]],
      ['زمان ثبت سفارش', date(order.at) + '، ' + time(order.at)],
      ['عیار', finenessLabel(order)], ['وزن', number(order.grams) + ' گرم'],
      [order.status === 'completed' ? 'نرخ ' + kinds[order.kind] + ' هر گرم' : 'نرخ هر گرم هنگام ثبت', money(order.rate)],
      [order.status === 'completed' ? 'مبلغ معامله' : 'برآورد هنگام ثبت', money(orderTotal(order))]
    ];
    $('#details-facts').replaceChildren(...facts.map(([label, value]) => {
      const row = element('div');
      row.append(element('dt', label), element('dd', value));
      return row;
    }));
    $('#details-notes').hidden = !order.notes;
    $('#details-notes').textContent = 'توضیحات: ' + order.notes;
    detailsDialog.showModal();
  }

  function renderView({ focus = false } = {}) {
    if (!signedIn) return;
    const route = location.hash === '#ledger' ? 'reports' : location.hash.slice(1);
    const currentView = views.includes(route) ? route : 'overview';
    if (currentView !== 'orders') $('#toast').hidden = true;
    document.querySelectorAll('.panel-view').forEach(section => {
      section.hidden = section.id !== 'view-' + currentView;
    });
    document.querySelectorAll('[data-route]').forEach(link => {
      if (link.dataset.route === currentView) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (focus) {
      $('#' + currentView + '-title').focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  function setSession(active, focus = false) {
    signedIn = active;
    login.hidden = active;
    dashboard.hidden = !active;
    try {
      if (active) sessionStorage.setItem(sessionKey, 'active');
      else sessionStorage.removeItem(sessionKey);
    } catch { /* The demo can run in memory when session storage is disabled. */ }
    if (active) {
      savedOrders = storageAvailable ? loadSavedOrders() : savedOrders;
      renderOrders();
      renderReport();
      renderView({ focus });
    } else {
      if (orderDialog.open) orderDialog.close();
      if (detailsDialog.open) detailsDialog.close();
      $('#toast').hidden = true;
      if (focus) $('#login-title').focus();
    }
  }

  loginForm.addEventListener('submit', event => {
    event.preventDefault();
    const inputPhone = digits(phone.value).replace(/[\s()-]/gu, '').replace(/^(?:\+98|0098)/u, '0');
    const error = $('#login-error');
    if (inputPhone !== account.phone || password.value !== account.password) {
      error.hidden = false;
      error.textContent = 'شماره همراه یا رمز عبور درست نیست. برای تست از حساب نمایشی استفاده کنید.';
      return;
    }
    error.hidden = true;
    loginForm.reset();
    password.type = 'password';
    $('#toggle-password').setAttribute('aria-pressed', 'false');
    setSession(true, true);
  });

  $('#fill-demo').addEventListener('click', () => {
    phone.value = account.phone;
    password.value = account.password;
    $('#login-error').hidden = true;
    loginForm.querySelector('[type="submit"]').focus();
  });
  $('#toggle-password').addEventListener('click', () => {
    const show = password.type === 'password';
    password.type = show ? 'text' : 'password';
    $('#toggle-password').setAttribute('aria-pressed', String(show));
  });
  $('#logout').addEventListener('click', () => {
    history.replaceState(null, '', location.pathname + location.search);
    setSession(false, true);
  });
  window.addEventListener('hashchange', () => {
    if (views.includes(location.hash.slice(1)) || ['#ledger', ''].includes(location.hash)) renderView({ focus: true });
  });
  window.addEventListener('storage', event => {
    if (signedIn && storageAvailable && (event.key?.startsWith(orderPrefix) || event.key === null)) {
      savedOrders = loadSavedOrders();
      renderOrders();
    }
  });
  orderFilter.addEventListener('change', renderOrders);
  reportFilter.addEventListener('change', renderReport);
  $('#sell-request').addEventListener('click', () => openOrder('sell', 'm750'));
  saleProduct.addEventListener('change', () => updateEstimate());
  orderForm.addEventListener('input', () => {
    weight.removeAttribute('aria-invalid');
    $('#order-error').hidden = true;
    updateEstimate();
  });
  orderForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!signedIn || !draft) return;
    const product = activeProduct();
    const { min, max } = weightLimits(product);
    const grams = readWeight();
    if (!Number.isFinite(grams) || grams < min || grams > max) {
      const error = $('#order-error');
      error.hidden = false;
      error.textContent = 'وزن را در بازهٔ مجاز و با حداکثر دو رقم اعشار وارد کنید.';
      weight.setAttribute('aria-invalid', 'true');
      weight.focus();
      return;
    }
    const id = 'Q-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const snapshot = Ghobh.quotes();
    const order = {
      id, kind: draft.kind, product: product.id, fineness: product.fineness, grams, rate: productRate(product, snapshot),
      at: new Date().toISOString(), status: 'pending', notes: $('#order-notes').value.trim()
    };
    if (storageAvailable) {
      try {
        localStorage.setItem(orderPrefix + id, JSON.stringify(order));
        savedOrders = loadSavedOrders();
      } catch { storageAvailable = false; }
    }
    if (!storageAvailable) savedOrders.unshift(order);
    orderFilter.value = 'all';
    orderDialog.close();
    draft = null;
    renderOrders();
    location.hash = 'orders';
    showMessage(storageAvailable ? 'درخواست ثبت شد و در انتظار بررسی است.' : 'درخواست برای این بازدید ثبت شد. ذخیرهٔ مرورگر در دسترس نیست.');
  });

  renderMarket();
  Ghobh.watchQuotes(snapshot => {
    document.querySelectorAll('[data-market-quote]').forEach(node => {
      node.textContent = number(productRate(productById(node.dataset.marketQuote), snapshot));
    });
    updateEstimate(snapshot);
  });
  try { setSession(sessionStorage.getItem(sessionKey) === 'active'); }
  catch { setSession(false); }
})();
