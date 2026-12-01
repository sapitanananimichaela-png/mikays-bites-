
/* =====================================
   MIKAY'S BITES - COMPLETE JAVASCRIPT
===================================== */

// ADMIN ACCOUNT
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

// DEFAULT RESTAURANT MENU
let menu = JSON.parse(localStorage.getItem("mikayMenu")) || [
    { id: 1, name: "Classic Burger", description: "Juicy burger with fresh vegetables.", price: 79, emoji: "🍔" },
    { id: 2, name: "Chicken Meal", description: "Crispy chicken with rice.", price: 99, emoji: "🍗" },
    { id: 3, name: "Cheese Pizza", description: "Cheesy pizza with a tasty crust.", price: 129, emoji: "🍕" },
    { id: 4, name: "Pancit Special", description: "Filipino-style noodles for sharing.", price: 65, emoji: "🍜" },
    { id: 5, name: "French Fries", description: "Golden and crispy potato fries.", price: 49, emoji: "🍟" },
    { id: 6, name: "Iced Drink", description: "A cool drink to complete your meal.", price: 35, emoji: "🥤" }
];

// SAVED DATA
let users = JSON.parse(localStorage.getItem("mikayUsers")) || [];
let orders = JSON.parse(localStorage.getItem("mikayOrders")) || [];
let cart = [];

let currentUser = JSON.parse(
    localStorage.getItem("mikayCurrentUser") || "null"
);

// SAVE FUNCTIONS
function saveMenu() {
    localStorage.setItem("mikayMenu", JSON.stringify(menu));
}

function saveUsers() {
    localStorage.setItem("mikayUsers", JSON.stringify(users));
}

function saveOrders() {
    localStorage.setItem("mikayOrders", JSON.stringify(orders));
}

function saveCurrentUser() {
    localStorage.setItem(
        "mikayCurrentUser",
        JSON.stringify(currentUser)
    );
}

// HTML SAFETY
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// ELEMENTS
const authPage = document.getElementById("authPage");
const appPage = document.getElementById("appPage");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const customerPage = document.getElementById("customerPage");
const adminPage = document.getElementById("adminPage");

const welcomeUser = document.getElementById("welcomeUser");

const customerMenu = document.getElementById("customerMenu");
const adminMenu = document.getElementById("adminMenu");

const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");


// =====================================
// LOGIN AND REGISTER PAGE
// =====================================

document.getElementById("showRegister").addEventListener("click", function(event) {
    event.preventDefault();

    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");
});

document.getElementById("showLogin").addEventListener("click", function(event) {
    event.preventDefault();

    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");
});


// =====================================
// REGISTER ACCOUNT
// =====================================

document.getElementById("registerBtn").addEventListener("click", function() {

    const name = document.getElementById("regName").value.trim();
    const username = document.getElementById("regUsername").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value;
    const confirmPassword = document.getElementById("regConfirm").value;

    if (!name || !username || !email || !password || !confirmPassword) {
        alert("Please complete all registration fields.");
        return;
    }

    if (username.toLowerCase() === ADMIN_USERNAME) {
        alert("This username is reserved.");
        return;
    }

    if (password.length < 6) {
        alert("Password must have at least 6 characters.");
        return;
    }

    if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
    }

    const existingUser = users.find(user =>
        user.username.toLowerCase() === username.toLowerCase() ||
        user.email.toLowerCase() === email.toLowerCase()
    );

    if (existingUser) {
        alert("Username or email is already registered.");
        return;
    }

    const newUser = {
        id: Date.now(),
        name: name,
        username: username,
        email: email,
        password: password,
        role: "customer"
    };

    users.push(newUser);
    saveUsers();

    alert("ACCOUNT CREATED SUCCESSFULLY!\n\nYou can now login.");

    document.getElementById("regName").value = "";
    document.getElementById("regUsername").value = "";
    document.getElementById("regEmail").value = "";
    document.getElementById("regPassword").value = "";
    document.getElementById("regConfirm").value = "";

    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");

    document.getElementById("loginUsername").value = username;
});


// =====================================
// LOGIN ACCOUNT
// =====================================

document.getElementById("loginBtn").addEventListener("click", function() {

    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value;

    if (!username || !password) {
        alert("Please enter your username and password.");
        return;
    }

    // ADMIN LOGIN
    if (
        username.toLowerCase() === ADMIN_USERNAME &&
        password === ADMIN_PASSWORD
    ) {
        currentUser = {
            name: "Administrator",
            username: "admin",
            role: "admin"
        };

        saveCurrentUser();
        openDashboard();
        return;
    }

    // CUSTOMER LOGIN
    const user = users.find(account =>
        account.username.toLowerCase() === username.toLowerCase() &&
        account.password === password
    );

    if (!user) {
        alert("Invalid username or password!");
        return;
    }

    currentUser = {
        name: user.name,
        username: user.username,
        role: "customer"
    };

    saveCurrentUser();
    openDashboard();
});


// =====================================
// OPEN DASHBOARD
// =====================================

function openDashboard() {

    if (!currentUser) return;

    authPage.classList.add("hidden");
    appPage.classList.remove("hidden");

    welcomeUser.textContent = "Welcome, " + currentUser.name;

    cart = [];

    if (currentUser.role === "admin") {

        customerPage.classList.add("hidden");
        adminPage.classList.remove("hidden");

        showAdminMenu();
        showOrders();

    } else {

        adminPage.classList.add("hidden");
        customerPage.classList.remove("hidden");

        showCustomerMenu();
        showCart();
    }
}


// =====================================
// DISPLAY CUSTOMER MENU
// =====================================

function showCustomerMenu() {

    customerMenu.innerHTML = menu.map(item => `

        <article class="menu-card">

            <div class="food-art">
                ${escapeHTML(item.emoji)}
            </div>

            <div class="menu-info">

                <h3>${escapeHTML(item.name)}</h3>

                <p>${escapeHTML(item.description)}</p>

                <div class="price-row">

                    <span class="price">
                        ₱${Number(item.price).toFixed(2)}
                    </span>

                    <button class="add-btn"
                        onclick="addToCart(${item.id})">
                        + Add
                    </button>

                </div>

            </div>

        </article>

    `).join("");
}


// =====================================
// ADD TO CART
// =====================================

function addToCart(id) {

    const item = menu.find(food => food.id === id);

    if (!item) return;

    const existing = cart.find(food => food.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            ...item,
            quantity: 1
        });
    }

    showCart();
}


// =====================================
// CHANGE QUANTITY
// =====================================

function changeQuantity(id, amount) {

    const item = cart.find(food => food.id === id);

    if (!item) return;

    item.quantity += amount;

    cart = cart.filter(food => food.quantity > 0);

    showCart();
}


// =====================================
// DISPLAY SHOPPING CART
// =====================================

function showCart() {

    if (cart.length === 0) {

        cartItems.innerHTML =
            '<p class="muted">Your cart is empty.</p>';

    } else {

        cartItems.innerHTML = cart.map(item => `

            <div class="cart-line">

                <span>
                    ${escapeHTML(item.name)} × ${item.quantity}
                </span>

                <span>
                    ₱${(item.price * item.quantity).toFixed(2)}

                    <button onclick="changeQuantity(${item.id}, -1)">−</button>

                    <button onclick="changeQuantity(${item.id}, 1)">+</button>
                </span>

            </div>

        `).join("");
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    cartTotal.textContent = "₱" + total.toFixed(2);
}


// =====================================
// PLACE ORDER
// =====================================

document.getElementById("placeOrderBtn").addEventListener("click", function() {

    if (cart.length === 0) {
        alert("Your cart is empty! Please add food first.");
        return;
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const order = {
        id: Date.now(),
        customer: currentUser.name,
        username: currentUser.username,
        items: cart.map(item => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price
        })),
        total: total,
        date: new Date().toLocaleString(),
        status: "Confirmed"
    };

    orders.push(order);
    saveOrders();

    document.getElementById("successDetails").textContent =
        order.items.map(item =>
            item.name + " × " + item.quantity
        ).join("\n");

    document.getElementById("successTotal").textContent =
        "TOTAL AMOUNT: ₱" + total.toFixed(2);

    document.getElementById("successModal").classList.add("show");

    cart = [];
    showCart();
});


// =====================================
// CLOSE SUCCESS POPUP
// =====================================

document.getElementById("closeSuccess").addEventListener("click", function() {

    document.getElementById("successModal").classList.remove("show");

});


// =====================================
// ADMIN - ADD FOOD
// =====================================

document.getElementById("addFoodBtn").addEventListener("click", function() {

    const name = document.getElementById("foodName").value.trim();

    const description =
        document.getElementById("foodDescription").value.trim();

    const price = Number(document.getElementById("foodPrice").value);

    const emoji =
        document.getElementById("foodEmoji").value.trim() || "🍽️";

    if (!name || !description || !document.getElementById("foodPrice").value || !Number.isFinite(price) || price <= 0) {
        alert("Please enter a valid food name, description, and price.");
        return;
    }

    const newFood = {
        id: Date.now(),
        name: name,
        description: description,
        price: price,
        emoji: emoji
    };

    menu.push(newFood);
    saveMenu();

    showAdminMenu();

    document.getElementById("foodName").value = "";
    document.getElementById("foodDescription").value = "";
    document.getElementById("foodPrice").value = "";
    document.getElementById("foodEmoji").value = "";

    alert("New food added successfully!");
});


// =====================================
// ADMIN - DISPLAY MENU
// =====================================

function showAdminMenu() {

    adminMenu.innerHTML = menu.map(item => `

        <article class="menu-card">

            <div class="food-art">
                ${escapeHTML(item.emoji)}
            </div>

            <div class="menu-info">

                <h3>${escapeHTML(item.name)}</h3>

                <p>${escapeHTML(item.description)}</p>

                <div class="price">
                    ₱${Number(item.price).toFixed(2)}
                </div>

                <button class="delete-btn"
                    onclick="deleteFood(${item.id})">
                    Delete Food
                </button>

            </div>

        </article>

    `).join("");
}


// =====================================
// ADMIN - DELETE FOOD
// =====================================

function deleteFood(id) {

    const confirmed = confirm("Are you sure you want to delete this food?");

    if (!confirmed) return;

    menu = menu.filter(item => item.id !== id);

    cart = cart.filter(item => item.id !== id);

    saveMenu();

    showAdminMenu();
}


// =====================================
// ADMIN - DISPLAY CUSTOMER ORDERS
// =====================================

function showOrders() {

    const adminOrders = document.getElementById("adminOrders");

    if (orders.length === 0) {

        adminOrders.innerHTML =
            '<p class="muted">No customer orders yet.</p>';

        return;
    }

    adminOrders.innerHTML = [...orders].reverse().map(order => `

        <div class="admin-order-card">

            <h3>Order #${order.id}</h3>

            <p><strong>Customer:</strong>
                ${escapeHTML(order.customer)}
            </p>

            <p><strong>Username:</strong>
                ${escapeHTML(order.username)}
            </p>

            <p><strong>Order Details:</strong><br>
                ${order.items.map(item =>
                    escapeHTML(item.name) + " × " + item.quantity
                ).join("<br>")}
            </p>

            <p><strong>Total:</strong>
                ₱${Number(order.total).toFixed(2)}
            </p>

            <p><strong>Date:</strong>
                ${escapeHTML(order.date)}
            </p>

            <p class="order-status">
                Status: ${escapeHTML(order.status)}
            </p>

        </div>

    `).join("");
}


// =====================================
// NAVIGATION
// =====================================

function scrollToSection(element) {

    if (element) {
        element.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

document.getElementById("navHome").addEventListener("click", function(event) {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
});

document.getElementById("navMenu").addEventListener("click", function(event) {
    event.preventDefault();

    if (currentUser.role === "admin") {
        scrollToSection(adminMenu);
    } else {
        scrollToSection(customerMenu);
    }
});

document.getElementById("navOrders").addEventListener("click", function(event) {
    event.preventDefault();

    if (currentUser.role === "admin") {
        scrollToSection(document.getElementById("adminOrders"));
    } else {
        scrollToSection(document.querySelector(".order-section"));
    }
});

document.getElementById("navAbout").addEventListener("click", function(event) {
    event.preventDefault();

    const aboutSection = customerPage.querySelectorAll(".section");

    if (aboutSection.length > 0) {
        scrollToSection(aboutSection[aboutSection.length - 1]);
    }
});


// =====================================
// LOGOUT CONFIRMATION
// =====================================

document.getElementById("logoutBtn").addEventListener("click", function() {

    document.getElementById("logoutModal").classList.add("show");

});

document.getElementById("cancelLogout").addEventListener("click", function() {

    document.getElementById("logoutModal").classList.remove("show");

});

document.getElementById("confirmLogout").addEventListener("click", function() {

    currentUser = null;
    cart = [];

    localStorage.removeItem("mikayCurrentUser");

    document.getElementById("logoutModal").classList.remove("show");

    appPage.classList.add("hidden");
    authPage.classList.remove("hidden");

    customerPage.classList.add("hidden");
    adminPage.classList.add("hidden");

    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");

    document.getElementById("loginUsername").value = "";
    document.getElementById("loginPassword").value = "";

});


// SHOW AND HIDE PASSWORD

function togglePassword(inputId, button) {

    const passwordInput = document.getElementById(inputId);

    if (passwordInput.type === "password") {

        passwordInput.type = "text";
        button.textContent = "🙈";

    } else {

        passwordInput.type = "password";
        button.textContent = "👁️";

    }
}
// INITIALIZE WEBSITE

currentUser = null;
cart = [];

localStorage.removeItem("mikayCurrentUser");

authPage.classList.remove("hidden");
appPage.classList.add("hidden");

customerPage.classList.add("hidden");
adminPage.classList.add("hidden");

loginForm.classList.remove("hidden");
registerForm.classList.add("hidden");
