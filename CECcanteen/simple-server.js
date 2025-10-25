const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(express.static('public'));

// Database
const db = new sqlite3.Database(':memory:'); // Simple in-memory database

// Initialize database
db.serialize(() => {
    // Create tables
    db.run(`CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT
    )`);
    
    db.run(`CREATE TABLE IF NOT EXISTS menu_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        price REAL,
        category TEXT
    )`);
    
    db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER,
        total REAL,
        status TEXT DEFAULT 'Pending'
    )`);
    
    // Add sample data
    const menuItems = [
        ['Veg Biryani', 80, 'Main Course'],
        ['Chicken Biryani', 120, 'Main Course'],
        ['Dal Rice', 60, 'Main Course'],
        ['Tea', 10, 'Beverages'],
        ['Coffee', 15, 'Beverages']
    ];
    
    const stmt = db.prepare('INSERT INTO menu_items (name, price, category) VALUES (?, ?, ?)');
    menuItems.forEach(item => stmt.run(item));
    stmt.finalize();
});

// Routes
app.get('/', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>CECcanteen</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f0f0f0; }
            .container { max-width: 800px; margin: 0 auto; background: white; padding: 20px; border-radius: 10px; }
            .header { text-align: center; color: #333; }
            .login-section { display: flex; gap: 20px; margin: 20px 0; }
            .login-box { flex: 1; padding: 20px; border: 2px solid #ddd; border-radius: 10px; }
            .student { border-color: #3498db; }
            .admin { border-color: #e74c3c; }
            input, button { width: 100%; padding: 10px; margin: 5px 0; border: 1px solid #ddd; border-radius: 5px; }
            button { background: #3498db; color: white; border: none; cursor: pointer; }
            .admin button { background: #e74c3c; }
            .menu { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 20px 0; }
            .menu-item { border: 1px solid #ddd; padding: 15px; border-radius: 5px; }
            .cart { position: fixed; top: 10px; right: 10px; background: #27ae60; color: white; padding: 10px; border-radius: 5px; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1 class="header">🍽️ CECcanteen</h1>
            
            <div class="login-section">
                <div class="login-box student">
                    <h3>👨‍🎓 Student Login</h3>
                    <input type="text" id="studentName" placeholder="Your Name">
                    <input type="email" id="studentEmail" placeholder="Your Email">
                    <button onclick="studentLogin()">Login</button>
                </div>
                
                <div class="login-box admin">
                    <h3>👨‍💼 Admin Login</h3>
                    <input type="email" id="adminEmail" placeholder="Admin Email">
                    <input type="password" id="adminPassword" placeholder="Password">
                    <button onclick="adminLogin()">Login</button>
                </div>
            </div>
            
            <div id="menu" style="display: none;">
                <h2>🍽️ Menu</h2>
                <div class="menu" id="menuItems"></div>
                <button onclick="showCart()">View Cart</button>
            </div>
            
            <div id="admin" style="display: none;">
                <h2>🏢 Admin Dashboard</h2>
                <button onclick="loadOrders()">View Orders</button>
                <button onclick="addMenuItem()">Add Menu Item</button>
                <div id="adminContent"></div>
            </div>
        </div>
        
        <div class="cart" id="cart" style="display: none;">
            Cart: <span id="cartCount">0</span> items
        </div>
        
        <script>
            let cart = {};
            let currentUser = null;
            
            function studentLogin() {
                const name = document.getElementById('studentName').value;
                const email = document.getElementById('studentEmail').value;
                
                if (!name || !email) {
                    alert('Please fill in all fields');
                    return;
                }
                
                currentUser = { name, email, type: 'student' };
                loadMenu();
                document.getElementById('menu').style.display = 'block';
                document.getElementById('cart').style.display = 'block';
            }
            
            function adminLogin() {
                const email = document.getElementById('adminEmail').value;
                const password = document.getElementById('adminPassword').value;
                
                if (email === 'admin@ceccanteen.com' && password === 'admin123') {
                    currentUser = { email, type: 'admin' };
                    document.getElementById('admin').style.display = 'block';
                    loadOrders();
                } else {
                    alert('Invalid credentials');
                }
            }
            
            function loadMenu() {
                fetch('/api/menu')
                    .then(response => response.json())
                    .then(items => {
                        const menuDiv = document.getElementById('menuItems');
                        menuDiv.innerHTML = items.map(item => \`
                            <div class="menu-item">
                                <h4>\${item.name}</h4>
                                <p>₹\${item.price}</p>
                                <button onclick="addToCart(\${item.id}, '\${item.name}', \${item.price})">Add to Cart</button>
                            </div>
                        \`).join('');
                    });
            }
            
            function addToCart(id, name, price) {
                if (!cart[id]) cart[id] = { name, price, quantity: 0 };
                cart[id].quantity++;
                updateCart();
            }
            
            function updateCart() {
                const total = Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);
                document.getElementById('cartCount').textContent = total;
            }
            
            function showCart() {
                if (Object.keys(cart).length === 0) {
                    alert('Cart is empty');
                    return;
                }
                
                let cartText = 'Your Cart:\\n';
                let total = 0;
                Object.values(cart).forEach(item => {
                    cartText += \`\${item.name} x\${item.quantity} = ₹\${item.price * item.quantity}\\n\`;
                    total += item.price * item.quantity;
                });
                cartText += \`Total: ₹\${total}\\n\\nPlace order? (This will save to database)\`;
                
                if (confirm(cartText)) {
                    placeOrder();
                }
            }
            
            function placeOrder() {
                const items = Object.entries(cart).map(([id, item]) => ({
                    id: parseInt(id),
                    quantity: item.quantity,
                    price: item.price
                }));
                
                const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                
                fetch('/api/order', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ items, total })
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        alert('Order placed successfully!');
                        cart = {};
                        updateCart();
                    } else {
                        alert('Order failed');
                    }
                });
            }
            
            function loadOrders() {
                fetch('/api/orders')
                    .then(response => response.json())
                    .then(orders => {
                        const content = document.getElementById('adminContent');
                        content.innerHTML = \`
                            <h3>Orders</h3>
                            \${orders.map(order => \`
                                <div style="border: 1px solid #ddd; padding: 10px; margin: 5px 0;">
                                    <strong>Order #\${order.id}</strong> - ₹\${order.total} - \${order.status}
                                </div>
                            \`).join('')}
                        \`;
                    });
            }
            
            function addMenuItem() {
                const name = prompt('Item name:');
                const price = prompt('Price:');
                const category = prompt('Category:');
                
                if (name && price && category) {
                    fetch('/api/menu', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name, price: parseFloat(price), category })
                    })
                    .then(response => response.json())
                    .then(data => {
                        if (data.success) {
                            alert('Menu item added!');
                        }
                    });
                }
            }
        </script>
    </body>
    </html>
    `);
});

// API Routes
app.get('/api/menu', (req, res) => {
    db.all('SELECT * FROM menu_items', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.post('/api/order', (req, res) => {
    const { items, total } = req.body;
    
    db.run('INSERT INTO customers (name, email) VALUES (?, ?)', ['Student', 'student@test.com'], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        const customerId = this.lastID;
        
        db.run('INSERT INTO orders (customer_id, total) VALUES (?, ?)', [customerId, total], function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            res.json({ success: true, orderId: this.lastID });
        });
    });
});

app.get('/api/orders', (req, res) => {
    db.all('SELECT * FROM orders', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.post('/api/menu', (req, res) => {
    const { name, price, category } = req.body;
    
    db.run('INSERT INTO menu_items (name, price, category) VALUES (?, ?, ?)', [name, price, category], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        res.json({ success: true, id: this.lastID });
    });
});

app.listen(PORT, () => {
    console.log(`🚀 CECcanteen server running on http://localhost:${PORT}`);
    console.log(`👨‍🎓 Student: Any name and email`);
    console.log(`👨‍💼 Admin: admin@ceccanteen.com / admin123`);
});
