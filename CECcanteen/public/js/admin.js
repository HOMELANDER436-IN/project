// Enhanced Admin JavaScript - Fixed functionality
let currentTab = 'orders';

document.addEventListener('DOMContentLoaded', function() {
    setupTabSwitching();
    loadOrders();
    loadMenuItems();
    loadCustomers();
    loadReports();
});

function setupTabSwitching() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabName = this.dataset.tab;
            
            // Update active tab button
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Show/hide tab content
            tabContents.forEach(content => {
                if (content.id === tabName + 'Tab') {
                    content.style.display = 'block';
                } else {
                    content.style.display = 'none';
                }
            });
            
            currentTab = tabName;
            
            // Load data for the active tab
            if (tabName === 'orders') {
                loadOrders();
            } else if (tabName === 'menu') {
                loadMenuItems();
            } else if (tabName === 'customers') {
                loadCustomers();
            } else if (tabName === 'reports') {
                loadReports();
            }
        });
    });
}

function loadOrders() {
    fetch('/api/admin/orders')
        .then(response => response.json())
        .then(orders => {
            const tbody = document.getElementById('ordersTableBody');
            tbody.innerHTML = '';
            
            orders.forEach(order => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>#${order.id}</td>
                    <td>
                        <strong>${order.customer_name}</strong><br>
                        <small>${order.customer_email}</small>
                    </td>
                    <td>${order.items}</td>
                    <td>₹${order.total_amount}</td>
                    <td>${new Date(order.order_date).toLocaleDateString()}</td>
                    <td>
                        <select class="status-select" onchange="updateOrderStatus(${order.id}, this.value)">
                            <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>⏳ Pending</option>
                            <option value="Preparing" ${order.status === 'Preparing' ? 'selected' : ''}>👨‍🍳 Preparing</option>
                            <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>✅ Delivered</option>
                        </select>
                    </td>
                    <td>
                        <button class="btn-danger btn-sm" onclick="deleteOrder(${order.id})">🗑️ Delete</button>
                    </td>
                `;
                tbody.appendChild(row);
            });
        })
        .catch(error => {
            console.error('Error loading orders:', error);
            showNotification('Error loading orders', 'error');
        });
}

function updateOrderStatus(orderId, status) {
    fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Order status updated successfully!', 'success');
        } else {
            showNotification('Failed to update order status', 'error');
        }
    })
    .catch(error => {
        console.error('Error updating order status:', error);
        showNotification('Error updating order status', 'error');
    });
}

function deleteOrder(orderId) {
    if (confirm('Are you sure you want to delete this order?')) {
        showNotification('Delete functionality not implemented yet', 'info');
    }
}

function loadMenuItems() {
    fetch('/api/admin/menu')
        .then(response => response.json())
        .then(menuItems => {
            const grid = document.getElementById('menuItemsGrid');
            grid.innerHTML = '';
            
            menuItems.forEach(item => {
                const card = document.createElement('div');
                card.className = 'menu-item-card';
                card.innerHTML = `
                    <h4>${item.name}</h4>
                    <p><strong>📂 Category:</strong> ${item.category}</p>
                    <p><strong>💰 Price:</strong> ₹${item.price}</p>
                    <p><strong>📝 Description:</strong> ${item.description || 'No description'}</p>
                    <p><strong>✅ Available:</strong> ${item.available ? 'Yes' : 'No'}</p>
                    <div class="menu-item-actions">
                        <button class="btn-primary btn-sm" onclick="editMenuItem(${item.id})">✏️ Edit</button>
                        <button class="btn-danger btn-sm" onclick="deleteMenuItem(${item.id})">🗑️ Delete</button>
                    </div>
                `;
                grid.appendChild(card);
            });
        })
        .catch(error => {
            console.error('Error loading menu items:', error);
            showNotification('Error loading menu items', 'error');
        });
}

function loadCustomers() {
    fetch('/api/admin/customers')
        .then(response => response.json())
        .then(customers => {
            const tbody = document.getElementById('customersTableBody');
            tbody.innerHTML = '';
            
            customers.forEach(customer => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>#${customer.id}</td>
                    <td>${customer.name}</td>
                    <td>${customer.email}</td>
                    <td>${customer.phone || 'N/A'}</td>
                    <td>${new Date(customer.created_at).toLocaleDateString()}</td>
                    <td>${customer.total_orders}</td>
                `;
                tbody.appendChild(row);
            });
        })
        .catch(error => {
            console.error('Error loading customers:', error);
            showNotification('Error loading customers', 'error');
        });
}

function loadReports() {
    fetch('/api/admin/reports')
        .then(response => response.json())
        .then(reports => {
            document.getElementById('todaySales').textContent = `₹${reports.todaySales}`;
            document.getElementById('totalOrders').textContent = reports.totalOrders;
            document.getElementById('activeCustomers').textContent = reports.activeCustomers;
            document.getElementById('menuItems').textContent = reports.menuItems;
        })
        .catch(error => {
            console.error('Error loading reports:', error);
            showNotification('Error loading reports', 'error');
        });
}

function showAddMenuItem() {
    document.getElementById('modalTitle').textContent = '➕ Add Menu Item';
    document.getElementById('menuItemForm').reset();
    document.getElementById('itemId').value = '';
    document.getElementById('menuItemModal').classList.add('show');
}

function editMenuItem(itemId) {
    fetch('/api/admin/menu')
        .then(response => response.json())
        .then(menuItems => {
            const item = menuItems.find(i => i.id === itemId);
            if (item) {
                document.getElementById('modalTitle').textContent = '✏️ Edit Menu Item';
                document.getElementById('itemId').value = item.id;
                document.getElementById('itemName').value = item.name;
                document.getElementById('itemCategory').value = item.category;
                document.getElementById('itemPrice').value = item.price;
                document.getElementById('itemDescription').value = item.description || '';
                document.getElementById('itemAvailable').checked = item.available;
                document.getElementById('menuItemModal').classList.add('show');
            }
        })
        .catch(error => {
            console.error('Error loading menu item:', error);
            showNotification('Error loading menu item', 'error');
        });
}

function deleteMenuItem(itemId) {
    if (confirm('Are you sure you want to delete this menu item?')) {
        fetch(`/api/admin/menu/${itemId}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showNotification('Menu item deleted successfully!', 'success');
                loadMenuItems();
            } else {
                showNotification('Failed to delete menu item', 'error');
            }
        })
        .catch(error => {
            console.error('Error deleting menu item:', error);
            showNotification('Error deleting menu item', 'error');
        });
    }
}

function closeModal() {
    document.getElementById('menuItemModal').classList.remove('show');
}

// Menu item form submission
document.getElementById('menuItemForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const itemId = document.getElementById('itemId').value;
    const name = document.getElementById('itemName').value;
    const category = document.getElementById('itemCategory').value;
    const price = document.getElementById('itemPrice').value;
    const description = document.getElementById('itemDescription').value;
    const available = document.getElementById('itemAvailable').checked;
    
    const url = itemId ? `/api/admin/menu/${itemId}` : '/api/admin/menu';
    const method = itemId ? 'PUT' : 'POST';
    
    const data = {
        name,
        category,
        price: parseFloat(price),
        description,
        available
    };
    
    if (itemId) {
        data.id = parseInt(itemId);
    }
    
    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification(itemId ? 'Menu item updated successfully!' : 'Menu item added successfully!', 'success');
            closeModal();
            loadMenuItems();
        } else {
            showNotification(data.message || 'Failed to save menu item', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('An error occurred. Please try again.', 'error');
    });
});

function adminLogout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear session and redirect to home
        window.location.href = '/';
    }
}

function refreshOrders() {
    loadOrders();
    showNotification('Orders refreshed!', 'info');
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 5px;
        color: white;
        font-weight: 500;
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    
    if (type === 'success') {
        notification.style.background = '#27ae60';
    } else if (type === 'error') {
        notification.style.background = '#e74c3c';
    } else {
        notification.style.background = '#3498db';
    }
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Close modal when clicking outside
document.addEventListener('click', function(e) {
    const modal = document.getElementById('menuItemModal');
    if (e.target === modal) {
        closeModal();
    }
});