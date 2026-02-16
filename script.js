/* ===============================
   Bloom Valley Nursery - script.js
   =============================== */

/* ---------- Utilities ---------- */
function qs(id) {
  return document.getElementById(id);
}

function safeParse(json, fallback) {
  try {
    const parsed = JSON.parse(json);
    return parsed ?? fallback;
  } catch (e) {
    return fallback;
  }
}

/* ---------- Subscribe Feature ---------- */
function setupSubscribe() {
  const btn = qs("subscribeBtn");
  const input = qs("subscribeEmail");
  const msg = qs("subscribeMsg");
  if (!btn || !input || !msg) return;

  btn.addEventListener("click", function () {
    const email = input.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
      msg.textContent = "Please enter an email address.";
      msg.className = "error";
      alert("Please enter an email address.");
      return;
    }

    if (!emailRegex.test(email)) {
      msg.textContent = "Please enter a valid email format (example@domain.com).";
      msg.className = "error";
      alert("Invalid email format.");
      return;
    }

    msg.textContent = `Thanks! ${email} has been subscribed.`;
    msg.className = "notice";
    alert("Subscription successful!");
    input.value = "";
  });
}

/* ---------- Cart (sessionStorage) ---------- */
const CART_KEY = "bloomCartItems";
const ORDER_PROCESSED_KEY = "bloomOrderProcessed";

function getCartItems() {
  return safeParse(sessionStorage.getItem(CART_KEY), []);
}

function saveCartItems(items) {
  sessionStorage.setItem(CART_KEY, JSON.stringify(items));
}

function getOrderProcessed() {
  return sessionStorage.getItem(ORDER_PROCESSED_KEY) === "true";
}

function setOrderProcessed(flag) {
  sessionStorage.setItem(ORDER_PROCESSED_KEY, flag ? "true" : "false");
}

function addItemToCart(name, price) {
  const items = getCartItems();
  items.push({ name, price: Number(price) });
  saveCartItems(items);
  setOrderProcessed(false);
  alert(`${name} added to cart.`);
}

function setupAddToCartButtons() {
  const buttons = document.querySelectorAll(".add-to-cart");
  if (!buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const name = this.dataset.name;
      const price = this.dataset.price;
      addItemToCart(name, price);
    });
  });
}

function renderCart() {
  const list = qs("cartList");
  const total = qs("cartTotal");
  if (!list || !total) return;

  const items = getCartItems();
  list.innerHTML = "";

  if (items.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Your cart is empty.";
    list.appendChild(li);
    total.textContent = "Total: $0.00";
    return;
  }

  let sum = 0;
  items.forEach((item) => {
    sum += item.price;
    const li = document.createElement("li");
    li.textContent = `${item.name} - $${item.price.toFixed(2)}`;
    list.appendChild(li);
  });

  total.textContent = `Total: $${sum.toFixed(2)}`;
}

function setupCartModal() {
  const viewBtn = qs("viewCartBtn");
  const backdrop = qs("cartModalBackdrop");
  const closeBtn = qs("closeCartBtn");
  const clearBtn = qs("clearCartBtn");
  const processBtn = qs("processOrderBtn");

  if (!viewBtn || !backdrop || !closeBtn || !clearBtn || !processBtn) return;

  function openModal() {
    renderCart();
    backdrop.style.display = "flex";
  }

  function closeModal() {
    backdrop.style.display = "none";
  }

  viewBtn.addEventListener("click", openModal);
  closeBtn.addEventListener("click", closeModal);

  backdrop.addEventListener("click", function (e) {
    if (e.target === backdrop) closeModal();
  });

  clearBtn.addEventListener("click", function () {
    saveCartItems([]);
    setOrderProcessed(false);
    renderCart();
    alert("Cart cleared.");
  });

  processBtn.addEventListener("click", function () {
    const items = getCartItems();

    if (items.length === 0) {
      alert("Cart is empty. Add items before processing order.");
      return;
    }

    if (getOrderProcessed()) {
      alert("Order has already been processed.");
      return;
    }

    setOrderProcessed(true);
    alert("Order processed successfully!");
  });
}

/* ---------- Contact / Custom Order (localStorage) ---------- */
const CONTACT_KEY = "bloomContactSubmission";

function setupContactForm() {
  const form = qs("contactForm");
  const formMsg = qs("contactMsg");
  if (!form || !formMsg) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = qs("name")?.value.trim() || "";
    const email = qs("email")?.value.trim() || "";
    const phone = qs("phone")?.value.trim() || "";
    const requestType = qs("requestType")?.value || "";
    const message = qs("message")?.value.trim() || "";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const errors = [];

    if (!name) errors.push("Name is required.");
    if (!email || !emailRegex.test(email)) errors.push("Valid email is required.");
    if (!requestType) errors.push("Please choose a request type.");
    if (!message) errors.push("Message is required.");

    if (errors.length > 0) {
      formMsg.className = "error";
      formMsg.innerHTML = errors.join("<br>");
      alert("Please fix form errors before submitting.");
      return;
    }

    const payload = {
      name,
      email,
      phone,
      requestType,
      message,
      submittedAt: new Date().toISOString(),
    };

    localStorage.setItem(CONTACT_KEY, JSON.stringify(payload));
    formMsg.className = "notice";
    formMsg.textContent = "Form submitted successfully and saved to localStorage.";
    alert("Thank you! Your request has been submitted.");

    form.reset();
  });
}

/* ---------- Boot ---------- */
document.addEventListener("DOMContentLoaded", function () {
  setupSubscribe();
  setupAddToCartButtons();
  setupCartModal();
  setupContactForm();
});
