const products = [
  {
    id: "tee-minimal-men",
    title: "Heavyweight Minimal Tee",
    price: 29,
    category: "men",
    tag: "New",
    image: "https://images.pexels.com/photos/6764031/pexels-photo-6764031.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    id: "hoodie-cozy-women",
    title: "Cozy Oversized Hoodie",
    price: 54,
    category: "women",
    tag: "Hot",
    image: "https://images.pexels.com/photos/6311651/pexels-photo-6311651.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    id: "sneaker-clean",
    title: "Clean Everyday Sneaker",
    price: 79,
    category: "sneakers",
    tag: "Best seller",
    image: "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    id: "bag-crossbody",
    title: "City Crossbody Bag",
    price: 39,
    category: "accessories",
    tag: "Trending",
    image: "https://images.pexels.com/photos/5698855/pexels-photo-5698855.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    id: "coat-tailored-men",
    title: "Tailored Wool Coat",
    price: 129,
    category: "men",
    tag: "Limited",
    image: "https://images.pexels.com/photos/7697310/pexels-photo-7697310.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    id: "dress-slip-women",
    title: "Silky Slip Dress",
    price: 89,
    category: "women",
    tag: "Occasion",
    image: "https://images.pexels.com/photos/6311587/pexels-photo-6311587.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    id: "cap-minimal",
    title: "Minimal Logo Cap",
    price: 24,
    category: "accessories",
    tag: "New",
    image: "https://images.pexels.com/photos/7671176/pexels-photo-7671176.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    id: "bag-tote",
    title: "Structured Canvas Tote",
    price: 44,
    category: "accessories",
    tag: "Popular",
    image: "https://images.pexels.com/photos/7671165/pexels-photo-7671165.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
];

const bestsellersIds = ["sneaker-clean", "hoodie-cozy-women", "coat-tailored-men", "bag-crossbody"];

function formatPrice(amount) {
  return `$${amount.toFixed(2)}`;
}

function getCart() {
  try {
    const stored = localStorage.getItem("demo-cart");
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("demo-cart", JSON.stringify(cart));
}

function getCartCount() {
  const cart = getCart();
  return cart.reduce((acc, item) => acc + item.quantity, 0);
}

function updateCartIndicator() {
  const countEl = document.getElementById("cartCount");
  if (!countEl) return;
  countEl.textContent = String(getCartCount());
}

function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;
  const cart = getCart();
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id: product.id, quantity: 1 });
  }
  saveCart(cart);
  updateCartIndicator();
}

function removeFromCart(productId) {
  const cart = getCart().filter((item) => item.id !== productId);
  saveCart(cart);
}

function changeQuantity(productId, delta) {
  const cart = getCart();
  const item = cart.find((i) => i.id === productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    const filtered = cart.filter((i) => i.id !== productId);
    saveCart(filtered);
  } else {
    saveCart(cart);
  }
}

function renderProductCard(product, targetGridId) {
  const grid = document.getElementById(targetGridId);
  if (!grid) return;
  const card = document.createElement("article");
  card.className = "product-card";
  card.innerHTML = `
    <div class="product-img-wrap">
      <img src="${product.image}" alt="${product.title}" />
      <span class="product-tag">${product.tag}</span>
      <button class="product-fav" type="button" aria-label="Favorite product">♡</button>
    </div>
    <div class="product-body">
      <h3 class="product-title">${product.title}</h3>
      <div class="product-meta">
        <span>${product.category.charAt(0).toUpperCase() + product.category.slice(1)}</span>
        <span class="product-price">${formatPrice(product.price)}</span>
      </div>
      <div class="product-actions">
        <button class="btn ghost" type="button" data-product="${product.id}" data-role="quick-view">Quick view</button>
        <button class="btn primary" type="button" data-product="${product.id}" data-role="add-cart">Add to cart</button>
      </div>
    </div>
  `;
  grid.appendChild(card);
}

function renderFeatured(tab = "all") {
  const grid = document.getElementById("featuredGrid");
  if (!grid) return;
  grid.innerHTML = "";
  const filtered = tab === "all" ? products : products.filter((p) => p.category === tab);
  filtered.forEach((product) => renderProductCard(product, "featuredGrid"));
}

function renderBestsellers() {
  const grid = document.getElementById("bestsellersGrid");
  if (!grid) return;
  grid.innerHTML = "";
  const data = products.filter((p) => bestsellersIds.includes(p.id));
  data.forEach((product) => renderProductCard(product, "bestsellersGrid"));
}

function handleProductButtonsClick(event) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const role = target.getAttribute("data-role");
  const productId = target.getAttribute("data-product");
  if (!role || !productId) return;

  if (role === "add-cart") {
    addToCart(productId);
    const originalText = target.textContent || "";
    target.textContent = "Added!";
    target.disabled = true;
    setTimeout(() => {
      target.textContent = originalText;
      target.disabled = false;
    }, 900);
  }

  if (role === "quick-view") {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    alert(`${product.title}\n\nPrice: ${formatPrice(product.price)}\n\nThis is a simple quick view demo. In a real app you would open a modal here.`);
  }
}

function attachProductListeners() {
  const featuredGrid = document.getElementById("featuredGrid");
  const bestsellersGrid = document.getElementById("bestsellersGrid");
  if (featuredGrid) {
    featuredGrid.addEventListener("click", handleProductButtonsClick);
  }
  if (bestsellersGrid) {
    bestsellersGrid.addEventListener("click", handleProductButtonsClick);
  }
}

function setupTabs() {
  const buttons = document.querySelectorAll(".tab-button");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const tab = btn.getAttribute("data-tab") || "all";
      renderFeatured(tab);
      attachProductListeners();
    });
  });
}

function setupCategoriesFilter() {
  const buttons = document.querySelectorAll(".category-card .link-button");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      if (!filter) return;
      const tabButton = document.querySelector(`.tab-button[data-tab="${filter}"]`);
      if (tabButton) {
        tabButton.dispatchEvent(new Event("click"));
        window.scrollTo({ top: document.getElementById("featured").offsetTop - 60, behavior: "smooth" });
      }
    });
  });
}

function setupMenuToggle() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    nav.classList.toggle("open");
  });
}

function syncYear() {
  const year = new Date().getFullYear();
  const main = document.getElementById("year");
  const cartYear = document.getElementById("yearCart");
  if (main) main.textContent = String(year);
  if (cartYear) cartYear.textContent = String(year);
}

function toggleThemeClass() {
  document.body.classList.toggle("light-theme");
}

function setupThemeToggle() {
  const toggleMain = document.getElementById("themeToggle");
  const toggleCart = document.getElementById("themeToggleCart");
  if (toggleMain) {
    toggleMain.addEventListener("click", toggleThemeClass);
  }
  if (toggleCart) {
    toggleCart.addEventListener("click", toggleThemeClass);
  }
}

function renderCartPage() {
  const container = document.getElementById("cartItemsContainer");
  if (!container) return;
  const cart = getCart();
  if (!cart.length) {
    container.innerHTML = '<div class="empty-state">Your cart is empty. Add some items from the home page.</div>';
  } else {
    container.innerHTML = "";
    cart.forEach((item) => {
      const product = products.find((p) => p.id === item.id);
      if (!product) return;
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div class="cart-item-img">
          <img src="${product.image}" alt="${product.title}" />
        </div>
        <div class="cart-item-info">
          <h3 class="cart-item-title">${product.title}</h3>
          <div class="cart-item-meta">
            <span>${product.category}</span>
            <span>Unit: ${formatPrice(product.price)}</span>
          </div>
          <div class="cart-item-controls">
            <button class="qty-button" type="button" data-role="dec" data-product="${product.id}">-</button>
            <span class="qty-display">${item.quantity}</span>
            <button class="qty-button" type="button" data-role="inc" data-product="${product.id}">+</button>
          </div>
          <button class="remove-link" type="button" data-role="remove" data-product="${product.id}">Remove</button>
        </div>
        <div class="cart-item-price">
          ${formatPrice(product.price * item.quantity)}
        </div>
      `;
      container.appendChild(row);
    });
  }

  updateSummary();

  container.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const role = target.getAttribute("data-role");
    const productId = target.getAttribute("data-product");
    if (!role || !productId) return;
    if (role === "inc") {
      changeQuantity(productId, 1);
      renderCartPage();
    }
    if (role === "dec") {
      changeQuantity(productId, -1);
      renderCartPage();
    }
    if (role === "remove") {
      removeFromCart(productId);
      renderCartPage();
    }
  });

  const checkoutButton = document.getElementById("checkoutButton");
  if (checkoutButton) {
    checkoutButton.addEventListener("click", () => {
      if (!getCart().length) {
        alert("Your cart is empty. Add items before checking out.");
        return;
      }
      alert("This is a demo checkout. You can hook this up to a real payment flow.");
    });
  }
}

function updateSummary() {
  const cart = getCart();
  let subtotal = 0;
  cart.forEach((item) => {
    const product = products.find((p) => p.id === item.id);
    if (!product) return;
    subtotal += product.price * item.quantity;
  });

  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const subtotalEl = document.getElementById("summarySubtotal");
  const taxEl = document.getElementById("summaryTax");
  const totalEl = document.getElementById("summaryTotal");
  if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
  if (taxEl) taxEl.textContent = formatPrice(tax);
  if (totalEl) totalEl.textContent = formatPrice(total);
}

document.addEventListener("DOMContentLoaded", () => {
  syncYear();
  setupThemeToggle();
  setupMenuToggle();

  if (document.getElementById("featuredGrid")) {
    renderFeatured("all");
    renderBestsellers();
    attachProductListeners();
    setupTabs();
    setupCategoriesFilter();
    updateCartIndicator();
  }

  if (document.getElementById("cartItemsContainer")) {
    renderCartPage();
  }
});

