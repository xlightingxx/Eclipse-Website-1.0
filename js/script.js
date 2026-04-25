/** Eclipse SMP — Shared Logic */

/* ========== AUTHENTICATION ========== */
const AUTH_KEY = 'eclipse_auth';
const CART_KEY = 'eclipse_cart';

function isLoggedIn() {
  return !!localStorage.getItem(AUTH_KEY);
}

function getUser() {
  try { return JSON.parse(localStorage.getItem(AUTH_KEY)); } catch { return null; }
}

function setAuth(user) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  updateNav();
}

function logout() {
  localStorage.removeItem(AUTH_KEY);
  updateNav();
  showToast('👋 Logged out successfully');
  if (document.getElementById('authGuard')) {
    location.reload();
  }
}

function updateNav() {
  const nav = document.getElementById('navAuth');
  if (!nav) return;
  if (isLoggedIn()) {
    const user = getUser();
    nav.innerHTML = `
      <div class="user-badge">
        <span>👤</span>
        <span>${user ? user.username : 'User'}</span>
      </div>
      <button class="btn btn-secondary" onclick="window.location.href='checkout.html'">🛒 Cart</button>
      <button class="logout-btn" onclick="logout()">Logout</button>
    `;
  } else {
    nav.innerHTML = `
      <button class="btn btn-secondary" onclick="openModal('loginModal')">Login</button>
      <button class="btn btn-primary" onclick="openModal('registerModal')">Register</button>
    `;
  }
}

/* ========== CART ========== */
function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(type, id, name, price) {
  if (!isLoggedIn()) {
    showToast('🔒 Please login to add items');
    openModal('loginModal');
    return;
  }
  const cart = getCart();
  cart.push({ type, id, name, price });
  saveCart(cart);
  showToast(`✅ Added ${name} to cart`);
}

/* ========== UI HELPERS ========== */
function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('active');
  document.body.style.overflow = '';
}

function switchModal(closeId, openId) {
  closeModal(closeId);
  setTimeout(() => openModal(openId), 150);
}

function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.transition = 'opacity 0.3s';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function copyIP() {
  navigator.clipboard.writeText('eclipsesmp.plodiumon.top').then(() => {
    showToast('📋 Server IP copied!');
  }).catch(() => {
    showToast('Server IP: eclipsesmp.plodiumon.top');
  });
}

/* ========== FORM HANDLERS ========== */
function handleLogin(e) {
  e.preventDefault();
  const user = document.getElementById('loginUser').value.trim();
  setAuth({ username: user, email: user });
  closeModal('loginModal');
  showToast('👋 Welcome back, ' + user + '!');
  if (document.getElementById('storeContent') || document.getElementById('checkoutContent')) {
    location.reload();
  }
}

function handleRegister(e) {
  e.preventDefault();
  const user = document.getElementById('regUser').value.trim();
  setAuth({ username: user, email: document.getElementById('regEmail').value.trim() });
  closeModal('registerModal');
  showToast('🎉 Account created! Welcome, ' + user + '!');
  if (document.getElementById('storeContent') || document.getElementById('checkoutContent')) {
    location.reload();
  }
}

function handleForgot(e) {
  e.preventDefault();
  closeModal('forgotModal');
  showToast('📧 If an account exists, a reset link has been sent.');
}

/* ========== PROTECTED PAGE GUARD ========== */
function checkAuth(requireAuth) {
  updateNav();
  if (!requireAuth) return;
  const guard = document.getElementById('authGuard');
  const content = document.getElementById('storeContent') || document.getElementById('checkoutContent');
  if (!guard || !content) return;
  if (!isLoggedIn()) {
    guard.style.display = 'block';
    content.style.display = 'none';
  } else {
    guard.style.display = 'none';
    content.style.display = 'block';
  }
}

/* Close modals on outside click */
window.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    closeModal(e.target.id);
  }
});

/* Init nav on page load */
document.addEventListener('DOMContentLoaded', () => {
  updateNav();
});

