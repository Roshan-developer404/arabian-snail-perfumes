/* =========================================================
   ARABIAN SNAIL PERFUMES - script.js
   1. Settings and product data
   2. WhatsApp links
   3. Product cards
   4. Product details (used by the section AND the popup)
   5. Navigation menu and back-to-top button
   ========================================================= */

/* ---------- 1. SETTINGS AND PRODUCT DATA ---------- */

// Country code + number, with no "+" and no spaces
const WHATSAPP_NUMBER = "918019935683";
const MAX_QUANTITY = 99;

// Details that are the same for every perfume
const COMMON = { price: 499, volume: "30ML", category: "Unisex", collection: "Golden Series" };

// To change an image, edit its path here.
// File names are case-sensitive on most web hosts.
const PRODUCTS = [
  { name: "SILENT VIBE", image: "images/perfume-1.png" },
  { name: "MT. FUJI",    image: "images/perfume-2.png" },
  { name: "JUM",         image: "images/perfume-3.png" },
  { name: "SAF",         image: "images/perfume-4.png" },
  { name: "SILK VALLEY", image: "images/perfume-5.png" },
  { name: "ONE HORSE",   image: "images/perfume-6.png" }
];

// Shows 998 as ₹998 (and 49401 as ₹49,401)
function formatPrice(amount) {
  return "₹" + amount.toLocaleString("en-IN");
}

/* ---------- 2. WHATSAPP LINKS ---------- */

// encodeURIComponent makes spaces, new lines and ₹ safe inside a URL
function whatsappLink(message) {
  return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
}

function orderLink(product, quantity) {
  const message = `Hello Arabian Snail Perfumes!

I want to order:

Perfume: ${product.name}
Price: ${formatPrice(COMMON.price)}
Volume: ${COMMON.volume}
Category: ${COMMON.category}
Quantity: ${quantity}
Total: ${formatPrice(COMMON.price * quantity)}

Please share the delivery details.

Thank you!`;

  return whatsappLink(message);
}

// General "contact us" buttons
document.querySelectorAll(".js-contact").forEach(function (link) {
  link.href = whatsappLink("Hello Arabian Snail Perfumes! I have a question about your perfumes.");
});

/* ---------- 3. PRODUCT CARDS ---------- */

const productGrid = document.getElementById("productGrid");

productGrid.innerHTML = PRODUCTS.map(function (product, index) {
  return `
    <article class="card">
      <button class="card-image" type="button" data-view="${index}" aria-label="View details of ${product.name}">
        <img src="${product.image}" alt="${product.name} perfume, ${COMMON.volume}" loading="lazy">
      </button>
      <div class="card-body">
        <h3>${product.name}</h3>
        <p class="price">${formatPrice(COMMON.price)}</p>
        <p class="meta"><span>${COMMON.volume}</span><span>${COMMON.category}</span></p>
        <button class="btn btn-outline" type="button" data-view="${index}">View Details</button>
        <a class="btn btn-gold" href="${orderLink(product, 1)}" target="_blank" rel="noopener">Order on WhatsApp</a>
      </div>
    </article>`;
}).join("");

/* ---------- 4. PRODUCT DETAILS ---------- */

// Fills a box with one product's details and makes its + and - buttons work
function showDetail(container, product) {
  let quantity = 1;

  container.innerHTML = `
    <figure class="detail-image">
      <img src="${product.image}" alt="${product.name} perfume bottle">
    </figure>
    <div class="detail-info">
      <h3>${product.name}</h3>
      <p class="price">${formatPrice(COMMON.price)}</p>
      <dl class="specs">
        <div><dt>Volume</dt><dd>${COMMON.volume}</dd></div>
        <div><dt>Category</dt><dd>${COMMON.category}</dd></div>
        <div><dt>Collection</dt><dd>${COMMON.collection}</dd></div>
      </dl>
      <div class="row">
        <span>Quantity</span>
        <div class="quantity">
          <button type="button" class="minus" aria-label="Decrease quantity">&minus;</button>
          <output aria-live="polite">1</output>
          <button type="button" class="plus" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <div class="row total-row">
        <span>Total</span>
        <strong class="total" aria-live="polite"></strong>
      </div>
      <a class="btn btn-gold order" target="_blank" rel="noopener">Order on WhatsApp</a>
      <p class="note">WhatsApp opens with your message ready. Review it and press send to place your order.</p>
    </div>`;

  const minus = container.querySelector(".minus");
  const plus = container.querySelector(".plus");

  // Refreshes the number, total price and WhatsApp link together
  function update() {
    container.querySelector("output").textContent = quantity;
    container.querySelector(".total").textContent = formatPrice(COMMON.price * quantity);
    container.querySelector(".order").href = orderLink(product, quantity);
    minus.disabled = quantity === 1;
    plus.disabled = quantity === MAX_QUANTITY;
  }

  minus.addEventListener("click", function () {
    if (quantity > 1) { quantity--; update(); }
  });

  plus.addEventListener("click", function () {
    if (quantity < MAX_QUANTITY) { quantity++; update(); }
  });

  update();
}

/* Product Details section: a row of buttons to pick a perfume */
const picker = document.getElementById("picker");
const featuredDetail = document.getElementById("featuredDetail");

picker.innerHTML = PRODUCTS.map(function (product, index) {
  return `<button type="button" data-pick="${index}">${product.name}</button>`;
}).join("");

function pickProduct(index) {
  picker.querySelectorAll("button").forEach(function (button, i) {
    button.setAttribute("aria-pressed", i === index);
  });
  showDetail(featuredDetail, PRODUCTS[index]);
}

picker.addEventListener("click", function (event) {
  const button = event.target.closest("[data-pick]");
  if (button) pickProduct(Number(button.dataset.pick));
});

pickProduct(0);

/* Popup */
const modal = document.getElementById("modal");

productGrid.addEventListener("click", function (event) {
  const button = event.target.closest("[data-view]");
  if (!button) return;

  showDetail(document.getElementById("modalDetail"), PRODUCTS[button.dataset.view]);
  modal.showModal(); // the Esc key closes it automatically
  modal.scrollTop = 0;
  document.body.classList.add("no-scroll");
});

document.getElementById("modalClose").addEventListener("click", function () {
  modal.close();
});

// Clicking the dark area outside the popup closes it
modal.addEventListener("click", function (event) {
  if (event.target === modal) modal.close();
});

modal.addEventListener("close", function () {
  document.body.classList.remove("no-scroll");
});

/* ---------- 5. NAVIGATION AND BACK TO TOP ---------- */

const header = document.getElementById("header");
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
const toTop = document.getElementById("toTop");

function setMenu(open) {
  navLinks.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuBtn.addEventListener("click", function () {
  setMenu(!navLinks.classList.contains("open"));
});

// Close the mobile menu after choosing a link or pressing Esc
navLinks.addEventListener("click", function (event) {
  if (event.target.closest("a")) setMenu(false);
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") setMenu(false);
});

function onScroll() {
  header.classList.toggle("scrolled", window.scrollY > 30);
  toTop.classList.toggle("show", window.scrollY > 500);
}

window.addEventListener("scroll", onScroll);
onScroll();

toTop.addEventListener("click", function () {
  window.scrollTo({ top: 0 }); // smooth because of scroll-behavior in style.css
});

document.getElementById("year").textContent = new Date().getFullYear();
