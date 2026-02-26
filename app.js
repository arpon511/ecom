/**
 * App.js - Gen-Z Grocery App Logic
 * Modular Vanilla JS, No jQuery.
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Advanced Scroll Reveal & Staggers ---
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            entry.target.classList.add('active');

            // Handle staggered children if any
            const staggers = entry.target.querySelectorAll('.stagger-item');
            staggers.forEach((el, i) => {
                el.style.transitionDelay = `${(i + 1) * 0.1}s`;
                el.classList.add('active');
            });

            // Trigger specific animations (like stats)
            if (entry.target.id === 'stats' || entry.target.querySelector('.stat-number')) {
                animateStats();
            }

            observer.unobserve(entry.target);
        });
    }, revealOptions);

    document.querySelectorAll('.reveal').forEach(el => revealOnScroll.observe(el));

    // --- 2. Premium Navbar Logic ---
    const navbar = document.querySelector('.glass-nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            navbar.classList.add('shrink');
        } else {
            navbar.classList.remove('shrink');
        }
    });


    // --- 3. Cart System Logic ---
    const FREE_SHIPPING_THRESHOLD = 30.00;
    const cartKey = 'zolt_cart';
    let cart = JSON.parse(localStorage.getItem(cartKey)) || [];

    // DOM Elements
    const cartBadge = document.querySelector('.cart-badge');
    const cartCountHeader = document.getElementById('cartCountHeader');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const emptyCartMessage = document.getElementById('emptyCartMessage');
    const cartSubtotalEl = document.getElementById('cartSubtotal');
    const cartDeliveryEl = document.getElementById('cartDelivery');
    const cartTotalEl = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');

    // Shipping DOM
    const shippingMessage = document.getElementById('shippingMessage');
    const shippingProgress = document.getElementById('shippingProgress');

    // Bootstrap Components
    const toastEl = document.getElementById('cartToast');
    const toast = new bootstrap.Toast(toastEl, { delay: 2000 });

    // Initialize Cart
    updateCartUI();

    // Event Delegation for Adding to Cart
    document.body.addEventListener('click', (e) => {
        const addBtn = e.target.closest('.add-to-cart-btn');
        if (addBtn) {
            const id = addBtn.dataset.id;
            const name = addBtn.dataset.name;
            const price = parseFloat(addBtn.dataset.price);

            addToCart({ id, name, price });
            showToastMessage(`Added ${name} to cart!`);

            // Add scale animation to button
            addBtn.style.transform = 'scale(1.2)';
            setTimeout(() => addBtn.style.transform = '', 200);
        }
    });

    // Event Delegation for Cart Item Quantity Controls and Delete
    cartItemsContainer.addEventListener('click', (e) => {
        const minusBtn = e.target.closest('.qty-minus');
        const plusBtn = e.target.closest('.qty-plus');
        const deleteBtn = e.target.closest('.delete-item');

        if (minusBtn) {
            const id = minusBtn.dataset.id;
            updateQuantity(id, -1);
        }
        if (plusBtn) {
            const id = plusBtn.dataset.id;
            updateQuantity(id, 1);
        }
        if (deleteBtn) {
            const id = deleteBtn.dataset.id;
            removeFromCart(id);
        }
    });

    // Cart Functions
    function addToCart(product) {
        const itemIndex = cart.findIndex(item => item.id === product.id);
        if (itemIndex > -1) {
            cart[itemIndex].quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        saveAndRender();
    }

    function updateQuantity(id, change) {
        const itemIndex = cart.findIndex(item => item.id === id);
        if (itemIndex > -1) {
            const newQuantity = cart[itemIndex].quantity + change;
            if (newQuantity <= 0) {
                cart.splice(itemIndex, 1);
            } else {
                cart[itemIndex].quantity = newQuantity;
            }
            saveAndRender();
        }
    }

    function removeFromCart(id) {
        cart = cart.filter(item => item.id !== id);
        saveAndRender();
    }

    function saveAndRender() {
        localStorage.setItem(cartKey, JSON.stringify(cart));
        updateCartUI();
    }

    function updateCartUI() {
        const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
        const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

        // Update counts
        cartBadge.textContent = totalItems;
        if (totalItems === 0) {
            cartBadge.classList.add('d-none');
        } else {
            cartBadge.classList.remove('d-none');
        }
        cartCountHeader.textContent = totalItems;

        // Render Items
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '';
            cartItemsContainer.appendChild(emptyCartMessage);
            emptyCartMessage.classList.remove('d-none');
            checkoutBtn.disabled = true;
        } else {
            emptyCartMessage.classList.add('d-none');
            cartItemsContainer.innerHTML = '';

            cart.forEach(item => {
                const itemHTML = `
                    <div class="d-flex align-items-center gap-3 mb-3 bg-secondary bg-opacity-10 p-2 rounded-4">
                        <div class="bg-dark rounded-3 d-flex align-items-center justify-content-center p-2" style="width: 60px; height: 60px;">
                            <i class="bi bi-box fs-3 text-secondary"></i>
                        </div>
                        <div class="flex-grow-1">
                            <h6 class="mb-0 text-white fw-bold fs-6">${item.name}</h6>
                            <p class="mb-0 text-lime fw-bold">$${item.price.toFixed(2)}</p>
                        </div>
                        <div class="d-flex flex-column align-items-end gap-2">
                            <button class="btn btn-sm text-secondary p-0 delete-item" data-id="${item.id}">
                                <i class="bi bi-trash3"></i>
                            </button>
                            <div class="btn-group align-items-center bg-dark rounded-pill p-1 gap-2" role="group">
                                <button type="button" class="btn btn-dark text-white qty-btn qty-minus" data-id="${item.id}">-</button>
                                <span class="text-white fw-bold px-1" style="min-width: 20px; text-align:center;">${item.quantity}</span>
                                <button type="button" class="btn btn-lime text-dark qty-btn qty-plus" data-id="${item.id}">+</button>
                            </div>
                        </div>
                    </div>
                `;
                cartItemsContainer.insertAdjacentHTML('beforeend', itemHTML);
            });
            checkoutBtn.disabled = false;
        }

        // Totals Calculation
        let delivery = 4.99;

        // Free shipping calculation
        const progressPercentage = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);
        shippingProgress.style.width = `${progressPercentage}%`;

        if (subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0) {
            delivery = 0;
            if (subtotal === 0) {
                shippingMessage.innerHTML = `Add <span class="text-lime">$${FREE_SHIPPING_THRESHOLD.toFixed(2)}</span> more for <span class="text-lime">Free Shipping!</span>`;
                shippingProgress.style.width = '0%';
            } else {
                shippingMessage.innerHTML = `<i class="bi bi-box2-heart-fill"></i> You unlocked <span class="text-lime fw-bold">Free Shipping!</span>`;
                shippingProgress.classList.add('bg-success');
            }
        } else {
            const amountLeft = FREE_SHIPPING_THRESHOLD - subtotal;
            shippingMessage.innerHTML = `Add $${amountLeft.toFixed(2)} more for <span class="text-lime">Free Shipping!</span>`;
            shippingProgress.classList.remove('bg-success');
        }

        const total = subtotal + delivery;

        cartSubtotalEl.textContent = `$${subtotal.toFixed(2)}`;
        cartDeliveryEl.textContent = delivery === 0 ? (subtotal === 0 ? '$0.00' : 'FREE') : `$${delivery.toFixed(2)}`;
        cartTotalEl.textContent = `$${total.toFixed(2)}`;
    }

    // --- 4. Product Database & Portfolio Logic ---
    const dbProducts = [
        // Snacks
        { id: "s1", name: "Fiery Nacho Chips", category: "snacks", price: 2.49, img: "assets/img/chips.jpg" },
        { id: "s2", name: "Classic Potato Crisps", category: "snacks", price: 1.99, img: "assets/img/chips.jpg" }, // Use chips.jpg as fallback or general snack
        { id: "s3", name: "Gummy Bears", category: "snacks", price: 3.50, img: "assets/img/chips.jpg" }, // Better to have a generic snack image
        // Energy
        { id: "e1", name: "Volt Energy Drink", category: "energy", price: 3.00, img: "assets/img/energy.jpg" },
        { id: "e2", name: "Zero Sugar Cola", category: "energy", price: 1.50, img: "assets/img/energy.jpg" },
        // Fresh Produce
        { id: "f1", name: "Organic Hass Avocado", category: "fresh", price: 3.99, img: "assets/img/avocado.jpg" },
        { id: "f2", name: "Mixed Salad Greens", category: "fresh", price: 2.80, img: "assets/img/salad.jpg" },
        { id: "f3", name: "Sweet Strawberries", category: "fresh", price: 4.50, img: "assets/img/salad.jpg" }, // Fallback to salad or better produce
        // Dairy & Bakery
        { id: "d1", name: "Premium Oat Milk", category: "dairy", price: 4.50, img: "assets/img/milk.jpg" },
        { id: "d2", name: "Farm Fresh Eggs", category: "dairy", price: 4.20, img: "assets/img/eggs.jpg" },
        { id: "b1", name: "Whole Wheat Bread", category: "bakery", price: 2.99, img: "assets/img/bread.jpg" },
        // Water (Adding explicitly as it was mentioned as missing)
        { id: "w1", name: "Spring Water", category: "energy", price: 3.50, img: "assets/img/water.jpg" }
    ];

    // --- 5. Premium Microinteractions & Logic ---

    // 4.1 Stats Count-up Animation
    function animateStats() {
        const stats = document.querySelectorAll('.stat-number');
        stats.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target'));
            const count = +stat.innerText.replace(/,/g, '').replace('+', '').replace('M', '');

            if (count === 0) {
                let current = 0;
                const increment = target / 50; // Smooth 50-step animation
                const timer = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        stat.innerText = formatStat(target);
                        clearInterval(timer);
                    } else {
                        stat.innerText = formatStat(Math.floor(current));
                    }
                }, 30);
            }
        });
    }

    function formatStat(num) {
        if (num >= 1000000) return (num / 1000000).toFixed(0) + 'M+';
        if (num >= 1000) return (num / 1000).toFixed(0) + 'K+';
        return num;
    }

    // 4.2 Flash Deal Countdown
    function startFlashCountdown() {
        let mins = 14;
        let secs = 59;
        const cdM = document.getElementById('cd-m');
        const cdS = document.getElementById('cd-s');

        if (!cdM || !cdS) return;

        setInterval(() => {
            if (secs > 0) {
                secs--;
            } else {
                if (mins > 0) {
                    mins--;
                    secs = 59;
                }
            }
            cdM.innerText = mins < 10 ? '0' + mins : mins;
            cdS.innerText = secs < 10 ? '0' + secs : secs;
        }, 1000);
    }
    startFlashCountdown();

    // 4.3 Wishlist System
    const wishlistKey = 'zolt_wishlist';
    let wishlist = JSON.parse(localStorage.getItem(wishlistKey)) || [];

    function toggleWishlist(id, btn) {
        const index = wishlist.indexOf(id);
        const icon = btn.querySelector('i');

        if (index > -1) {
            wishlist.splice(index, 1);
            icon.classList.replace('bi-heart-fill', 'bi-heart');
            icon.style.color = '';
            showToastMessage("Removed from wishlist");
        } else {
            wishlist.push(id);
            icon.classList.replace('bi-heart', 'bi-heart-fill');
            icon.style.color = 'var(--purple)';
            showToastMessage("Saved to wishlist!");

            // Add a little pop animation
            btn.style.transform = 'scale(1.4)';
            setTimeout(() => btn.style.transform = '', 300);
        }
        localStorage.setItem(wishlistKey, JSON.stringify(wishlist));
    }

    // Initialize Wishlist UI
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        const card = btn.closest('.product-card');
        if (!card) return;
        const id = card.getAttribute('data-id');
        if (wishlist.includes(id)) {
            const icon = btn.querySelector('i');
            icon.classList.replace('bi-heart', 'bi-heart-fill');
            icon.style.color = 'var(--purple)';
        }
    });

    document.body.addEventListener('click', (e) => {
        const wishBtn = e.target.closest('.wishlist-btn');
        if (wishBtn) {
            const card = wishBtn.closest('.product-card');
            const id = card.getAttribute('data-id');
            toggleWishlist(id, wishBtn);
        }
    });

    // 4.4 Fly-to-Cart Animation Logic (Visual enhancement)
    function flyToCart(btn) {
        const cartIcon = document.querySelector('.cart-trigger');
        if (!cartIcon) return;

        const flyingIcon = btn.querySelector('i').cloneNode(true);
        flyingIcon.classList.add('position-fixed', 'text-lime');
        flyingIcon.style.zIndex = '2000';
        flyingIcon.style.transition = 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)';

        const btnRect = btn.getBoundingClientRect();
        const cartRect = cartIcon.getBoundingClientRect();

        flyingIcon.style.left = `${btnRect.left}px`;
        flyingIcon.style.top = `${btnRect.top}px`;
        document.body.appendChild(flyingIcon);

        setTimeout(() => {
            flyingIcon.style.left = `${cartRect.left + 20}px`;
            flyingIcon.style.top = `${cartRect.top + 10}px`;
            flyingIcon.style.transform = 'scale(0.5) rotate(360deg)';
            flyingIcon.style.opacity = '0';
        }, 10);

        setTimeout(() => {
            flyingIcon.remove();
            // Bounce the cart badge
            cartIcon.classList.add('animate-bounce');
            setTimeout(() => cartIcon.classList.remove('animate-bounce'), 500);
        }, 800);
    }

    // --- 5. Dynamic Category Page Logic ---
    const categoryGrid = document.getElementById('categoryProductGrid');
    if (categoryGrid) {
        const urlParams = new URLSearchParams(window.location.search);
        let activeCategory = urlParams.get('cat') || 'all';

        const categoryTitle = document.getElementById('categoryTitle');
        const resultCount = document.getElementById('resultCount');
        const noResultsMsg = document.getElementById('noResultsMsg');
        const checkboxes = document.querySelectorAll('.filter-checkbox');
        const priceRange = document.getElementById('priceRange');
        const priceValue = document.getElementById('priceValue');
        const sortSelect = document.getElementById('sortSelect');
        const clearBtn = document.getElementById('clearFilters');

        if (activeCategory !== 'all') {
            const prettyTitle = activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1);
            categoryTitle.textContent = `${prettyTitle} Products`;
            const targetBox = document.getElementById(`cat-${activeCategory}`);
            if (targetBox) targetBox.checked = true;
        }

        function renderCategoryProducts() {
            const selectedCats = Array.from(checkboxes).filter(cb => cb.checked).map(cb => cb.value);
            const maxPrice = parseFloat(priceRange.value);
            let filtered = dbProducts.filter(p => {
                const catMatch = selectedCats.length === 0 || selectedCats.includes(p.category);
                const priceMatch = p.price <= maxPrice;
                return catMatch && priceMatch;
            });

            const sortVal = sortSelect.value;
            if (sortVal === 'price-low') filtered.sort((a, b) => a.price - b.price);
            else if (sortVal === 'price-high') filtered.sort((a, b) => b.price - a.price);

            resultCount.textContent = filtered.length;
            Array.from(categoryGrid.children).forEach(child => { if (child.id !== 'noResultsMsg') child.remove(); });

            if (filtered.length === 0) {
                noResultsMsg.style.display = 'block';
            } else {
                noResultsMsg.style.display = 'none';
                filtered.forEach(p => {
                    const html = `
                        <div class="col-12 col-sm-6 col-md-4 col-xl-3 reveal active">
                            <div class="card h-100 product-card bg-dark border-secondary border-opacity-25" data-id="${p.id}">
                                <div class="position-relative p-3 product-img-wrapper text-center">
                                    <div class="placeholder-img rounded-4 bg-secondary bg-opacity-10 d-flex align-items-center justify-content-center" style="height: 180px; overflow: hidden;">
                                        <img src="${p.img}" class="card-img-top img-fluid object-fit-contain h-100 w-100 rounded-3 mix-blend-mode-multiply" alt="${p.name}">
                                    </div>
                                    <button class="btn p-0 position-absolute top-0 end-0 m-3 z-1 text-white-50 hover-text-purple wishlist-btn" aria-label="Add to wishlist">
                                        <i class="bi bi-heart fs-4"></i>
                                    </button>
                                </div>
                                <div class="card-body d-flex flex-column pt-0 mt-3">
                                    <small class="text-lime fw-semibold mb-1 text-capitalize">${p.category}</small>
                                    <h6 class="card-title text-white fw-bold">${p.name}</h6>
                                    <div class="mt-auto d-flex align-items-center justify-content-between pt-3">
                                        <div><p class="fw-bold fs-5 text-white m-0">$${p.price.toFixed(2)}</p></div>
                                        <button class="btn btn-lime rounded-circle shadow-lime add-to-cart-btn" style="width: 40px; height: 40px;" data-id="${p.id}" data-name="${p.name}" data-price="${p.price}" aria-label="Add to cart"><i class="bi bi-plus-lg"></i></button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                    categoryGrid.insertAdjacentHTML('beforeend', html);
                });
            }
        }

        checkboxes.forEach(cb => cb.addEventListener('change', renderCategoryProducts));
        priceRange.addEventListener('input', (e) => { priceValue.textContent = e.target.value; renderCategoryProducts(); });
        sortSelect.addEventListener('change', renderCategoryProducts);
        clearBtn.addEventListener('click', () => {
            checkboxes.forEach(cb => cb.checked = false);
            priceRange.value = 20;
            priceValue.textContent = "20";
            sortSelect.value = "featured";
            categoryTitle.textContent = "All Categories";
            window.history.pushState({}, document.title, window.location.pathname);
            renderCategoryProducts();
        });
        renderCategoryProducts();
    }

    // --- 6. Event Listener Fixes ---
    // Override the main click listener to support flying effect
    document.body.addEventListener('click', (e) => {
        const addBtn = e.target.closest('.add-to-cart-btn');
        if (addBtn) {
            // We've already wrapped addToCart above, but let's make sure it's called with the button
            const id = addBtn.dataset.id;
            const name = addBtn.dataset.name;
            const price = parseFloat(addBtn.dataset.price);

            addToCart({ id, name, price }, addBtn);
            showToastMessage(`Added ${name} to cart!`);
        }
    });

    // Sync mobile cart count
    const originalUpdateUI = updateCartUI;
    updateCartUI = function () {
        originalUpdateUI();
        const mobileCount = document.getElementById('mobileCartCount');
        if (mobileCount) {
            const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
            mobileCount.innerText = totalItems;
        }
    };
    updateCartUI();
});
