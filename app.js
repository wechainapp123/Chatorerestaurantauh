// Chatore Restaurant Mobile App UI Logic

// --- MENU DATA ---
const MENU_ITEMS = [
  {
    id: 1,
    name: "Mumbai Style Pav Bhaji",
    description: "Spicy mashed potato curry cooked in butter, served with two soft toasted butter pav bread buns, onions, and lemon.",
    price: 22,
    category: "Snacks",
    image: "pav_bhaji.jpg",
    isJain: true,
    isJainAvailable: true
  },
  {
    id: 2,
    name: "Delhi Chole Bhature",
    description: "Spicy and tangy chickpea curry (chole) served with two large, fluffy golden deep-fried sourdough breads (bhature), pickle, and onions.",
    price: 18,
    category: "Main Course",
    image: "chole_bhature.jpg",
    isJain: false,
    isJainAvailable: false
  },
  {
    id: 3,
    name: "Classic Samosa Plate",
    description: "Two crispy, golden pastry pyramids stuffed with spiced potatoes and peas, served with mint and tamarind chutneys.",
    price: 12,
    category: "Snacks",
    image: "samosa.jpg",
    isJain: false,
    isJainAvailable: false
  },
  {
    id: 4,
    name: "Classic Pani Puri",
    description: "Eight crispy hollow puris stuffed with boiled potatoes/chickpeas, filled with sweet tamarind water and spicy mint-coriander water.",
    price: 14,
    category: "Chaat",
    image: "pani_puri.jpg",
    isJain: true,
    isJainAvailable: true
  },
  {
    id: 5,
    name: "Delhi Dahi Puri",
    description: "Crispy puris puffed and loaded with potatoes, sweet yogurt, red garlic chutney, green mint chutney, sev, and fresh pomegranate seeds.",
    price: 15,
    category: "Chaat",
    image: "dahi_puri.jpg",
    isJain: true,
    isJainAvailable: true
  },
  {
    id: 6,
    name: "Royal Rose Falooda",
    description: "Traditional rose syrup milk dessert with cornstarch vermicelli, sweet basil seeds (sabja), topped with vanilla ice cream and chopped pistachios.",
    price: 20,
    category: "Desserts",
    image: "falooda.jpg",
    isJain: true,
    isJainAvailable: true
  },
  {
    id: 7,
    name: "Saffron Mango Lassi",
    description: "Rich, creamy yogurt drink blended with fresh sweet Alphonso mango pulp and a touch of saffron, served chilled.",
    price: 15,
    category: "Drinks",
    image: "mango_lassi.jpg",
    isJain: true,
    isJainAvailable: true
  }
];

// --- APP STATE ---
const state = {
  cart: [],
  loyaltyPoints: 450,
  orderType: "Delivery",
  paymentMethod: "Card",
  activeTab: "home",
  address: "Hamdan Street, Sector E-10, Abu Dhabi, UAE",
  currentCategory: "All",
  
  // Tracking Animation State
  trackingActive: false,
  trackingStep: 1, // 1 to 5
  scooterX: 30,
  scooterY: 110,
  trackingInterval: null,
  countdownMinutes: 24
};

// --- CORE INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
  // Update phone time
  updatePhoneTime();
  setInterval(updatePhoneTime, 30000);

  // Splash Screen Transition
  setTimeout(() => {
    transitionSplashToHome();
  }, 2200);

  // Render initial menu
  renderMenu();

  // Render rewards
  renderRewards();
});

// Update the phone status bar time
function updatePhoneTime() {
  const timeEl = document.getElementById("status-time");
  if (timeEl) {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();
    hours = hours < 10 ? '0' + hours : hours;
    minutes = minutes < 10 ? '0' + minutes : minutes;
    timeEl.textContent = `${hours}:${minutes}`;
  }
}

// Splash Screen view transition
function transitionSplashToHome() {
  const splash = document.getElementById("screen-splash");
  const home = document.getElementById("screen-home");
  const navHome = document.getElementById("nav-home");

  if (document.startViewTransition) {
    document.startViewTransition(() => {
      splash.classList.remove("active");
      home.classList.add("active");
      navHome.classList.add("active");
    });
  } else {
    splash.classList.remove("active");
    home.classList.add("active");
    navHome.classList.add("active");
  }
  state.activeTab = "home";
}

// Navigation between bottom nav tabs
function navigateToTab(tabId) {
  if (tabId === state.activeTab) return;

  const currentScreen = document.querySelector(".screen.active");
  const targetScreen = document.getElementById(`screen-${tabId}`);
  const currentNav = document.querySelector(".bottom-nav-item.active");
  const targetNav = document.getElementById(`nav-${tabId}`);

  if (!targetScreen) return;

  // Function to switch classes in DOM
  const updateDOM = () => {
    if (currentScreen) currentScreen.classList.remove("active");
    targetScreen.classList.add("active");

    if (currentNav) currentNav.classList.remove("active");
    if (targetNav) targetNav.classList.add("active");
  };

  // View transitions support check
  if (document.startViewTransition) {
    document.startViewTransition(() => {
      updateDOM();
    });
  } else {
    updateDOM();
  }

  state.activeTab = tabId;

  // Accessibility Routing: Programmatic focus
  const header = targetScreen.querySelector("h1");
  if (header) {
    header.setAttribute("tabindex", "-1");
    header.focus();
  }

  // Auto scroll to top
  targetScreen.scrollTop = 0;
}

// Quick action menu helper
function quickActionMenu(category) {
  navigateToTab("menu");
  const tabEl = Array.from(document.querySelectorAll(".category-tab")).find(tab => tab.textContent.trim() === category);
  if (tabEl) {
    filterCategory(category, tabEl);
  }
}

// --- MENU FUNCTIONS ---
function filterCategory(category, element) {
  // Update tab CSS
  document.querySelectorAll(".category-tab").forEach(tab => tab.classList.remove("active"));
  element.classList.add("active");

  state.currentCategory = category;
  renderMenu();
}

function renderMenu() {
  const container = document.getElementById("menu-items-container");
  if (!container) return;

  container.innerHTML = "";

  // Filter items
  let items = MENU_ITEMS;
  if (state.currentCategory !== "All") {
    if (state.currentCategory === "Jain Special") {
      items = MENU_ITEMS.filter(item => item.isJain);
    } else {
      items = MENU_ITEMS.filter(item => item.category === state.currentCategory);
    }
  }

  items.forEach(item => {
    // Check if item is in cart to render quantities
    const cartItem = state.cart.find(c => c.id === item.id);
    const hasQty = cartItem && cartItem.quantity > 0;
    const qty = hasQty ? cartItem.quantity : 0;

    const jainToggleHtml = item.isJainAvailable
      ? `<label class="jain-badge" style="cursor: pointer; display: inline-flex; align-items: center; gap: 4px; user-select: none;">
          <input type="checkbox" id="jain-chk-${item.id}" ${cartItem && cartItem.isJain ? 'checked' : ''} onchange="toggleJainOption(${item.id}, this.checked)" style="accent-color: var(--accent);">
          100% Jain Friendly
        </label>`
      : `<span style="font-size: 10px; opacity: 0.5;">Pure Vegetarian</span>`;

    const card = document.createElement("div");
    card.className = "dish-card";
    card.innerHTML = `
      <div class="dish-img-wrapper">
        <img src="assets/${item.image}" alt="${item.name}" loading="lazy">
      </div>
      <div class="dish-info">
        <div class="dish-header">
          <div class="dish-name-row">
            <span class="veg-icon"><span class="veg-icon-dot"></span></span>
            <span class="dish-name">${item.name}</span>
          </div>
          <span class="dish-price">AED ${item.price}</span>
        </div>
        <p class="dish-desc">${item.description}</p>
        <div class="dish-bottom">
          ${jainToggleHtml}
          <div class="dish-actions">
            <!-- Add Button -->
            <button class="btn-dish-add" id="menu-add-btn-${item.id}" style="display: ${hasQty ? 'none' : 'flex'};" onclick="addDishToCart(${item.id})">+</button>
            
            <!-- Quantity controls if already added -->
            <div class="menu-qty-control ${hasQty ? 'active' : ''}" id="menu-qty-ctrl-${item.id}">
              <button class="menu-qty-btn" onclick="updateMenuQty(${item.id}, -1)">-</button>
              <span class="menu-qty-val" id="menu-qty-val-${item.id}">${qty}</span>
              <button class="menu-qty-btn" onclick="updateMenuQty(${item.id}, 1)">+</button>
            </div>
          </div>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

// Toggle Jain option for items in menu
function toggleJainOption(itemId, isJainChecked) {
  const cartItem = state.cart.find(c => c.id === itemId);
  if (cartItem) {
    cartItem.isJain = isJainChecked;
    renderCart();
  } else {
    // If not in cart, add first
    addDishToCart(itemId);
    const newCartItem = state.cart.find(c => c.id === itemId);
    if (newCartItem) {
      newCartItem.isJain = isJainChecked;
      renderCart();
    }
  }
}

// Add dish from Menu screen
function addDishToCart(itemId) {
  const item = MENU_ITEMS.find(i => i.id === itemId);
  if (!item) return;

  const isJainCheckbox = document.getElementById(`jain-chk-${itemId}`);
  const isJainSelected = isJainCheckbox ? isJainCheckbox.checked : false;

  state.cart.push({
    id: item.id,
    name: item.name,
    price: item.price,
    image: item.image,
    quantity: 1,
    isJain: isJainSelected
  });

  updateCartBadge();
  renderMenu();
  renderCart();
}

// Add from Home Screen featured card
function addFeaturedToCart(itemId, name, price, image) {
  const itemInCart = state.cart.find(c => c.id === itemId);
  if (itemInCart) {
    itemInCart.quantity++;
  } else {
    state.cart.push({
      id: itemId,
      name: name,
      price: price,
      image: image,
      quantity: 1,
      isJain: false
    });
  }
  updateCartBadge();
  renderMenu();
  renderCart();
  
  // Show a visual success toast
  showToast("Chatore Restaurant", "Added Pav Bhaji to your Cart!");
}

// Update quantities in Menu screen
function updateMenuQty(itemId, delta) {
  const cartItem = state.cart.find(c => c.id === itemId);
  if (!cartItem) return;

  cartItem.quantity += delta;
  if (cartItem.quantity <= 0) {
    state.cart = state.cart.filter(c => c.id !== itemId);
  }

  updateCartBadge();
  renderMenu();
  renderCart();
}

// --- CART FUNCTIONS ---
function updateCartBadge() {
  const badge = document.getElementById("cart-badge-ui");
  if (!badge) return;

  const totalQty = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  badge.textContent = totalQty;
  if (totalQty > 0) {
    badge.classList.add("show");
  } else {
    badge.classList.remove("show");
  }
}

function renderCart() {
  const emptyView = document.getElementById("empty-cart-view");
  const contentView = document.getElementById("cart-content-view");
  const itemsContainer = document.getElementById("cart-items-container");

  if (!emptyView || !contentView || !itemsContainer) return;

  if (state.cart.length === 0) {
    emptyView.style.display = "flex";
    contentView.style.display = "none";
    return;
  }

  emptyView.style.display = "none";
  contentView.style.display = "block";
  itemsContainer.innerHTML = "";

  state.cart.forEach(item => {
    const itemEl = document.createElement("div");
    itemEl.className = "cart-item";
    itemEl.innerHTML = `
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <span>AED ${item.price} ${item.isJain ? '<strong style="color: var(--accent); margin-left:6px;">[Jain]</strong>' : ''}</span>
      </div>
      <div class="cart-item-controls">
        <div class="menu-qty-control active" style="display: flex;">
          <button class="menu-qty-btn" onclick="updateCartQty(${item.id}, -1)">-</button>
          <span class="menu-qty-val">${item.quantity}</span>
          <button class="menu-qty-btn" onclick="updateCartQty(${item.id}, 1)">+</button>
        </div>
      </div>
    `;
    itemsContainer.appendChild(itemEl);
  });

  // Calculate pricing
  const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const delivery = state.orderType === "Delivery" ? 5 : 0;
  const vat = subtotal * 0.05;
  const total = subtotal + delivery + vat;

  document.getElementById("summary-subtotal").textContent = `AED ${subtotal.toFixed(2)}`;
  document.getElementById("summary-delivery").textContent = `AED ${delivery.toFixed(2)}`;
  document.getElementById("summary-vat").textContent = `AED ${vat.toFixed(2)}`;
  document.getElementById("summary-total").textContent = `AED ${total.toFixed(2)}`;
}

function updateCartQty(itemId, delta) {
  const cartItem = state.cart.find(c => c.id === itemId);
  if (!cartItem) return;

  cartItem.quantity += delta;
  if (cartItem.quantity <= 0) {
    state.cart = state.cart.filter(c => c.id !== itemId);
  }

  updateCartBadge();
  renderMenu();
  renderCart();
}

function toggleOrderType(type) {
  state.orderType = type;
  
  const delBtn = document.getElementById("btn-toggle-delivery");
  const pickBtn = document.getElementById("btn-toggle-pickup");
  const addressSec = document.getElementById("address-section");
  const deliveryRow = document.getElementById("delivery-row");

  if (type === "Delivery") {
    delBtn.classList.add("active");
    pickBtn.classList.remove("active");
    addressSec.style.display = "block";
    deliveryRow.style.display = "flex";
  } else {
    delBtn.classList.remove("active");
    pickBtn.classList.add("active");
    addressSec.style.display = "none";
    deliveryRow.style.display = "none";
  }

  renderCart();
}

function selectPayment(method, element) {
  state.paymentMethod = method;
  document.querySelectorAll(".payment-card").forEach(card => card.classList.remove("active"));
  element.classList.add("active");
}

// --- ORDER ACTION & SIMULATION ENGINE ---
function placeOrder() {
  // Capture address
  const addrField = document.getElementById("cart-address");
  if (addrField) {
    state.address = addrField.value;
  }

  // Clear cart visually and internally
  state.cart = [];
  updateCartBadge();
  renderMenu();

  // Route to tracking screen
  navigateToTab("tracking");
  
  // Start the live simulation
  startTrackingSimulation();
}

function goToTracking() {
  navigateToTab("tracking");
  if (!state.trackingActive) {
    startTrackingSimulation();
  }
}

function startTrackingSimulation() {
  if (state.trackingInterval) {
    clearInterval(state.trackingInterval);
  }

  state.trackingActive = true;
  state.trackingStep = 1;
  state.countdownMinutes = 24;
  updateTrackingUI();

  // Reset scooter position
  const scooter = document.getElementById("scooter-marker");
  if (scooter) {
    scooter.style.left = "30px";
    scooter.style.top = "110px";
  }

  // Simulation steps timer
  // Step 1: Placed (Instant)
  // Step 2: Preparing (after 4s)
  // Step 3: Ready (after 8s)
  // Step 4: Out for Delivery (after 12s, scooter moves)
  // Step 5: Delivered (after 20s)

  let ticks = 0;
  state.trackingInterval = setInterval(() => {
    ticks++;
    
    if (ticks === 4) {
      state.trackingStep = 2; // Being Prepared
      state.countdownMinutes = 20;
      updateTrackingUI();
      showToast("Order Status", "Your delicious street food is being prepared!");
    } else if (ticks === 8) {
      state.trackingStep = 3; // Ready for Dispatch
      state.countdownMinutes = 16;
      updateTrackingUI();
      showToast("Order Status", "Order is ready! Dispatching shortly.");
    } else if (ticks === 12) {
      state.trackingStep = 4; // Out for Delivery
      state.countdownMinutes = 10;
      updateTrackingUI();
      showToast("Order Status", "Scooter is on the way to Hamdan Street!");
      animateScooterOnMap();
    } else if (ticks === 20) {
      state.trackingStep = 5; // Delivered
      state.countdownMinutes = 0;
      state.trackingActive = false;
      updateTrackingUI();
      showToast("Delivered!", "Your order from Chatore has been delivered. Enjoy!");
      clearInterval(state.trackingInterval);
    }
  }, 1000);
}

function updateTrackingUI() {
  const steps = document.getElementById("tracking-stepper");
  const timer = document.getElementById("tracking-timer");
  const islandTimer = document.getElementById("island-timer");

  if (!steps) return;

  // Set countdown time
  if (timer) {
    if (state.countdownMinutes > 0) {
      timer.textContent = `Arriving in ${state.countdownMinutes} mins`;
      if (islandTimer) islandTimer.textContent = `Arriving in ${state.countdownMinutes}m`;
    } else {
      timer.textContent = `Delivered!`;
      if (islandTimer) islandTimer.textContent = `Delivered! 😋`;
    }
  }

  // Update Stepper HTML classes
  const rows = steps.querySelectorAll(".step-row");
  rows.forEach((row, index) => {
    const stepNum = index + 1;
    row.classList.remove("completed", "active");
    
    if (stepNum < state.trackingStep) {
      row.classList.add("completed");
    } else if (stepNum === state.trackingStep) {
      row.classList.add("active");
    }
  });
}

function animateScooterOnMap() {
  const scooter = document.getElementById("scooter-marker");
  if (!scooter) return;

  // Coordinates matching the path: M 30 110 L 150 110 L 150 40 L 320 40
  // Animate: 30,110 -> 150,110 -> 150,40 -> 320,40
  
  // Phase 1: 30,110 -> 150,110 (takes 2 seconds)
  setTimeout(() => {
    scooter.style.left = "135px";
    scooter.style.top = "105px";
  }, 100);

  // Phase 2: 150,110 -> 150,40 (takes 2 seconds)
  setTimeout(() => {
    scooter.style.left = "135px";
    scooter.style.top = "35px";
  }, 2200);

  // Phase 3: 150,40 -> 320,40 (takes 2.5 seconds)
  setTimeout(() => {
    scooter.style.left = "305px";
    scooter.style.top = "35px";
  }, 4500);
}

// --- LOYALTY REWARDS SYSTEM ---
const VOUCHERS = [
  {
    id: 1,
    title: "Free Samosa Plate",
    cost: 300,
    desc: "Redeem for 1 portion of hot crispy samosas.",
    code: "FREESAM"
  },
  {
    id: 2,
    title: "Free Mango Lassi",
    cost: 400,
    desc: "Redeem for 1 fresh clay cup of Mango Lassi.",
    code: "FREELAS"
  },
  {
    id: 3,
    title: "20% Off Next Order",
    cost: 500,
    desc: "Redeem to get 20% discount coupon code.",
    code: "CHAT20"
  }
];

function renderRewards() {
  const container = document.getElementById("vouchers-container");
  const pointsVal = document.getElementById("loyalty-points-val");
  const fillBar = document.getElementById("rewards-progress-fill");
  const progressTxt = document.getElementById("points-progress-text");

  if (!container || !pointsVal) return;

  pointsVal.textContent = state.loyaltyPoints;

  // Progress Bar updates
  if (fillBar && progressTxt) {
    const nextRewardPoints = 500;
    const progressPercent = Math.min((state.loyaltyPoints / nextRewardPoints) * 100, 100);
    fillBar.style.width = `${progressPercent}%`;
    progressTxt.textContent = `${state.loyaltyPoints} / ${nextRewardPoints} Points`;
  }

  container.innerHTML = "";

  VOUCHERS.forEach(v => {
    const canRedeem = state.loyaltyPoints >= v.cost;
    const card = document.createElement("div");
    card.className = "voucher-card";
    card.innerHTML = `
      <div class="voucher-details">
        <h4>${v.title}</h4>
        <p>${v.cost} Points required</p>
        <span style="font-size: 10px; opacity:0.7; color: var(--text);">${v.desc}</span>
      </div>
      <button class="btn-redeem ${canRedeem ? '' : 'disabled'}" ${canRedeem ? '' : 'disabled'} onclick="redeemPoints(${v.id}, ${v.cost}, '${v.title}', '${v.code}')">
        Redeem
      </button>
    `;
    container.appendChild(card);
  });
}

function redeemPoints(voucherId, cost, title, code) {
  if (state.loyaltyPoints < cost) return;

  state.loyaltyPoints -= cost;
  renderRewards();
  
  // Custom dialog code banner overlay instead of a basic alert
  showToast("Reward Redeemed!", `Promo code: ${code}. Write this down to apply on checkout!`);
  
  // Render voucher modal/overlay or popover
  const dynamicIsland = document.getElementById("dynamic-island");
  if (dynamicIsland) {
    // Flash dynamic island gold!
    dynamicIsland.style.backgroundColor = "var(--highlight)";
    setTimeout(() => {
      dynamicIsland.style.backgroundColor = "#000";
    }, 1500);
  }
}

// --- CALL OVERLAY SIMULATOR ---
function simulateCall() {
  const overlay = document.getElementById("call-overlay");
  const status = document.getElementById("call-status-text");
  if (overlay) {
    overlay.classList.add("active");
    if (status) status.textContent = "Calling Chatore Abu Dhabi...";
    
    // Auto-answer after 2s
    setTimeout(() => {
      if (status) status.textContent = "Connected (00:01)";
      // Tick seconds
      let sec = 1;
      state.callTimer = setInterval(() => {
        sec++;
        let m = Math.floor(sec / 60);
        let s = sec % 60;
        m = m < 10 ? '0' + m : m;
        s = s < 10 ? '0' + s : s;
        if (status) status.textContent = `Connected (${m}:${s})`;
      }, 1000);
    }, 2000);
  }
}

function endSimulatedCall() {
  const overlay = document.getElementById("call-overlay");
  const status = document.getElementById("call-status-text");
  
  if (overlay) {
    overlay.classList.remove("active");
    if (state.callTimer) {
      clearInterval(state.callTimer);
    }
    if (status) status.textContent = "Calling...";
  }
}

// --- PUSH NOTIFICATION SIMULATION ENGINE ---
function triggerSimulatedNotification(notifId) {
  const toast = document.getElementById("push-toast");
  const title = document.getElementById("toast-title-text");
  const body = document.getElementById("toast-body-text");

  if (!toast || !title || !body) return;

  let headerText = "Chatore Restaurant";
  let bodyText = "";
  let actionTab = "";
  let categoryFilter = "";

  if (notifId === 1) {
    headerText = "Fresh Chaat Counter! 🔥";
    bodyText = "Fresh Pani Puri ready! Order now from Chatore";
    actionTab = "menu";
    categoryFilter = "Chaat";
  } else if (notifId === 2) {
    headerText = "Rewards Tracker 🌟";
    bodyText = "You have 450 points. Just 50 more for a FREE Samosa plate!";
    actionTab = "rewards";
  } else if (notifId === 3) {
    headerText = "Abu Dhabi BOGO Offer 🎁";
    bodyText = "Today only: Buy 1 Chole Bhature get 1 FREE";
    actionTab = "menu";
    categoryFilter = "Main Course";
  }

  title.textContent = headerText;
  body.textContent = bodyText;

  // Clear previous click events on toast
  toast.onclick = () => {
    toast.classList.remove("show");
    navigateToTab(actionTab);
    if (categoryFilter) {
      const tabEl = Array.from(document.querySelectorAll(".category-tab")).find(tab => tab.textContent.trim() === categoryFilter);
      if (tabEl) {
        filterCategory(categoryFilter, tabEl);
      }
    }
  };

  // Play a soft beep in modern browsers (standard audio synth)
  playNotificationSound();

  // Slide toast in
  toast.classList.add("show");

  // Auto slide out after 5s
  setTimeout(() => {
    toast.classList.remove("show");
  }, 5000);
}

// Toast helper inside the app (general toast alerts)
function showToast(header, text) {
  const toast = document.getElementById("push-toast");
  const title = document.getElementById("toast-title-text");
  const body = document.getElementById("toast-body-text");

  if (!toast || !title || !body) return;

  title.textContent = header;
  body.textContent = text;
  toast.onclick = () => {
    toast.classList.remove("show");
  };

  playNotificationSound();
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 5000);
}

function playNotificationSound() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(830, audioCtx.currentTime); // high tone
    gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime); // low volume
    
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.12);
  } catch (e) {
    console.log("Audio contexts blocked or not supported: ", e);
  }
}
