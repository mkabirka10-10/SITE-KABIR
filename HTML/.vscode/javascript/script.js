// ============================================
// SENE LUXE — Old Money Africain
// Main JavaScript
// ============================================

// ---- CART STATE ----
const CART_KEY = 'seneluxe_cart';

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(product) {
  const cart = getCart();
  const existing = cart.find(i => i.id === product.id && i.size === product.size);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart(cart);
  updateCartCount();
  showToast('Produit ajouté', `${product.name} — ${product.size}`);
}

function removeFromCart(id, size) {
  let cart = getCart().filter(i => !(i.id === id && i.size === size));
  saveCart(cart);
  updateCartCount();
}

function updateQty(id, size, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id && i.size === size);
  if (item) {
    item.qty = Math.max(1, item.qty + delta);
    saveCart(cart);
  }
}

function getCartTotal() {
  return getCart().reduce((sum, i) => sum + i.price * i.qty, 0);
}

function getCartCount() {
  return getCart().reduce((sum, i) => sum + i.qty, 0);
}

function updateCartCount() {
  const count = getCartCount();
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'flex' : 'none';
  });
}

// ---- TOAST ----
function showToast(title, subtitle = '') {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <span class="toast-icon">✦</span>
      <div class="toast-text">
        <strong class="toast-title"></strong>
        <span class="toast-sub"></span>
      </div>
    `;
    document.body.appendChild(toast);
  }
  toast.querySelector('.toast-title').textContent = title;
  toast.querySelector('.toast-sub').textContent = subtitle;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ---- NAVBAR ----
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  const isLight = navbar.classList.contains('light');

  function handleScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleScroll);
  handleScroll();

  // Hamburger
  const hamburger = document.querySelector('.nav-hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const menuClose = document.querySelector('.menu-close');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => mobileMenu.classList.add('open'));
  }
  if (menuClose) {
    menuClose.addEventListener('click', () => mobileMenu.classList.remove('open'));
  }

  // Set active link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    if (link.getAttribute('href') === currentPage) {
      link.classList.add('active');
    }
  });
}

// ---- SCROLL ANIMATIONS ----
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = `${i * 0.08}s`;
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

// ---- FILTER TABS ----
function initFilterTabs() {
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;
      filterProducts(filter);
    });
  });
}

function filterProducts(filter) {
  document.querySelectorAll('.product-card').forEach(card => {
    if (filter === 'all' || card.dataset.category === filter) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
}

// ---- CONTACT FORM ----
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const formWrap = document.querySelector('.contact-form-inner');
    const success = document.querySelector('.form-success');
    if (formWrap) formWrap.style.display = 'none';
    if (success) success.style.display = 'block';
  });
}

// ---- NEWSLETTER ----
function initNewsletter() {
  const form = document.querySelector('.newsletter-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input');
    showToast('Merci !', `${input.value} — Vous êtes inscrit(e)`);
    input.value = '';
  });
}

// ---- CART PAGE ----
function renderCart() {
  const container = document.getElementById('cartItems');
  const emptyState = document.getElementById('cartEmpty');
  const summary = document.getElementById('orderSummary');
  if (!container) return;

  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = '';
    if (emptyState) emptyState.style.display = 'block';
    if (summary) summary.style.display = 'none';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';
  if (summary) summary.style.display = 'block';

  container.innerHTML = cart.map(item => `
    <div class="cart-item fade-in" data-id="${item.id}" data-size="${item.size}">
      <div class="cart-item-image">
        <div class="cart-item-placeholder">${item.emoji || '👘'}</div>
      </div>
      <div class="cart-item-details">
        <p class="cart-item-category">${item.category}</p>
        <h3 class="cart-item-name">${item.name}</h3>
        <p class="cart-item-desc">${item.description || ''}</p>
        <div class="cart-item-meta">
          <div class="meta-item">
            <span class="meta-label">Taille</span>
            <span class="meta-value">${item.size}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Couleur</span>
            <span class="meta-value">${item.color || 'Naturel'}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Matière</span>
            <span class="meta-value">${item.material || 'Bazin riche'}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Origine</span>
            <span class="meta-value">Made in Dakar 🇸🇳</span>
          </div>
        </div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="changeQty('${item.id}','${item.size}',-1)">−</button>
          <span class="qty-value" id="qty-${item.id}-${item.size.replace(/\s/g,'-')}">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.id}','${item.size}',1)">+</button>
        </div>
      </div>
      <div class="cart-item-actions">
        <span class="cart-item-price">${formatPrice(item.price * item.qty)}</span>
        <button class="remove-btn" onclick="removeItem('${item.id}','${item.size}')">Retirer</button>
      </div>
    </div>
  `).join('');

  updateSummary();
  initScrollAnimations();
}

function changeQty(id, size, delta) {
  updateQty(id, size, delta);
  renderCart();
  updateCartCount();
}

function removeItem(id, size) {
  removeFromCart(id, size);
  renderCart();
}

function updateSummary() {
  const cart = getCart();
  const subtotal = getCartTotal();
  const shipping = subtotal > 50000 ? 0 : 3500;
  const total = subtotal + shipping;

  const el = id => document.getElementById(id);
  if (el('subtotal')) el('subtotal').textContent = formatPrice(subtotal);
  if (el('shipping')) el('shipping').textContent = shipping === 0 ? 'Gratuit' : formatPrice(shipping);
  if (el('total')) el('total').textContent = formatPrice(total);
  if (el('itemCount')) el('itemCount').textContent = `${getCartCount()} article${getCartCount() > 1 ? 's' : ''}`;
}

function formatPrice(price) {
  return price.toLocaleString('fr-SN') + ' FCFA';
}

function checkout() {
  if (getCartCount() === 0) return;
  showToast('Commande envoyée', 'Nous vous contacterons rapidement');
  saveCart([]);
  updateCartCount();
  setTimeout(() => renderCart(), 1000);
}

function applyPromo() {
  const input = document.getElementById('promoCode');
  if (!input) return;
  const code = input.value.trim().toUpperCase();
  if (code === 'SENELUXE10') {
    showToast('Code appliqué !', '10% de réduction');
  } else {
    showToast('Code invalide', 'Vérifiez votre code promo');
  }
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollAnimations();
  initFilterTabs();
  initContactForm();
  initNewsletter();
  updateCartCount();

  // Cart page specific
  if (document.getElementById('cartItems')) {
    renderCart();
  }
});