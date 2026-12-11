(() => {
  const products = [
    { code: 'GH-101', name: 'انگشتر هلال', category: 'ring', weight: 5.32, badge: 'منتخب ویترین', description: 'فرم برجسته با خطوط نرم و سطح صیقلی. یک انگشتر پهن که به‌تنهایی هم جلوه دارد.' },
    { code: 'GH-102', name: 'گوشواره طاق', category: 'earring', weight: 4.18, description: 'یک جفت حلقهٔ کوچک با شیارهای منظم که نور را روی قوس گوشواره پخش می‌کنند.' },
    { code: 'GH-103', name: 'دستبند پیوند', category: 'bracelet', weight: 7.64, description: 'زنجیری با حلقه‌های کشیده و سطح صاف که به‌راحتی کنار ساعت یا دستبندهای نازک می‌نشیند.' },
    { code: 'GH-104', name: 'گردنبند چکّه', category: 'necklace', weight: 3.86, description: 'آویز قطره‌ای صیقلی روی یک زنجیر ظریف. مناسب استفادهٔ روزمره یا همراه با زنجیرهای کوتاه‌تر.' },
    { code: 'GH-105', name: 'زنجیر ریسمان', category: 'chain', weight: 4.65, image: 'rope-chain', description: 'زنجیر بافت طنابی با درخشش یکنواخت. ظرافت بافت اجازه می‌دهد آن را جداگانه یا با یک آویز سبک بپوشید.' },
    { code: 'GH-106', name: 'گوشواره برگ', category: 'earring', weight: 3.26, image: 'leaf-earring', description: 'آویز باریک با شیارهای ریز شبیه برگ که در حرکت نور را می‌گیرد.' },
    { code: 'GH-107', name: 'النگوی قوس', category: 'bangle', weight: 12.35, image: 'curve-bangle', description: 'النگوی باز با فرم قوسی و انتهای گرد. برای بررسی اندازه، کد النگو را هنگام تماس اعلام کنید.' },
    { code: 'GH-108', name: 'انگشتر زمرد', category: 'ring', weight: 4.42, image: 'emerald-ring', badge: 'نگین‌دار', description: 'پایهٔ بیضی با نگین سبز و حلقهٔ ظریف. وزن ثبت‌شده، وزن کل قطعه است.' },
    { code: 'GH-109', name: 'نیم‌ست ماه نو', category: 'set', weight: 6.28, image: 'crescent-set', badge: 'سه‌تکه', description: 'یک گردنبند هلالی با دو گوشوارهٔ میخی هماهنگ. وزن ثبت‌شده مربوط به مجموعه است.' },
    { code: 'GH-110', name: 'پلاک گلبرگ', category: 'pendant', weight: 2.74, image: 'rosette-pendant', description: 'پلاک گرد مشبک با نقش گلبرگ. وزن مربوط به خود پلاک است.' },
    { code: 'GH-111', name: 'انگشتر تلاقی', category: 'ring', weight: 3.93, image: 'cross-ring', description: 'دو قوس باریک که در یک فرم به هم می‌رسند. سطح مات و براق در کنار هم دیده می‌شود.' },
    { code: 'GH-112', name: 'گوشواره حلقهٔ کوبیده', category: 'earring', weight: 5.12, image: 'hammered-hoops', description: 'حلقهٔ پهن با بافت کوبیده که بازتاب‌های ریز و متنوع روی طلا ایجاد می‌کند.' }
  ];
  const categories = {
    all: 'همهٔ طلاها', ring: 'انگشتر', earring: 'گوشواره', bracelet: 'دستبند', necklace: 'گردنبند',
    bangle: 'النگو', chain: 'زنجیر', pendant: 'آویز و پلاک', set: 'نیم‌ست'
  };
  const grid = document.querySelector('#products');
  const template = document.querySelector('#product-card');
  const dialog = document.querySelector('#product-dialog');
  const filters = document.querySelector('#product-filters');
  const search = document.querySelector('#product-search');
  const empty = document.querySelector('#product-empty');
  let category = 'all';

  function imageFor(product) {
    return 'assets/images/' + (product.image || product.category) + '.webp';
  }

  function normalize(value) {
    return Ghobh.digits(value).toLowerCase().replace(/ك/g, 'ک').replace(/[يى]/g, 'ی')
      .replace(/\p{Mark}|[\s\u200c\u200d-]/gu, '');
  }

  function renderFilters() {
    Object.entries(categories).forEach(([id, label]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.category = id;
      button.setAttribute('aria-pressed', String(id === category));
      button.textContent = label;
      filters.append(button);
    });
  }

  function openProduct(product) {
    dialog.querySelector('#product-title').textContent = product.name;
    const image = dialog.querySelector('.detail-photo');
    image.src = imageFor(product);
    image.alt = product.name;
    dialog.querySelector('.detail-description').textContent = product.description;
    const code = document.createElement('bdi');
    code.dir = 'ltr';
    code.textContent = product.code;
    dialog.querySelector('[data-product-code]').replaceChildren('کد محصول ', code);
    dialog.querySelector('[data-product-weight]').textContent = Ghobh.number(product.weight) + ' گرم';
    dialog.showModal();
  }

  function render() {
    const terms = search.value.trim().split(/\s+/u).map(normalize).filter(Boolean);
    const visible = products.filter(product => {
      const searchable = normalize(product.name + categories[product.category] + product.code);
      return (category === 'all' || product.category === category) && terms.every(term => searchable.includes(term));
    });
    grid.replaceChildren();
    visible.forEach(product => {
      const card = template.content.cloneNode(true);
      card.querySelector('img').src = imageFor(product);
      card.querySelector('.product-name').textContent = product.name;
      card.querySelector('.product-meta').textContent = '۱۸ عیار · ' + Ghobh.number(product.weight) + ' گرم';
      const badge = card.querySelector('.product-badge');
      badge.hidden = !product.badge;
      badge.textContent = product.badge || '';
      card.querySelector('button').addEventListener('click', () => openProduct(product));
      Ghobh.icons(card);
      grid.append(card);
    });
    document.querySelector('#product-count').textContent = Ghobh.number(visible.length) + ' قطعه';
    empty.hidden = visible.length > 0;
  }

  function setCategory(value) {
    category = value;
    filters.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.category === category));
    });
    render();
  }

  filters.addEventListener('click', event => {
    const selected = event.target.closest('[data-category]');
    if (!selected || selected.getAttribute('aria-pressed') === 'true') return;
    setCategory(selected.dataset.category);
  });
  search.addEventListener('input', render);
  empty.querySelector('button').addEventListener('click', () => {
    search.value = '';
    setCategory('all');
    search.focus();
  });
  renderFilters();
  render();
  Ghobh.watchQuotes();
})();
