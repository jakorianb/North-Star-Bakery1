'use strict';
const products = [
  { id: 'loaf', name: 'Signature Loaf' },
  { id: 'croissant', name: 'Croissant' },
  { id: 'cake', name: 'Celebration Cake' }
];
const storageKey = 'north-star-favorites';
let favorites = [];
function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(saved) ? products.filter(p => saved.includes(p.id)).map(p => p.id) : [];
  } catch { return []; }
}
function saveFavorites() {
  try { localStorage.setItem(storageKey, JSON.stringify(favorites)); return true; }
  catch { return false; }
}
function renderFavorites(message) {
  const options = document.querySelector('#favorite-options');
  const list = document.querySelector('#favorite-list');
  options.replaceChildren(); list.replaceChildren();
  products.forEach(product => {
    const selected = favorites.includes(product.id);
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.product = product.id;
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = `${selected ? 'Remove' : 'Save'} ${product.name}`;
    button.addEventListener('click', () => toggleFavorite(product.id));
    options.append(button);
    if (selected) { const li = document.createElement('li'); li.textContent = product.name; list.append(li); }
  });
  document.querySelector('#favorite-count').textContent = favorites.length;
  document.querySelector('#favorite-status').textContent = message;
}
function toggleFavorite(id) {
  const selected = favorites.includes(id);
  favorites = selected ? favorites.filter(item => item !== id) : [...favorites, id];
  const saved = saveFavorites();
  renderFavorites(saved ? (selected ? 'Favorite removed.' : 'Favorite saved.') : 'Updated for this visit; browser storage unavailable.');
  document.querySelector(`[data-product="${id}"]`).focus();
}
const validationRules = [
  { id: 'name', check: el => el.value.trim() ? '' : 'Please enter your name.' },
  { id: 'email', check: el => !el.value.trim() ? 'Please enter your email.' : el.validity.typeMismatch ? 'Enter a valid email address.' : '' },
  { id: 'request', check: el => el.value ? '' : 'Choose a request type.' },
  { id: 'pickup', check: el => document.querySelector('#request').value === 'preorder' && !el.value ? 'Choose a pickup date for your pre-order.' : '' },
  { id: 'details', check: el => el.value.trim().length < 10 ? 'Enter at least 10 characters describing your request.' : '' }
];
function validateField(rule) {
  const field = document.getElementById(rule.id);
  const message = rule.check(field);
  document.getElementById(`${rule.id}-error`).textContent = message;
  field.setAttribute('aria-invalid', String(Boolean(message)));
  return !message;
}
function initializeForm(form) {
  // Native validation can stop submit before custom inline messages appear.
  // Enable custom handling only when JavaScript is available.
  form.noValidate = true;
  let attempted = false;
  form.addEventListener('submit', event => {
    event.preventDefault(); attempted = true;
    const results = validationRules.map(validateField);
    const valid = results.every(Boolean);
    document.querySelector('#form-status').textContent = valid ? 'Request details are valid. This demo does not send requests.' : 'Please correct the highlighted fields.';
    if (!valid) form.querySelector('[aria-invalid="true"]').focus();
  });
  form.addEventListener('input', () => { if (attempted) { validationRules.forEach(validateField); document.querySelector('#form-status').textContent = ''; } });
  form.addEventListener('change', () => { if (attempted) validationRules.forEach(validateField); });
}
if (document.querySelector('#favorites')) {
  favorites = loadFavorites();
  renderFavorites(favorites.length ? 'Your saved favorites were restored.' : 'No favorites yet. Choose an item to save.');
}
const form = document.querySelector('#request-form');
if (form) initializeForm(form);
