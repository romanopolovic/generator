const STORAGE_KEY = 'modern-invoice-studio-v1';
const restrictedBrands = [
  'nike', 'adidas', 'apple', 'samsung', 'gucci', 'prada', 'louis vuitton', 'zara', 'h&m', 'hm',
  'puma', 'reebok', 'new balance', 'converse', 'balenciaga', 'chanel', 'dior', 'tesla', 'sony'
];

const formRefs = {
  sellerName: document.getElementById('sellerName'),
  sellerEmail: document.getElementById('sellerEmail'),
  sellerPhone: document.getElementById('sellerPhone'),
  sellerWebsite: document.getElementById('sellerWebsite'),
  sellerAddress: document.getElementById('sellerAddress'),
  sellerTaxId: document.getElementById('sellerTaxId'),
  sellerBank: document.getElementById('sellerBank'),
  buyerName: document.getElementById('buyerName'),
  buyerEmail: document.getElementById('buyerEmail'),
  buyerPhone: document.getElementById('buyerPhone'),
  buyerId: document.getElementById('buyerId'),
  buyerAddress: document.getElementById('buyerAddress'),
  invoiceNumber: document.getElementById('invoiceNumber'),
  issueDate: document.getElementById('issueDate'),
  dueDate: document.getElementById('dueDate'),
  currency: document.getElementById('currency'),
  invoiceStatus: document.getElementById('invoiceStatus'),
  orderRef: document.getElementById('orderRef'),
  shipping: document.getElementById('shipping'),
  discount: document.getElementById('discount'),
  taxRate: document.getElementById('taxRate'),
  notes: document.getElementById('notes'),
  footerNote: document.getElementById('footerNote'),
};

const itemsContainer = document.getElementById('itemsContainer');
const itemTemplate = document.getElementById('itemTemplate');
const preview = document.getElementById('invoicePreview');
const addItemBtn = document.getElementById('addItemBtn');
const printBtn = document.getElementById('printBtn');
const loadDemoBtn = document.getElementById('loadDemoBtn');
const resetBtn = document.getElementById('resetBtn');
const copySummaryBtn = document.getElementById('copySummaryBtn');

const today = new Date();
const plusDays = (date, days) => {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
};

const formatDateInput = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const defaultState = {
  sellerName: 'Blue Market Studio',
  sellerEmail: 'info@bluemarketstudio.com',
  sellerPhone: '+387 61 220 220',
  sellerWebsite: 'www.bluemarketstudio.com',
  sellerAddress: 'Trg inovacija 12, Sarajevo, BiH',
  sellerTaxId: 'VAT / ID: 123456789',
  sellerBank: 'IBAN: BA39 1234 5678 9012 3456',
  buyerName: '',
  buyerEmail: '',
  buyerPhone: '',
  buyerId: '',
  buyerAddress: '',
  invoiceNumber: `INV-${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}-001`,
  issueDate: formatDateInput(today),
  dueDate: formatDateInput(plusDays(today, 7)),
  currency: 'EUR',
  invoiceStatus: 'UNPAID',
  orderRef: '',
  shipping: '0',
  discount: '0',
  taxRate: '17',
  notes: 'Hvala na povjerenju. Molimo provjerite podatke prije slanja kupcu.',
  footerNote: 'Ovaj dokument je namijenjen za legalnu internu poslovnu upotrebu ili za tvoj vlastiti brend.',
  items: [
    {
      name: 'Premium proizvod',
      sku: 'SKU-001',
      desc: 'Opis proizvoda, boja, veličina ili model',
      qty: '1',
      price: '149.90',
      discount: '0',
    },
  ],
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return structuredClone(defaultState);
    return {
      ...structuredClone(defaultState),
      ...saved,
      items: Array.isArray(saved.items) && saved.items.length ? saved.items : structuredClone(defaultState.items),
    };
  } catch {
    return structuredClone(defaultState);
  }
}

let state = loadState();

function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2400);
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function safeNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getCurrencyParts(currency) {
  const map = {
    EUR: { locale: 'de-DE', currency: 'EUR' },
    USD: { locale: 'en-US', currency: 'USD' },
    BAM: { locale: 'bs-BA', currency: 'BAM' },
    RSD: { locale: 'sr-RS', currency: 'RSD' },
    HRK: { locale: 'hr-HR', currency: 'EUR' },
    CHF: { locale: 'de-CH', currency: 'CHF' },
  };
  return map[currency] || { locale: 'en-US', currency: 'EUR' };
}

function formatMoney(amount) {
  const { locale, currency } = getCurrencyParts(state.currency);
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function statusLabel(status) {
  return {
    UNPAID: 'Neplaćeno',
    PAID: 'Plaćeno',
    PARTIAL: 'Djelimično plaćeno',
    PROFORMA: 'Proforma',
  }[status] || status;
}

function brandInitials(name) {
  const cleaned = (name || 'BM').trim();
  if (!cleaned) return 'BM';
  const parts = cleaned.split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() || '').join('');
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function containsRestrictedBrand(value) {
  const lower = String(value || '').toLowerCase();
  return restrictedBrands.find((brand) => lower.includes(brand));
}

function validateSellerNameSilently() {
  const match = containsRestrictedBrand(state.sellerName);
  if (match) {
    state.sellerName = 'Tvoj Vlastiti Brend';
    formRefs.sellerName.value = state.sellerName;
    showToast(`Blokirano korištenje tuđeg brenda: ${match}`);
  }
}

function mountStateToForm() {
  Object.entries(formRefs).forEach(([key, element]) => {
    if (element) {
      element.value = state[key] ?? '';
    }
  });
  renderItemsEditor();
}

function createEmptyItem() {
  return {
    name: '',
    sku: '',
    desc: '',
    qty: '1',
    price: '0',
    discount: '0',
  };
}

function renderItemsEditor() {
  itemsContainer.innerHTML = '';
  state.items.forEach((item, index) => {
    const node = itemTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector('.item-name').value = item.name || '';
    node.querySelector('.item-sku').value = item.sku || '';
    node.querySelector('.item-desc').value = item.desc || '';
    node.querySelector('.item-qty').value = item.qty || '1';
    node.querySelector('.item-price').value = item.price || '0';
    node.querySelector('.item-discount').value = item.discount || '0';

    node.querySelector('.remove-item').addEventListener('click', () => {
      state.items.splice(index, 1);
      if (!state.items.length) state.items.push(createEmptyItem());
      sync();
    });

    node.querySelectorAll('input').forEach((input) => {
      input.addEventListener('input', () => {
        state.items[index] = {
          name: node.querySelector('.item-name').value,
          sku: node.querySelector('.item-sku').value,
          desc: node.querySelector('.item-desc').value,
          qty: node.querySelector('.item-qty').value,
          price: node.querySelector('.item-price').value,
          discount: node.querySelector('.item-discount').value,
        };
        sync(false);
      });
    });

    itemsContainer.appendChild(node);
  });
}

function computeTotals() {
  const subtotal = state.items.reduce((sum, item) => {
    const qty = Math.max(0, safeNumber(item.qty));
    const price = Math.max(0, safeNumber(item.price));
    const rowDiscount = Math.max(0, safeNumber(item.discount));
    return sum + Math.max(0, qty * price - rowDiscount);
  }, 0);

  const shipping = Math.max(0, safeNumber(state.shipping));
  const discount = Math.max(0, safeNumber(state.discount));
  const taxBase = Math.max(0, subtotal + shipping - discount);
  const tax = taxBase * (Math.max(0, safeNumber(state.taxRate)) / 100);
  const total = taxBase + tax;

  return { subtotal, shipping, discount, tax, total };
}

function metaLine(label, value) {
  return `
    <div class="meta-card">
      <strong>${escapeHtml(label)}</strong>
      <div>${escapeHtml(value || '—')}</div>
    </div>
  `;
}

function renderPreview() {
  validateSellerNameSilently();
  const totals = computeTotals();
  const itemsMarkup = state.items
    .map((item) => {
      const qty = Math.max(0, safeNumber(item.qty));
      const price = Math.max(0, safeNumber(item.price));
      const rowDiscount = Math.max(0, safeNumber(item.discount));
      const total = Math.max(0, qty * price - rowDiscount);
      return `
        <tr>
          <td>
            <span class="item-name-main">${escapeHtml(item.name || 'Stavka')}</span>
            <span class="item-sub">${escapeHtml(item.sku || 'Bez SKU')}</span>
            <span class="item-sub">${escapeHtml(item.desc || 'Bez dodatnog opisa')}</span>
          </td>
          <td>${qty}</td>
          <td class="t-right">${formatMoney(price)}</td>
          <td class="t-right">${formatMoney(rowDiscount)}</td>
          <td class="t-right">${formatMoney(total)}</td>
        </tr>
      `;
    })
    .join('');

  preview.innerHTML = `
    <article class="invoice-paper">
      <div class="watermark">PRO FORMA / DEMO</div>

      <header class="invoice-header">
        <div class="brand-block">
          <div class="brand-mark">${escapeHtml(brandInitials(state.sellerName))}</div>
          <div>
            <h3>${escapeHtml(state.sellerName || 'Tvoj Vlastiti Brend')}</h3>
            <div class="brand-meta">${escapeHtml(state.sellerAddress || 'Dodaj adresu')}</div>
            <div class="brand-meta">${escapeHtml(state.sellerEmail || 'Dodaj email')} · ${escapeHtml(state.sellerPhone || 'Dodaj telefon')}</div>
            <div class="brand-meta">${escapeHtml(state.sellerWebsite || '')}</div>
          </div>
        </div>

        <div class="invoice-title">
          <h2>RAČUN</h2>
          <div class="status-pill ${escapeHtml(state.invoiceStatus)}">${escapeHtml(statusLabel(state.invoiceStatus))}</div>
          <div class="meta-lines" style="margin-top:10px;">
            Kreirano za vlastitu poslovnu upotrebu<br />
            Bez imitacije službenih retail računa trećih brendova
          </div>
        </div>
      </header>

      <section class="meta-grid">
        ${metaLine('Broj računa', state.invoiceNumber)}
        ${metaLine('Datum izdavanja', state.issueDate)}
        ${metaLine('Rok plaćanja', state.dueDate)}
        ${metaLine('Referenca', state.orderRef || '—')}
      </section>

      <section class="parties-grid">
        <div class="party-card">
          <strong>Prodavač</strong>
          <h4>${escapeHtml(state.sellerName || 'Tvoj brend')}</h4>
          <p>${escapeHtml(state.sellerAddress || '—')}</p>
          <p>${escapeHtml(state.sellerEmail || '—')}</p>
          <p>${escapeHtml(state.sellerPhone || '—')}</p>
          <p>${escapeHtml(state.sellerTaxId || '—')}</p>
          <p>${escapeHtml(state.sellerBank || '—')}</p>
        </div>
        <div class="party-card">
          <strong>Kupac</strong>
          <h4>${escapeHtml(state.buyerName || 'Kupac nije unesen')}</h4>
          <p>${escapeHtml(state.buyerAddress || '—')}</p>
          <p>${escapeHtml(state.buyerEmail || '—')}</p>
          <p>${escapeHtml(state.buyerPhone || '—')}</p>
          <p>${escapeHtml(state.buyerId || '—')}</p>
        </div>
      </section>

      <section class="items-table-wrap">
        <table class="items-table">
          <thead>
            <tr>
              <th>Proizvod</th>
              <th>Količina</th>
              <th class="t-right">Cijena</th>
              <th class="t-right">Popust</th>
              <th class="t-right">Ukupno</th>
            </tr>
          </thead>
          <tbody>
            ${itemsMarkup}
          </tbody>
        </table>
      </section>

      <section class="summary-grid">
        <div class="notes-card">
          <strong>Napomena</strong>
          <div class="muted">${escapeHtml(state.notes || 'Bez dodatnih napomena.')}</div>
        </div>

        <div class="summary-card">
          <strong>Obračun</strong>
          <div class="summary-list">
            <div class="summary-line"><span>Međuzbir</span><span>${formatMoney(totals.subtotal)}</span></div>
            <div class="summary-line"><span>Dostava</span><span>${formatMoney(totals.shipping)}</span></div>
            <div class="summary-line"><span>Popust</span><span>- ${formatMoney(totals.discount)}</span></div>
            <div class="summary-line"><span>Porez (${escapeHtml(state.taxRate || '0')}%)</span><span>${formatMoney(totals.tax)}</span></div>
            <div class="summary-total"><span>Ukupno</span><span>${formatMoney(totals.total)}</span></div>
          </div>
        </div>
      </section>

      <footer class="invoice-footer">
        <div>${escapeHtml(state.footerNote || '')}</div>
        <div class="disclaimer">
          Ovaj dokument je jasno označen kao vlastiti / demo račun i nije službeni račun Nike, Adidas, Apple ili bilo kojeg drugog trećeg brenda.
        </div>
      </footer>
    </article>
  `;
}

function collectFormIntoState() {
  Object.entries(formRefs).forEach(([key, element]) => {
    state[key] = element.value;
  });
}

function sync(reRenderItems = true) {
  collectFormIntoState();
  persist();
  if (reRenderItems) renderItemsEditor();
  renderPreview();
}

Object.entries(formRefs).forEach(([key, element]) => {
  element.addEventListener('input', () => {
    if (key === 'sellerName') {
      const match = containsRestrictedBrand(element.value);
      if (match) {
        showToast(`Ne možeš koristiti naziv trećeg brenda: ${match}`);
      }
    }
    sync(false);
  });
  element.addEventListener('change', () => sync(false));
});

addItemBtn.addEventListener('click', () => {
  state.items.push(createEmptyItem());
  sync();
});

loadDemoBtn.addEventListener('click', () => {
  state = structuredClone(defaultState);
  state.buyerName = 'Ajla K.';
  state.buyerEmail = 'ajla.k@email.com';
  state.buyerPhone = '+387 62 111 222';
  state.buyerAddress = 'Zmaja od Bosne 14, Sarajevo';
  state.orderRef = 'ORDER-2026-119';
  state.items = [
    {
      name: 'Premium Sports Jacket',
      sku: 'BMS-JKT-220',
      desc: 'Tamno plava, veličina M',
      qty: '1',
      price: '129.00',
      discount: '10.00',
    },
    {
      name: 'Wireless Earbuds',
      sku: 'BMS-AUD-102',
      desc: 'Bluetooth, crna boja',
      qty: '2',
      price: '59.50',
      discount: '0',
    },
  ];
  mountStateToForm();
  sync(false);
  showToast('Demo podaci učitani');
});

resetBtn.addEventListener('click', () => {
  state = structuredClone(defaultState);
  mountStateToForm();
  sync(false);
  showToast('Forma je resetovana');
});

printBtn.addEventListener('click', () => {
  renderPreview();
  window.print();
});

copySummaryBtn.addEventListener('click', async () => {
  const totals = computeTotals();
  const summary = [
    `Račun: ${state.invoiceNumber}`,
    `Prodavač: ${state.sellerName}`,
    `Kupac: ${state.buyerName || '—'}`,
    `Ukupno: ${formatMoney(totals.total)}`,
    `Status: ${statusLabel(state.invoiceStatus)}`,
  ].join('\n');

  try {
    await navigator.clipboard.writeText(summary);
    showToast('Sažetak kopiran');
  } catch {
    showToast('Kopiranje nije podržano u ovom browseru');
  }
});

mountStateToForm();
renderPreview();
persist();
