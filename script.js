// Product Data
const products = [
    {
        id: 1,
        name: 'ম্যাগনেটিক ফ্লোটিং ল্যাম্প',
        price: 18000,
        image: 'https://images.unsplash.com/photo-1542487354-feaf93476caa?q=80&w=500&auto=format&fit=crop'
    },
    {
        id: 2,
        name: 'লেভিটেটিং আর্থ গ্লোব',
        price: 15600,
        image: 'https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?q=80&w=500&auto=format&fit=crop'
    },
    {
        id: 3,
        name: 'জিরো-গ্র্যাভিটি রিক্লাইনার',
        price: 108000,
        image: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?q=80&w=500&auto=format&fit=crop'
    },
    {
        id: 4,
        name: 'অ্যান্টি-গ্র্যাভিটি হিউমিডিফায়ার',
        price: 10800,
        image: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?q=80&w=500&auto=format&fit=crop'
    }
];

// State
let cart = [];

// DOM Elements
const productGrid = document.getElementById('productGrid');
const cartBtn = document.querySelector('.cart-btn');
const closeCartBtn = document.getElementById('closeCart');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartItemsContainer = document.getElementById('cartItems');
const cartCountElements = document.querySelectorAll('.cart-count');
const cartTotalPrice = document.getElementById('cartTotalPrice');
const navbar = document.getElementById('navbar');
const mobileToggle = document.getElementById('mobile-toggle');
const navLinks = document.querySelector('.nav-links');
const toastContainer = document.getElementById('toast-container');
const newsletterForm = document.getElementById('newsletterForm');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    setupEventListeners();
    loadCart();
});

// Render Products
function renderProducts() {
    productGrid.innerHTML = products.map(product => `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image-wrap">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <div class="product-price">৳${product.price.toLocaleString('en-IN')}</div>
                <button class="btn btn-primary product-btn" onclick="addToCart(${product.id})">কার্টে যোগ করুন</button>
            </div>
        </div>
    `).join('');
}

// Event Listeners
function setupEventListeners() {
    // Scroll effect for navbar
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile Menu Toggle
    mobileToggle.addEventListener('click', () => {
        mobileToggle.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    // Close mobile menu when link clicked
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            mobileToggle.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });

    // Cart Toggle
    cartBtn.addEventListener('click', toggleCart);
    closeCartBtn.addEventListener('click', toggleCart);
    cartOverlay.addEventListener('click', toggleCart);

    // Checkout Button
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                showToast('কার্ট খালি', 'অনুগ্রহ করে প্রথমে কিছু পণ্য যোগ করুন।');
                return;
            }
            showToast('প্রসেসিং', 'নিরাপদ সার্ভারে যুক্ত হচ্ছে...');
            setTimeout(() => {
                cart = [];
                saveCart();
                updateCartUI();
                toggleCart();
                showToast('সফল', 'অর্ডার সফলভাবে সম্পন্ন হয়েছে!');
            }, 2000);
        });
    }

    // Newsletter Setup
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = e.target.querySelector('input').value;
        showToast('Subscribed!', `Welcome to GravityX Network, ${email}`);
        e.target.reset();
    });
}

function toggleCart() {
    cartSidebar.classList.toggle('active');
    cartOverlay.classList.toggle('active');
}

// Cart Functionality
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartUI();
    showToast('কার্টে যোগ হয়েছে', `${product.name} কার্টে যোগ করা হয়েছে।`);

    // Animate cart icon
    cartBtn.style.transform = 'scale(1.2)';
    setTimeout(() => {
        cartBtn.style.transform = 'scale(1)';
    }, 200);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
}

function updateQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

function updateCartUI() {
    // Update Counts
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElements.forEach(el => el.textContent = totalItems);

    // Update Total Price
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalPrice.textContent = `৳${total.toLocaleString('en-IN')}`;

    // Render Items
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-cart-msg">আপনার কার্ট খালি। শপিং শুরু করুন।</div>';
        return;
    }

    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-img">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">৳${(item.price * item.quantity).toLocaleString('en-IN')}</div>
                <div class="cart-item-actions">
                    <div class="qty-controls">
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                    <button class="remove-btn" onclick="removeFromCart(${item.id})">রিমুভ</button>
                </div>
            </div>
        </div>
    `).join('');
}

function saveCart() {
    localStorage.setItem('gravityx_cart', JSON.stringify(cart));
}

function loadCart() {
    try {
        const saved = localStorage.getItem('gravityx_cart');
        if (saved) {
            cart = JSON.parse(saved);
            // Sync past cart state with the new prices and formats
            cart = cart.map(cartItem => {
                const product = products.find(p => p.id === cartItem.id);
                return product ? { ...cartItem, price: product.price, name: product.name, image: product.image } : cartItem;
            });
            updateCartUI();
        }
    } catch (e) {
        cart = [];
        localStorage.removeItem('gravityx_cart');
    }
}

// Toast Notifications
function showToast(title, message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <strong>${title}</strong>
        <div style="font-size: 0.9rem; margin-top: 5px; color: var(--text-secondary);">${message}</div>
    `;

    toastContainer.appendChild(toast);

    // Automatically remove toast after animation ends
    setTimeout(() => {
        if (toast.parentNode === toastContainer) {
            toastContainer.removeChild(toast);
        }
    }, 3000);
}
