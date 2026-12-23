const form = document.getElementById('item-form');
const nameInput = document.getElementById('item-name');
const qtyInput = document.getElementById('item-qty');
const priceInput = document.getElementById('item-price');
const listEl = document.getElementById('shopping-list');
const emptyStateEl = document.getElementById('empty-state');
const itemCountEl = document.getElementById('item-count');
const grandTotalEl = document.getElementById('grand-total');
const clearAllBtn = document.getElementById('clear-all-btn');
const budgetInput = document.getElementById('budget-input');
const remainingBudgetEl = document.getElementById('remaining-budget');
const menuBtn = document.getElementById('menu-btn');
const closeMenuBtn = document.getElementById('close-menu-btn');
const sideMenu = document.getElementById('side-menu');
const menuBackdrop = document.getElementById('menu-backdrop');
const menuResetBtn = document.getElementById('menu-reset-btn');
const menuClearBoughtBtn = document.getElementById('menu-clear-bought-btn');
const menuClearAllBtn = document.getElementById('menu-clear-all-btn');

const STORAGE_KEY = 'shopping-list-items';
const DEFAULT_ITEMS = [
  { id: 1, name: 'Milk', quantity: 2, price: 280, bought: false },
  { id: 2, name: 'Eggs', quantity: 1, price: 450, bought: false },
  { id: 3, name: 'Bread', quantity: 1, price: 180, bought: false },
];

// Load saved items from localStorage, or fall back to the 3 sample items
function loadItems() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return DEFAULT_ITEMS.map((item) => ({ ...item }));
  }
  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Ignore invalid JSON and use sample items
  }
  return DEFAULT_ITEMS.map((item) => ({ ...item }));
}

let items = loadItems();
let nextId = items.reduce((max, item) => Math.max(max, item.id || 0), 0) + 1;

// Save the current items list to localStorage as JSON
function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

// Format a number as a "Rs 1,500" currency string
function formatPKR(amount) {
  const formatted = Number(amount).toLocaleString('en-US', {
    maximumFractionDigits: 2,
  });
  return `Rs ${formatted}`;
}

// Update the remaining budget text and over-budget style
function updateBudget(grandTotal) {
  const budget = Number(budgetInput.value) || 0;
  const remaining = budget - grandTotal;
  remainingBudgetEl.textContent = `Remaining: ${formatPKR(remaining)}`;
  remainingBudgetEl.classList.toggle('over-budget', grandTotal > budget);
}

// Redraw the item list, item count, and grand total
function render() {
  itemCountEl.textContent = String(items.length);
  clearAllBtn.disabled = items.length === 0;
  emptyStateEl.hidden = items.length > 0;

  listEl.innerHTML = '';

  let grandTotal = 0;

  for (const item of items) {
    const lineTotal = item.quantity * item.price;
    grandTotal += lineTotal;

    const li = document.createElement('li');
    li.className = item.bought ? 'item-row bought' : 'item-row';
    li.dataset.id = String(item.id);

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'item-checkbox';
    checkbox.checked = item.bought;
    checkbox.setAttribute('aria-label', `Mark ${item.name} as bought`);

    const details = document.createElement('div');
    details.className = 'item-details';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'item-name';
    nameSpan.textContent = item.name;

    const metaSpan = document.createElement('span');
    metaSpan.className = 'item-meta';
    metaSpan.textContent = `${item.quantity} \u00d7 ${formatPKR(item.price)}`;

    details.append(nameSpan, metaSpan);

    const totalSpan = document.createElement('span');
    totalSpan.className = 'item-total';
    totalSpan.textContent = formatPKR(lineTotal);

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.setAttribute('aria-label', `Delete ${item.name}`);

    li.append(checkbox, details, totalSpan, deleteBtn);
    listEl.appendChild(li);
  }

  grandTotalEl.textContent = formatPKR(grandTotal);
  updateBudget(grandTotal);
}

// Handle adding a new item from the form
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const quantity = Number(qtyInput.value);
  const price = Number(priceInput.value);

  if (!name) {
    nameInput.focus();
    return;
  }

  if (!Number.isFinite(quantity) || quantity < 1) {
    qtyInput.focus();
    return;
  }

  if (!Number.isFinite(price) || price < 0) {
    priceInput.focus();
    return;
  }

  items.push({
    id: nextId++,
    name,
    quantity,
    price,
    bought: false,
  });

  form.reset();
  qtyInput.value = '1';
  nameInput.focus();
  saveItems();
  render();
});

// Toggle an item's bought state when its checkbox changes
listEl.addEventListener('change', (event) => {
  if (!event.target.classList.contains('item-checkbox')) {
    return;
  }
  const row = event.target.closest('.item-row');
  if (!row) return;

  const id = Number(row.dataset.id);
  const item = items.find((entry) => entry.id === id);
  if (item) {
    item.bought = event.target.checked;
    saveItems();
    render();
  }
});

// Remove an item when its Delete button is clicked
listEl.addEventListener('click', (event) => {
  if (!event.target.classList.contains('btn-delete')) {
    return;
  }
  const row = event.target.closest('.item-row');
  if (!row) return;

  const id = Number(row.dataset.id);
  items = items.filter((entry) => entry.id !== id);
  saveItems();
  render();
});

// Confirm and clear all items when Clear all is clicked
clearAllBtn.addEventListener('click', () => {
  if (items.length === 0) return;
  if (window.confirm('Are you sure?')) {
    items = [];
    saveItems();
    render();
  }
});

// Recalculate remaining budget when the budget input changes
budgetInput.addEventListener('input', render);

// Open the sliding menu drawer
function openMenu() {
  sideMenu.classList.add('open');
  sideMenu.setAttribute('aria-hidden', 'false');
  menuBackdrop.hidden = false;
}

// Close the sliding menu drawer
function closeMenu() {
  sideMenu.classList.remove('open');
  sideMenu.setAttribute('aria-hidden', 'true');
  menuBackdrop.hidden = true;
}

// Wire up sliding menu open and close controls
menuBtn.addEventListener('click', openMenu);
closeMenuBtn.addEventListener('click', closeMenu);
menuBackdrop.addEventListener('click', closeMenu);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && sideMenu.classList.contains('open')) {
    closeMenu();
  }
});

// Reset the list back to the 3 sample items from the menu
menuResetBtn.addEventListener('click', () => {
  items = DEFAULT_ITEMS.map((item) => ({ ...item }));
  nextId = 4;
  saveItems();
  render();
  closeMenu();
});

// Remove only bought items from the menu
menuClearBoughtBtn.addEventListener('click', () => {
  items = items.filter((item) => !item.bought);
  saveItems();
  render();
  closeMenu();
});

// Clear all items from the menu with confirmation
menuClearAllBtn.addEventListener('click', () => {
  if (items.length === 0) {
    closeMenu();
    return;
  }
  if (window.confirm('Are you sure?')) {
    items = [];
    saveItems();
    render();
  }
  closeMenu();
});

render();
