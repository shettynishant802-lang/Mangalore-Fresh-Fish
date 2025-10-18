// --- CONFIGURATION ---
const ADMIN_PHONE = "6364101127";
const BUSINESS_WA = "6364101127";
const STORAGE_PRODUCTS = "mf_products_v3";
const STORAGE_SESSION = "mf_session_v3";
const STORAGE_USERS = "mf_users_v3";

const DEFAULT_PRODUCTS = [
  { id:1, name:"Bangda (Mackerel)",  kn:"ಬಾಂಗ್ಗಡ", price:220, img:"./images/bangda.jpg", qty:0 },
  { id:2, name:"Bhotayi (Sardine)", kn:"ಭೋತಾಯಿ", price:180, img:"./images/bhotayi.jpg", qty:0 },
  { id:3, name:"Pomfret", kn:"ಪಾಂಪ್ಲೆಟ್", price:480, img:"./images/pomfret.jpg", qty:0 },
  { id:4, name:"Kingfish (Anjal)", kn:"ಆಂಜಲ್", price:520, img:"./images/kingfish.jpg", qty:0 },
  { id:5, name:"Prawns", kn:"ಚಿಂಗೆ", price:600, img:"./images/prawns.jpg", qty:0 },
  { id:6, name:"Red Snapper", kn:"ಕೆಂಪು ಮೀನು", price:350, img:"./images/red-snapper.jpg", qty:0 },
  { id:7, name:"Tharle", kn:"ತಾರ್ಲಿ", price:350, img:"./images/Tharle.jpg", qty:0 }
];

// --- DATA UTILITIES ---
const loadData = (key, defaultValue = []) => { try { const d = localStorage.getItem(key); return d ? JSON.parse(d) : defaultValue; } catch { return defaultValue; }};
const saveData = (key, data) => localStorage.setItem(key, JSON.stringify(data));
const getSession = () => loadData(STORAGE_SESSION, null);
const setSession = (u) => saveData(STORAGE_SESSION, u);
const clearSession = () => localStorage.removeItem(STORAGE_SESSION);

// --- UI & NOTIFICATIONS ---
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => { toast.remove(); }, 3000);
}

// --- PRODUCT & CART LOGIC ---
function renderProducts(filter = "") {
  const products = loadData(STORAGE_PRODUCTS, DEFAULT_PRODUCTS);
  
  // THIS LINE IS THE FIX: It now correctly targets the 'product-grid' div
  const grid = document.getElementById("product-grid"); 
  
  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(filter.toLowerCase()));
  
  grid.innerHTML = filteredProducts.length === 0 ? "<p>No products found.</p>" : "";
  
  filteredProducts.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/400x300?text=No+Image'" />
      <div class="card-body">
        <h3>${p.name}</h3><div class="kannada">${p.kn || '-'}</div><div class="price">₹${p.price}/kg</div>
        <div class="qty-row">
          <button class="qty-btn" onclick="changeQty(${p.id}, -1)">−</button>
          <div id="qty-${p.id}" style="min-width:40px;text-align:center;font-weight:700">${p.qty || 0} kg</div>
          <button class="qty-btn" onclick="changeQty(${p.id}, 1)">+</button>
        </div>
      </div>`;
    grid.appendChild(card);
  });
}

function changeQty(id, delta) {
  const products = loadData(STORAGE_PRODUCTS, DEFAULT_PRODUCTS);
  const product = products.find(p => p.id === id);
  if (!product) return;
  product.qty = Math.max(0, (product.qty || 0) + delta);
  saveData(STORAGE_PRODUCTS, products);
  document.getElementById(`qty-${id}`).textContent = `${product.qty} kg`;
  updateCartCount();
}

function updateCartCount() {
  const products = loadData(STORAGE_PRODUCTS, DEFAULT_PRODUCTS);
  const totalQty = products.reduce((sum, p) => sum + (p.qty || 0), 0);
  document.getElementById("cart-count").textContent = totalQty;
}

// --- AUTHENTICATION & MODALS ---
function updateAuth() {
  const user = getSession();
  const authArea = document.getElementById("auth-area");
  const userArea = document.getElementById("user-area");
  const adminLink = document.getElementById("admin-link");

  if (user) {
    authArea.style.display = "none";
    userArea.style.display = "flex";
    document.getElementById("user-name").textContent = `Hi, ${user.name.split(' ')[0]}`;
    adminLink.style.display = user.phone === ADMIN_PHONE ? "block" : "none";
  } else {
    authArea.style.display = "flex";
    userArea.style.display = "none";
    adminLink.style.display = "none";
  }
}

function showAuthModal(initialTab = "login") {
  const modalHTML = `
    <div class="modal-tabs">
      <div class="modal-tab" id="login-tab">Login</div>
      <div class="modal-tab" id="signup-tab">Sign Up</div>
    </div>
    <div class="modal-body">
      <div id="login-pane" class="modal-form-pane">
        <label for="login-phone">Phone</label>
        <input id="login-phone" type="tel" placeholder="10-digit number" required />
        <label for="login-pass">Password</label>
        <input id="login-pass" type="password" placeholder="Your password" required />
        <button id="login-submit" class="btn btn-primary">Login</button>
      </div>
      <div id="signup-pane" class="modal-form-pane">
        <label for="signup-name">Full Name</label>
        <input id="signup-name" placeholder="Enter your full name" required />
        <label for="signup-phone">Phone</label>
        <input id="signup-phone" type="tel" placeholder="10-digit number" required />
        <label for="signup-pass">Password</label>
        <input id="signup-pass" type="password" placeholder="Create a password" required />
        <button id="signup-submit" class="btn btn-primary">Create Account</button>
      </div>
    </div>`;
  
  const container = document.getElementById("modal-container");
  container.innerHTML = `<div id="auth-modal" class="modal-overlay"><div class="modal-content">${modalHTML}</div></div>`;

  const modal = document.getElementById('auth-modal');
  const loginTab = document.getElementById('login-tab');
  const signupTab = document.getElementById('signup-tab');
  const loginPane = document.getElementById('login-pane');
  const signupPane = document.getElementById('signup-pane');

  const switchTab = (tab) => {
    if (tab === 'login') {
      loginTab.classList.add('active');
      signupTab.classList.remove('active');
      loginPane.classList.add('active');
      signupPane.classList.remove('active');
    } else {
      signupTab.classList.add('active');
      loginTab.classList.remove('active');
      signupPane.classList.add('active');
      loginPane.classList.remove('active');
    }
  };

  loginTab.onclick = () => switchTab('login');
  signupTab.onclick = () => switchTab('signup');
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };

  // Signup Logic
  document.getElementById('signup-submit').onclick = () => {
    const users = loadData(STORAGE_USERS);
    const name = document.getElementById('signup-name').value.trim();
    const phone = document.getElementById('signup-phone').value.trim();
    const pass = document.getElementById('signup-pass').value.trim();
    if (!name || phone.length !== 10 || !pass) {
      return showToast("Please fill all fields correctly.", "error");
    }
    if (users.find(u => u.phone === phone)) {
      return showToast("A user with this phone number already exists.", "error");
    }
    users.push({ name, phone, pass });
    saveData(STORAGE_USERS, users);
    showToast("Account created! Please login.", "success");
    switchTab('login');
  };

  // Login Logic
  document.getElementById('login-submit').onclick = () => {
    const users = loadData(STORAGE_USERS);
    const phone = document.getElementById('login-phone').value.trim();
    const pass = document.getElementById('login-pass').value.trim();
    const user = users.find(u => u.phone === phone && u.pass === pass);
    if (user) {
      setSession(user);
      updateAuth();
      modal.remove();
      showToast(`Welcome back, ${user.name.split(' ')[0]}!`, "success");
    } else {
      showToast("Invalid phone number or password.", "error");
    }
  };

  switchTab(initialTab); // Set initial tab
}

function showCartModal() {
    const products = loadData(STORAGE_PRODUCTS, DEFAULT_PRODUCTS);
    const cartItems = products.filter(p => p.qty > 0);
    
    if (cartItems.length === 0) {
      return showToast("Your cart is empty!", "info");
    }

    const total = cartItems.reduce((sum, item) => sum + item.qty * item.price, 0);
    const itemsHtml = cartItems.map(item => `<div class="cart-item"><span>${item.name} (${item.qty} kg)</span><span>₹${item.qty * item.price}</span></div>`).join("");
    
    const body = `${itemsHtml}<div class="cart-total">Total: ₹${total}</div><button id="btn-order" class="btn btn-primary">Order via WhatsApp</button><button id="btn-close-cart" class="btn btn-ghost">Close</button>`;
    
    const container = document.getElementById("modal-container");
    container.innerHTML = `<div id="cart-modal" class="modal-overlay"><div class="modal-content" style="padding: 20px 30px 30px;"><h3>Your Cart</h3><div>${body}</div></div></div>`;
    const modal = document.getElementById('cart-modal');
    
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    document.getElementById("btn-close-cart").onclick = () => modal.remove();
    document.getElementById("btn-order").onclick = () => {
      const user = getSession();
      if (!user) {
        modal.remove();
        showToast("Please login to place an order.", "info");
        showAuthModal('login');
        return;
      }
      let msg = "Order Details:\n" + cartItems.map(p => `${p.name} - ${p.qty}kg = ₹${p.qty * p.price}`).join("\n");
      msg += `\n\nTotal: ₹${total}\nCustomer: ${user.name}\nPhone: ${user.phone}`;
      window.open(`https://wa.me/91${BUSINESS_WA}?text=${encodeURIComponent(msg)}`, "_blank");
      
      products.forEach(p => p.qty = 0);
      saveData(STORAGE_PRODUCTS, products);
      renderProducts();
      updateCartCount();
      modal.remove();
    };
}


// --- INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
  if (!localStorage.getItem(STORAGE_PRODUCTS)) {
      saveData(STORAGE_PRODUCTS, DEFAULT_PRODUCTS);
  }

  document.getElementById("search-bar").addEventListener("input", (e) => renderProducts(e.target.value));
  document.getElementById("btn-login").onclick = () => showAuthModal("login");
  document.getElementById("btn-signup").onclick = () => showAuthModal("signup");
  document.getElementById("cart-icon").onclick = showCartModal;
  document.getElementById("btn-logout").onclick = () => {
    if (confirm("Are you sure you want to logout?")) {
      clearSession();
      updateAuth();
      showToast("You have been logged out.", "info");
    }
  };

  renderProducts();
  updateAuth();
  updateCartCount();
});