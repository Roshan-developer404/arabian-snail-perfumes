/* =========================================================
   ARABIAN SNAIL PERFUMES - script.js
   1. Settings   2. Products & cart   3. Login (Supabase)
   4. Checkout (Razorpay + WhatsApp)   5. Page behaviour
   ========================================================= */

/* ---------- 1. SETTINGS (edit these) ---------- */
const WHATSAPP_NUMBER = "918019935683";
const RAZORPAY_LINK = "https://razorpay.me/@izaan6118";
const SUPABASE_URL = "https://hcsbnhixaxowexxpzolh.supabase.co";        // e.g. https://abcd1234.supabase.co
const SUPABASE_ANON_KEY = "sb_publishable_B4RC12Rq6Th6ssjrCj6FAQ_FYdsvfhA";
const MAX_QUANTITY = 99;
const PUBLIC_ASSET_BASE = "https://raw.githubusercontent.com/Roshan-developer404/arabian-snail-perfumes/main/";

const COMMON = { price: 499, volume: "30ML", category: "Unisex", collection: "Golden Series" };
const PRODUCTS = [
  { name: "JUM",         image: "images/perfume-1.png" },
  { name: "SAF",         image: "images/perfume-2.png" },
  { name: "ONE HORSE",   image: "images/perfume-3.png" },
  { name: "MT. FUJI",    image: "images/perfume-4.png" },
  { name: "SILENT VIBE", image: "images/perfume-5.png" },
  { name: "SILK VALLEY", image: "images/perfume-6.png" }
];

const $ = (id) => document.getElementById(id);
const formatPrice = (n) => "₹" + n.toLocaleString("en-IN");
const waLink = (msg) => "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
const productImageUrl = (index) => new URL(PRODUCTS[index].image, PUBLIC_ASSET_BASE).href;

function singleItemMessage(index) {
  const product = PRODUCTS[index];
  return `Hello Arabian Snail Perfumes!\n\nI would like to order:\n${product.name} x 1 = ${formatPrice(COMMON.price)}\nImage: ${productImageUrl(index)}\n\nPlease confirm payment and delivery details.\n\nThank you!`;
}

document.querySelectorAll(".js-contact").forEach((a) => {
  a.href = waLink("Hello Arabian Snail Perfumes! I have a question about your perfumes.");
});

/* ---------- 2. PRODUCTS AND CART ---------- */
// cart = { "0": 2, "3": 1 }  (product number : quantity). Saved in the browser.
let cart = {};
try { cart = JSON.parse(localStorage.getItem("asp-cart")) || {}; } catch (e) { cart = {}; }

function saveCart() {
  try { localStorage.setItem("asp-cart", JSON.stringify(cart)); } catch (e) {}
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  document.querySelectorAll(".cart-count").forEach((b) => { b.textContent = count; b.hidden = count === 0; });
  renderCart();
}

function addToCart(index, qty) {
  cart[index] = Math.min(MAX_QUANTITY, (cart[index] || 0) + qty);
  saveCart();
  $("cartDialog").showModal();
}

const cartTotal = () => Object.values(cart).reduce((a, b) => a + b, 0) * COMMON.price;

function cartMessage() {
  const lines = Object.keys(cart).map((i) => `${PRODUCTS[i].name} x ${cart[i]} = ${formatPrice(cart[i] * COMMON.price)}\nImage: ${productImageUrl(Number(i))}`);
  return `Hello Arabian Snail Perfumes!\n\nMy order (30ML, ${formatPrice(COMMON.price)} each):\n${lines.join("\n\n")}\n\nTotal: ${formatPrice(cartTotal())}\n${currentUser ? "Account: " + (currentUser.email || "") + (userPhone() ? "\nPhone: " + userPhone() : "") + "\n" : ""}\nPlease confirm payment and delivery details.\n\nThank you!`;
}

function renderCart() {
  const keys = Object.keys(cart);
  $("cartItems").innerHTML = keys.length ? keys.map((i) => `
    <div class="cart-item">
      <img src="${PRODUCTS[i].image}" alt="${PRODUCTS[i].name}">
      <div><strong>${PRODUCTS[i].name}</strong><br>${formatPrice(COMMON.price)}<br>
        <button class="remove" type="button" data-remove="${i}">Remove</button></div>
      <div class="quantity">
        <button type="button" data-dec="${i}" aria-label="Decrease">&minus;</button>
        <output>${cart[i]}</output>
        <button type="button" data-inc="${i}" aria-label="Increase">+</button>
      </div>
    </div>`).join("") : '<p class="empty">Your cart is empty.</p>';
  $("cartTotal").textContent = formatPrice(cartTotal());
  $("waCartBtn").href = keys.length ? waLink(cartMessage()) : "#";
}

$("cartItems").addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  const d = t.dataset;
  if (d.inc !== undefined) cart[d.inc] = Math.min(MAX_QUANTITY, cart[d.inc] + 1);
  if (d.dec !== undefined && cart[d.dec] > 1) cart[d.dec]--;
  if (d.remove !== undefined) delete cart[d.remove];
  saveCart();
});

// Product cards
const productGrid = $("productGrid");
productGrid.innerHTML = PRODUCTS.map((p, i) => `
  <article class="card">
    <button class="card-image" type="button" data-view="${i}" aria-label="View details of ${p.name}">
      <img src="${p.image}" alt="${p.name} perfume, ${COMMON.volume}" loading="lazy">
    </button>
    <div class="card-body">
      <h3>${p.name}</h3>
      <p class="price">${formatPrice(COMMON.price)}</p>
      <p class="meta"><span>${COMMON.volume}</span><span>${COMMON.category}</span></p>
      <button class="btn btn-gold" type="button" data-add="${i}">Add to Cart</button>
      <button class="btn btn-outline" type="button" data-view="${i}">View Details</button>
      <a class="btn btn-outline whatsapp-order" data-order-whatsapp="${i}" href="${waLink(singleItemMessage(i))}" target="_blank" rel="noopener">Order on WhatsApp</a>
    </div>
  </article>`).join("");

// Product details (used in the section and in the popup)
function showDetail(container, index) {
  const product = PRODUCTS[index];
  let quantity = 1;
  container.innerHTML = `
    <figure class="detail-image"><img src="${product.image}" alt="${product.name} perfume bottle"></figure>
    <div class="detail-info">
      <h3>${product.name}</h3>
      <p class="price">${formatPrice(COMMON.price)}</p>
      <dl class="specs">
        <div><dt>Volume</dt><dd>${COMMON.volume}</dd></div>
        <div><dt>Category</dt><dd>${COMMON.category}</dd></div>
        <div><dt>Collection</dt><dd>${COMMON.collection}</dd></div>
      </dl>
      <div class="row"><span>Quantity</span>
        <div class="quantity">
          <button type="button" class="minus" aria-label="Decrease quantity">&minus;</button>
          <output>1</output>
          <button type="button" class="plus" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <div class="row total-row"><span>Total</span><strong class="total"></strong></div>
      <button class="btn btn-gold add" type="button">Add to Cart</button>
    </div>`;
  const minus = container.querySelector(".minus"), plus = container.querySelector(".plus");
  function update() {
    container.querySelector("output").textContent = quantity;
    container.querySelector(".total").textContent = formatPrice(COMMON.price * quantity);
    minus.disabled = quantity === 1;
    plus.disabled = quantity === MAX_QUANTITY;
  }
  minus.onclick = () => { if (quantity > 1) { quantity--; update(); } };
  plus.onclick = () => { if (quantity < MAX_QUANTITY) { quantity++; update(); } };
  container.querySelector(".add").onclick = () => { $("modal").close(); addToCart(index, quantity); };
  update();
}

const picker = $("picker");
picker.innerHTML = PRODUCTS.map((p, i) => `<button type="button" data-pick="${i}">${p.name}</button>`).join("");
function pickProduct(i) {
  picker.querySelectorAll("button").forEach((b, n) => b.setAttribute("aria-pressed", n === i));
  showDetail($("featuredDetail"), i);
}
picker.addEventListener("click", (e) => {
  const b = e.target.closest("[data-pick]");
  if (b) pickProduct(Number(b.dataset.pick));
});
pickProduct(0);

productGrid.addEventListener("click", (e) => {
  const whatsappOrder = e.target.closest("[data-order-whatsapp]");
  if (whatsappOrder) {
    e.preventDefault();
    requestWhatsAppOrder(singleItemMessage(Number(whatsappOrder.dataset.orderWhatsapp)));
    return;
  }
  const add = e.target.closest("[data-add]");
  if (add) return addToCart(add.dataset.add, 1);
  const view = e.target.closest("[data-view]");
  if (view) {
    showDetail($("modalDetail"), Number(view.dataset.view));
    $("modal").showModal();
    $("modal").scrollTop = 0;
  }
});

// Close buttons and clicking outside any popup
document.querySelectorAll("dialog").forEach((d) => {
  d.addEventListener("click", (e) => {
    if (e.target === d || e.target.closest("[data-close]")) d.close();
  });
});
["cartBtn", "cartBtn2"].forEach((id) => $(id).addEventListener("click", () => $("cartDialog").showModal()));

/* ---------- 3. LOGIN (Supabase) ---------- */
const supabaseReady = SUPABASE_URL.startsWith("https://") && window.supabase;
const db = supabaseReady ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
let currentUser = null;

function userPhone() {
  return (currentUser && (currentUser.phone || (currentUser.user_metadata && currentUser.user_metadata.phone))) || "";
}

function showUser() {
  $("phoneBox").hidden = !(currentUser && !userPhone());
  const label = currentUser ? "Logout" : "Login";
  $("authBtn").textContent = label;
  $("authLabel2").textContent = label;
  renderCart();
}

async function handleAuthClick() {
  if (currentUser) { await db.auth.signOut(); return; }
  $("authMsg").textContent = db ? "" : "Login is not set up yet. Please check the Supabase configuration.";
  setEmailSignupMode(false);
  setAuthMethod("email");
  $("authDialog").showModal();
}
["authBtn", "authBtn2"].forEach((id) => $(id).addEventListener("click", handleAuthClick));

function setAuthMessage(message) {
  $("authMsg").textContent = message;
}

let emailSignupMode = false;

function setEmailSignupMode(isSignup) {
  emailSignupMode = isSignup;
  $("emailSubmitBtn").textContent = isSignup ? "Create account" : "Continue with email";
  $("signupBtn").textContent = isSignup ? "Already registered? Sign in" : "New here? Create an account";
  $("authTitle").textContent = isSignup ? "Create your account" : "Welcome back";
}

function setAuthMethod(method) {
  document.querySelectorAll("[data-auth-method]").forEach((button) => {
    const active = button.dataset.authMethod === method;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  $("emailAuthPanel").hidden = method !== "email";
  $("phoneAuthPanel").hidden = method !== "phone";
  setAuthMessage("");
}

document.querySelectorAll("[data-auth-method]").forEach((button) => {
  button.addEventListener("click", () => setAuthMethod(button.dataset.authMethod));
});

$("googleBtn").addEventListener("click", async () => {
  if (!db) { setAuthMessage("Login is not set up yet. Please check the Supabase configuration."); return; }
  const { error } = await db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin + window.location.pathname } });
  if (error) setAuthMessage(error.message);
});

async function doAuth(isSignup) {
  if (!db) { setAuthMessage("Login is not set up yet. Please check the Supabase configuration."); return; }
  const email = $("authEmail").value.trim(), password = $("authPass").value;
  if (!email || password.length < 6) { setAuthMessage("Enter an email and a password of at least 6 characters."); return; }
  setAuthMessage(isSignup ? "Creating your account..." : "Signing in...");
  const { data, error } = isSignup
    ? await db.auth.signUp({ email, password })
    : await db.auth.signInWithPassword({ email, password });
  if (error) { setAuthMessage(error.message); return; }
  if (isSignup && !data.session) { setAuthMessage("Account created. Check your email to confirm, then sign in."); return; }
  $("authDialog").close();
}
$("authForm").addEventListener("submit", (e) => { e.preventDefault(); doAuth(emailSignupMode); });
$("signupBtn").addEventListener("click", () => setEmailSignupMode(!emailSignupMode));

function normalizePhone(raw) {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return "+91" + digits;
  if (digits.length === 12 && digits.startsWith("91")) return "+" + digits;
  if (raw.trim().startsWith("+") && digits.length >= 8 && digits.length <= 15) return "+" + digits;
  return "";
}

$("phoneAuthForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!db) { setAuthMessage("Login is not set up yet. Please check the Supabase configuration."); return; }
  const phone = normalizePhone($("authPhone").value);
  if (!phone) { setAuthMessage("Enter a valid number, including its country code."); return; }
  setAuthMessage("Sending verification code...");
  const { error } = await db.auth.signInWithOtp({ phone });
  if (error) { setAuthMessage(error.message); return; }
  $("otpLabel").hidden = false;
  $("verifyOtpBtn").hidden = false;
  $("sendOtpBtn").textContent = "Resend verification code";
  setAuthMessage("Code sent. Check your phone.");
});

$("verifyOtpBtn").addEventListener("click", async () => {
  if (!db) { setAuthMessage("Login is not set up yet. Please check the Supabase configuration."); return; }
  const phone = normalizePhone($("authPhone").value);
  const token = $("authOtp").value.trim();
  if (!phone || !/^\d{6}$/.test(token)) { setAuthMessage("Enter the 6-digit code sent to your phone."); return; }
  setAuthMessage("Verifying code...");
  const { error } = await db.auth.verifyOtp({ phone, token, type: "sms" });
  if (error) { setAuthMessage(error.message); return; }
  $("authDialog").close();
});

if (db) {
  db.auth.getSession().then(({ data }) => { currentUser = data.session ? data.session.user : null; showUser(); });
  db.auth.onAuthStateChange((_event, session) => { currentUser = session ? session.user : null; showUser(); });
}

/* ---------- 4. CHECKOUT (Razorpay + WhatsApp) ---------- */
// Saves the order in the Supabase "orders" table so you can see it in your dashboard
async function saveOrder() {
  if (!db || !currentUser) return;
  const items = Object.keys(cart).map((i) => ({ name: PRODUCTS[i].name, qty: cart[i], price: COMMON.price }));
  const { error } = await db.from("orders").insert({ user_id: currentUser.id, email: currentUser.email, phone: userPhone() || null, items, total: cartTotal() });
  if (error) console.error("Order not saved:", error.message);
}

// Login is only required for payment checkout, not WhatsApp orders.
function checkoutAllowed(requireLogin = true) {
  if (!Object.keys(cart).length) return false;
  if (requireLogin && db && !currentUser) {
    $("cartDialog").close();
    $("authMsg").textContent = "Please login to place your order.";
    $("authDialog").showModal();
    return false;
  }
  if (requireLogin && db && currentUser && !userPhone()) {
    const p = $("cartPhone").value.replace(/\D/g, "").slice(-10);
    if (p.length !== 10) { $("cartNote").textContent = "Please enter your 10-digit mobile number first."; return false; }
    currentUser.user_metadata = Object.assign({}, currentUser.user_metadata, { phone: p });
    db.auth.updateUser({ data: { phone: p } });
  }
  return true;
}

let pendingWhatsAppMessage = "";
let savePendingWhatsAppOrder = false;

function requestWhatsAppOrder(message, saveOrderAfter = false) {
  pendingWhatsAppMessage = message;
  savePendingWhatsAppOrder = saveOrderAfter;
  $("deliveryAddress").value = "";
  $("addressMsg").textContent = "";
  $("addressDialog").showModal();
  $("deliveryAddress").focus();
}

$("deliveryAddressForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const address = $("deliveryAddress").value.trim();
  if (!address) {
    $("addressMsg").textContent = "Please enter your delivery address.";
    $("deliveryAddress").focus();
    return;
  }
  const message = `${pendingWhatsAppMessage}\n\nDelivery address:\n${address}`;
  const shouldSaveOrder = savePendingWhatsAppOrder;
  $("addressDialog").close();
  pendingWhatsAppMessage = "";
  savePendingWhatsAppOrder = false;
  window.open(waLink(message), "_blank", "noopener,noreferrer");
  if (shouldSaveOrder) saveOrder();
});

$("payBtn").addEventListener("click", () => {
  if (!checkoutAllowed()) return;
  window.open(RAZORPAY_LINK, "_blank", "noopener");
  saveOrder();
});

$("waCartBtn").addEventListener("click", (e) => {
  e.preventDefault();
  if (!checkoutAllowed(false)) { e.preventDefault(); return; }
  requestWhatsAppOrder(cartMessage(), true);
});

/* ---------- 5. PAGE BEHAVIOUR ---------- */
const header = $("header"), toTop = $("toTop");
function onScroll() { toTop.classList.toggle("show", window.scrollY > 500); }
window.addEventListener("scroll", onScroll);
toTop.addEventListener("click", () => window.scrollTo({ top: 0 }));
$("year").textContent = new Date().getFullYear();
saveCart();
onScroll();
