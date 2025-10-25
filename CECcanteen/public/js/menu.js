// Menu page JavaScript with simplified booking
let cart = {};
let cartTotal = 0;

document.addEventListener('DOMContentLoaded', function() {
    initializeCart();
    setupCategoryFilters();
    updateCartDisplay();
});

function initializeCart() {
    // Load cart from localStorage if exists
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        calculateCartTotal();
    }
}

function setupCategoryFilters() {
    const categoryBtns = document.querySelectorAll('.category-btn');
    const menuItems = document.querySelectorAll('.menu-item');
    
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const category = this.dataset.category;
            
            // Update active button
            categoryBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Filter menu items
            menuItems.forEach(item => {
                if (category === 'all' || item.dataset.category === category) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
}

function updateQuantity(itemId, change) {
    const currentQty = cart[itemId] || 0;
    const newQty = Math.max(0, currentQty + change);
    
    if (newQty === 0) {
        delete cart[itemId];
    } else {
        cart[itemId] = newQty;
    }
    
    // Update quantity display
    document.getElementById(`qty-${itemId}`).textContent = newQty;
    
    // Save to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update cart display
    updateCartDisplay();
}

function updateCartDisplay() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotalElement = document.getElementById('cartTotal');
    
    // Calculate total items
    const totalItems = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
    cartCount.textContent = totalItems;
    
    // Calculate total price
    calculateCartTotal();
    cartTotalElement.textContent = cartTotal.toFixed(2);
    
    // Update cart items display
    updateCartItemsDisplay();
}

function calculateCartTotal() {
    cartTotal = 0;
    
    // Get menu items data
    fetch('/api/menu')
        .then(response => response.json())
        .then(menuItems => {
            cartTotal = 0;
            Object.keys(cart).forEach(itemId => {
                const item = menuItems.find(menuItem => menuItem.id == itemId);
                if (item) {
                    cartTotal += item.price * cart[itemId];
                }
            });
            
            // Update total display
            const cartTotalElement = document.getElementById('cartTotal');
            if (cartTotalElement) {
                cartTotalElement.textContent = cartTotal.toFixed(2);
            }
        })
        .catch(error => {
            console.error('Error fetching menu items:', error);
        });
}

function updateCartItemsDisplay() {
    const cartItems = document.getElementById('cartItems');
    
    if (Object.keys(cart).length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">🛒 Your cart is empty</p>';
        return;
    }
    
    // Get menu items data and display cart
    fetch('/api/menu')
        .then(response => response.json())
        .then(menuItems => {
            let cartHTML = '';
            
            Object.keys(cart).forEach(itemId => {
                const item = menuItems.find(menuItem => menuItem.id == itemId);
                if (item) {
                    cartHTML += `
                        <div class="cart-item">
                            <div>
                                <h4>${item.name}</h4>
                                <p>💰 ₹${item.price} × ${cart[itemId]}</p>
                            </div>
                            <div>
                                <button onclick="updateQuantity(${itemId}, -1)" class="quantity-btn minus">-</button>
                                <span>${cart[itemId]}</span>
                                <button onclick="updateQuantity(${itemId}, 1)" class="quantity-btn plus">+</button>
                            </div>
                        </div>
                    `;
                }
            });
            
            cartItems.innerHTML = cartHTML;
        })
        .catch(error => {
            console.error('Error fetching menu items:', error);
        });
}

// Cart sidebar functions
function toggleCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    cartSidebar.classList.toggle('open');
}

// Close cart when clicking outside
document.addEventListener('click', function(e) {
    const cartSidebar = document.getElementById('cartSidebar');
    const cartIcon = document.getElementById('cartIcon');
    
    if (!cartSidebar.contains(e.target) && !cartIcon.contains(e.target)) {
        cartSidebar.classList.remove('open');
    }
});

// Cart icon click handler
document.getElementById('cartIcon').addEventListener('click', function(e) {
    e.stopPropagation();
    toggleCart();
});

function showCheckoutForm() {
    if (Object.keys(cart).length === 0) {
        alert('🛒 Your cart is empty!');
        return;
    }
    
    // Populate order summary
    populateOrderSummary();
    
    // Show modal
    document.getElementById('checkoutModal').classList.add('show');
}

function populateOrderSummary() {
    const orderSummaryItems = document.getElementById('orderSummaryItems');
    const orderTotal = document.getElementById('orderTotal');
    
    let summaryHTML = '';
    let total = 0;
    
    fetch('/api/menu')
        .then(response => response.json())
        .then(menuItems => {
            Object.keys(cart).forEach(itemId => {
                const item = menuItems.find(menuItem => menuItem.id == itemId);
                if (item) {
                    const itemTotal = item.price * cart[itemId];
                    total += itemTotal;
                    summaryHTML += `
                        <div class="order-summary-item">
                            <span>${item.name} × ${cart[itemId]}</span>
                            <span>₹${itemTotal}</span>
                        </div>
                    `;
                }
            });
            
            orderSummaryItems.innerHTML = summaryHTML;
            orderTotal.textContent = total.toFixed(2);
        });
}

function closeCheckoutModal() {
    document.getElementById('checkoutModal').classList.remove('show');
}

// Checkout form submission
document.getElementById('checkoutForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const tokenNumber = document.getElementById('tokenNumber').value;
    const preferredTime = document.getElementById('preferredTime').value;
    const paymentMethod = document.getElementById('paymentMethod').value;
    const specialInstructions = document.getElementById('specialInstructions').value;
    
    // Prepare order data
    const orderItems = [];
    Object.keys(cart).forEach(itemId => {
        orderItems.push({
            id: parseInt(itemId),
            quantity: cart[itemId]
        });
    });
    
    // Get prices for items
    fetch('/api/menu')
        .then(response => response.json())
        .then(menuItems => {
            const itemsWithPrices = orderItems.map(orderItem => {
                const menuItem = menuItems.find(item => item.id === orderItem.id);
                return {
                    id: orderItem.id,
                    quantity: orderItem.quantity,
                    price: menuItem.price
                };
            });
            
            const totalAmount = itemsWithPrices.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            // Prepare order data
            const orderData = {
                items: itemsWithPrices,
                totalAmount: totalAmount,
                tokenNumber: tokenNumber,
                preferredTime: preferredTime,
                paymentMethod: paymentMethod,
                specialInstructions: specialInstructions
            };
            
            // Send order
            fetch('/order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData)
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Close checkout modal
                    closeCheckoutModal();
                    // Show bill
                    showBill(data.orderId, itemsWithPrices, totalAmount, paymentMethod);
                } else {
                    alert(data.message || '❌ Failed to place order. Please try again.');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('❌ An error occurred while placing the order. Please try again.');
            });
        })
        .catch(error => {
            console.error('Error fetching menu items:', error);
            alert('❌ An error occurred. Please try again.');
        });
});

function showBill(orderId, items, total, paymentMethod) {
    // Populate bill details
    document.getElementById('billOrderId').textContent = orderId;
    document.getElementById('billDate').textContent = new Date().toLocaleDateString();
    document.getElementById('billTotal').textContent = total.toFixed(2);
    document.getElementById('billPaymentMethod').textContent = paymentMethod;
    
    // Populate bill items
    let billItemsHTML = '';
    items.forEach(item => {
        const itemTotal = item.price * item.quantity;
        billItemsHTML += `
            <div class="bill-item">
                <span>${item.name} × ${item.quantity}</span>
                <span>₹${itemTotal}</span>
            </div>
        `;
    });
    document.getElementById('billItems').innerHTML = billItemsHTML;
    
    // Show payment action based on method
    const paymentAction = document.getElementById('paymentAction');
    if (paymentMethod === 'Cash') {
        paymentAction.innerHTML = `
            <div class="payment-action">
                <p>💵 Cash on Delivery</p>
                <button class="cash-confirm" onclick="confirmPayment()">✅ Confirm Cash Payment</button>
            </div>
        `;
    } else {
        paymentAction.innerHTML = `
            <div class="payment-action">
                <p>💳 Online Payment</p>
                <button class="pay-now-btn" onclick="confirmPayment()">💳 Pay Now</button>
            </div>
        `;
    }
    
    // Show bill modal
    document.getElementById('billModal').classList.add('show');
}

function closeBillModal() {
    document.getElementById('billModal').classList.remove('show');
}

function confirmPayment() {
    alert('✅ Payment confirmed! Your order has been placed successfully.');
    closeBillModal();
    
    // Clear cart
    cart = {};
    localStorage.removeItem('cart');
    updateCartDisplay();
    updateCartItemsDisplay();
    toggleCart();
}

// Close modals when clicking outside
document.addEventListener('click', function(e) {
    const checkoutModal = document.getElementById('checkoutModal');
    const billModal = document.getElementById('billModal');
    
    if (e.target === checkoutModal) {
        closeCheckoutModal();
    }
    if (e.target === billModal) {
        closeBillModal();
    }
});