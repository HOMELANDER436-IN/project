const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());
app.use(express.static('public'));

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Database connection
const db = new sqlite3.Database('./database/canteen.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        // Initialize database with schema
        initializeDatabase();
    }
});

// Initialize database with schema
function initializeDatabase() {
    const fs = require('fs');
    const schema = fs.readFileSync('./database/schema.sql', 'utf8');
    
    db.exec(schema, (err) => {
        if (err) {
            console.error('Error initializing database:', err.message);
        } else {
            console.log('Database initialized successfully');
            // Add sample data
            addSampleData();
        }
    });
}

// Add sample data
function addSampleData() {
    // Check if data already exists
    db.get('SELECT COUNT(*) as count FROM menu_items', [], (err, result) => {
        if (err) {
            console.error('Error checking menu items:', err);
            return;
        }
        
        if (result.count === 0) {
            console.log('Adding sample menu items...');
            
            const sampleItems = [
                ['Veg Biryani', 'Main Course', 80, 'Delicious vegetable biryani with aromatic spices'],
                ['Chicken Biryani', 'Main Course', 120, 'Tender chicken with basmati rice'],
                ['Dal Rice', 'Main Course', 60, 'Comforting dal with steamed rice'],
                ['Chicken Curry', 'Main Course', 100, 'Spicy chicken curry with rice'],
                ['Veg Thali', 'Main Course', 90, 'Complete vegetarian meal'],
                ['Chicken Sandwich', 'Snacks', 50, 'Grilled chicken sandwich'],
                ['Veg Sandwich', 'Snacks', 40, 'Fresh vegetable sandwich'],
                ['Samosa', 'Snacks', 15, 'Crispy fried samosa'],
                ['Pakora', 'Snacks', 20, 'Mixed vegetable pakora'],
                ['Tea', 'Beverages', 10, 'Hot masala tea'],
                ['Coffee', 'Beverages', 15, 'Fresh brewed coffee'],
                ['Lassi', 'Beverages', 25, 'Sweet yogurt drink'],
                ['Fresh Juice', 'Beverages', 30, 'Fresh fruit juice'],
                ['Cold Drink', 'Beverages', 20, 'Refreshing cold drink']
            ];
            
            const stmt = db.prepare('INSERT INTO menu_items (name, category, price, description, available) VALUES (?, ?, ?, ?, 1)');
            sampleItems.forEach(item => {
                stmt.run(item);
            });
            stmt.finalize();
            
            console.log('Sample data added successfully');
        }
    });
}

// Session storage (simple in-memory storage for demo)
const sessions = {};

// Helper function to generate session ID
function generateSessionId() {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// Helper function to get session
function getSession(req) {
    const sessionId = req.cookies?.sessionId || req.headers['x-session-id'];
    return sessions[sessionId];
}

// Routes

// Welcome/Login page
app.get('/', (req, res) => {
    res.render('welcome');
});

// Student login
app.post('/login', (req, res) => {
    const { name, email } = req.body;
    
    if (!name || !email) {
        return res.status(400).json({ success: false, message: 'Name and email are required' });
    }
    
    // Check if customer exists, if not create one
    db.get('SELECT * FROM customers WHERE email = ?', [email], (err, customer) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        if (!customer) {
            // Create new customer
            db.run('INSERT INTO customers (name, email) VALUES (?, ?)', [name, email], function(err) {
                if (err) {
                    return res.status(500).json({ success: false, message: 'Error creating customer' });
                }
                
                const sessionId = generateSessionId();
                sessions[sessionId] = { customerId: this.lastID, name, email, type: 'student' };
                res.cookie('sessionId', sessionId);
                res.json({ success: true, message: 'Login successful' });
            });
        } else {
            // Existing customer
            const sessionId = generateSessionId();
            sessions[sessionId] = { customerId: customer.id, name: customer.name, email: customer.email, type: 'student' };
            res.cookie('sessionId', sessionId);
            res.json({ success: true, message: 'Login successful' });
        }
    });
});

// Menu page
app.get('/menu', (req, res) => {
    db.all('SELECT * FROM menu_items WHERE available = 1', [], (err, menuItems) => {
        if (err) {
            console.error('Error fetching menu items:', err);
            return res.status(500).send('Error loading menu');
        }
        res.render('menu', { menuItems });
    });
});

// Get menu items API
app.get('/api/menu', (req, res) => {
    db.all('SELECT * FROM menu_items WHERE available = 1', [], (err, menuItems) => {
        if (err) {
            return res.status(500).json({ error: 'Error fetching menu items' });
        }
        res.json(menuItems);
    });
});

// Place order with simplified booking details
app.post('/order', (req, res) => {
    const { items, totalAmount, tokenNumber, preferredTime, paymentMethod, specialInstructions } = req.body;
    const session = getSession(req);
    
    if (!session || session.type !== 'student') {
        return res.status(401).json({ success: false, message: 'Not logged in as student' });
    }
    
    const customerId = session.customerId;
    
    // Start transaction
    db.serialize(() => {
        db.run('BEGIN TRANSACTION');
        
        // Insert order with simplified booking details
        const notes = `Token: ${tokenNumber}, Time: ${preferredTime}, Payment: ${paymentMethod}, Instructions: ${specialInstructions}`;
        db.run('INSERT INTO orders (customer_id, total_amount, notes, status) VALUES (?, ?, ?, ?)', 
               [customerId, totalAmount, notes, 'Pending'], function(err) {
            if (err) {
                db.run('ROLLBACK');
                return res.status(500).json({ success: false, message: 'Error creating order' });
            }
            
            const orderId = this.lastID;
            
            // Insert order items
            let completed = 0;
            let hasError = false;
            
            if (items.length === 0) {
                db.run('ROLLBACK');
                return res.status(400).json({ success: false, message: 'No items in order' });
            }
            
            items.forEach((item, index) => {
                db.run('INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES (?, ?, ?, ?)',
                       [orderId, item.id, item.quantity, item.price], function(err) {
                    if (err && !hasError) {
                        hasError = true;
                        db.run('ROLLBACK');
                        return res.status(500).json({ success: false, message: 'Error adding order items' });
                    }
                    
                    completed++;
                    if (completed === items.length && !hasError) {
                        // Insert payment record
                        db.run('INSERT INTO payments (order_id, amount, payment_method) VALUES (?, ?, ?)',
                               [orderId, totalAmount, paymentMethod], function(err) {
                            if (err) {
                                console.error('Error inserting payment:', err);
                            }
                            db.run('COMMIT');
                            res.json({ success: true, message: 'Order placed successfully', orderId });
                        });
                    }
                });
            });
        });
    });
});

// Order history
app.get('/orders', (req, res) => {
    const session = getSession(req);
    
    if (!session || session.type !== 'student') {
        return res.redirect('/');
    }
    
    const customerId = session.customerId;
    
    db.all(`
        SELECT o.*, 
               GROUP_CONCAT(mi.name || ' x' || oi.quantity) as items
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
        WHERE o.customer_id = ?
        GROUP BY o.id
        ORDER BY o.order_date DESC
    `, [customerId], (err, orders) => {
        if (err) {
            console.error('Error fetching orders:', err);
            return res.status(500).send('Error loading orders');
        }
        res.render('orders', { orders });
    });
});

// Admin dashboard
app.get('/admin', (req, res) => {
    res.render('admin');
});

// Admin login
app.post('/admin/login', (req, res) => {
    const { email, password } = req.body;
    
    // Simple admin authentication
    if (email === 'admin@ceccanteen.com' && password === 'admin123') {
        const sessionId = generateSessionId();
        sessions[sessionId] = { admin: true, email, type: 'admin' };
        res.cookie('sessionId', sessionId);
        res.json({ success: true, message: 'Admin login successful' });
    } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
});

// Get all orders for admin
app.get('/api/admin/orders', (req, res) => {
    const session = getSession(req);
    
    if (!session || session.type !== 'admin') {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    db.all(`
        SELECT o.*, c.name as customer_name, c.email as customer_email,
               GROUP_CONCAT(mi.name || ' x' || oi.quantity) as items
        FROM orders o
        LEFT JOIN customers c ON o.customer_id = c.id
        LEFT JOIN order_items oi ON o.id = oi.order_id
        LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
        GROUP BY o.id
        ORDER BY o.order_date DESC
    `, [], (err, orders) => {
        if (err) {
            return res.status(500).json({ error: 'Error fetching orders' });
        }
        res.json(orders);
    });
});

// Update order status
app.put('/api/admin/orders/:id/status', (req, res) => {
    const session = getSession(req);
    
    if (!session || session.type !== 'admin') {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const { status } = req.body;
    const orderId = req.params.id;
    
    db.run('UPDATE orders SET status = ? WHERE id = ?', [status, orderId], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Error updating order status' });
        }
        res.json({ success: true, message: 'Order status updated' });
    });
});

// Get customers for admin
app.get('/api/admin/customers', (req, res) => {
    const session = getSession(req);
    
    if (!session || session.type !== 'admin') {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    db.all(`
        SELECT c.*, COUNT(o.id) as total_orders
        FROM customers c
        LEFT JOIN orders o ON c.id = o.customer_id
        GROUP BY c.id
        ORDER BY c.created_at DESC
    `, [], (err, customers) => {
        if (err) {
            return res.status(500).json({ error: 'Error fetching customers' });
        }
        res.json(customers);
    });
});

// Get sales reports
app.get('/api/admin/reports', (req, res) => {
    const session = getSession(req);
    
    if (!session || session.type !== 'admin') {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    // Get today's sales
    const today = new Date().toISOString().split('T')[0];
    
    db.get(`
        SELECT COALESCE(SUM(total_amount), 0) as today_sales
        FROM orders 
        WHERE DATE(order_date) = ? AND status != 'Cancelled'
    `, [today], (err, salesResult) => {
        if (err) {
            return res.status(500).json({ error: 'Error fetching sales data' });
        }
        
        // Get total orders
        db.get('SELECT COUNT(*) as total_orders FROM orders', [], (err, ordersResult) => {
            if (err) {
                return res.status(500).json({ error: 'Error fetching orders data' });
            }
            
            // Get active customers
            db.get('SELECT COUNT(*) as active_customers FROM customers', [], (err, customersResult) => {
                if (err) {
                    return res.status(500).json({ error: 'Error fetching customers data' });
                }
                
                // Get menu items count
                db.get('SELECT COUNT(*) as menu_items FROM menu_items', [], (err, menuResult) => {
                    if (err) {
                        return res.status(500).json({ error: 'Error fetching menu data' });
                    }
                    
                    res.json({
                        todaySales: salesResult.today_sales,
                        totalOrders: ordersResult.total_orders,
                        activeCustomers: customersResult.active_customers,
                        menuItems: menuResult.menu_items
                    });
                });
            });
        });
    });
});

// Get menu items for admin
app.get('/api/admin/menu', (req, res) => {
    const session = getSession(req);
    
    if (!session || session.type !== 'admin') {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    db.all('SELECT * FROM menu_items ORDER BY category, name', [], (err, menuItems) => {
        if (err) {
            return res.status(500).json({ error: 'Error fetching menu items' });
        }
        res.json(menuItems);
    });
});

// Add new menu item
app.post('/api/admin/menu', (req, res) => {
    const session = getSession(req);
    
    if (!session || session.type !== 'admin') {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const { name, category, price, description } = req.body;
    
    if (!name || !category || !price) {
        return res.status(400).json({ error: 'Name, category, and price are required' });
    }
    
    db.run('INSERT INTO menu_items (name, category, price, description, available) VALUES (?, ?, ?, ?, 1)',
           [name, category, price, description], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Error adding menu item' });
        }
        res.json({ success: true, message: 'Menu item added successfully', id: this.lastID });
    });
});

// Update menu item
app.put('/api/admin/menu/:id', (req, res) => {
    const session = getSession(req);
    
    if (!session || session.type !== 'admin') {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const { name, category, price, description, available } = req.body;
    const itemId = req.params.id;
    
    db.run('UPDATE menu_items SET name = ?, category = ?, price = ?, description = ?, available = ? WHERE id = ?',
           [name, category, price, description, available, itemId], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Error updating menu item' });
        }
        res.json({ success: true, message: 'Menu item updated successfully' });
    });
});

// Delete menu item
app.delete('/api/admin/menu/:id', (req, res) => {
    const session = getSession(req);
    
    if (!session || session.type !== 'admin') {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const itemId = req.params.id;
    
    db.run('DELETE FROM menu_items WHERE id = ?', [itemId], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Error deleting menu item' });
        }
        res.json({ success: true, message: 'Menu item deleted successfully' });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🍽️ CECcanteen server running on http://localhost:${PORT}`);
    console.log(`👨‍🎓 Student login: Any name and email`);
    console.log(`👨‍💼 Admin login: admin@ceccanteen.com / admin123`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('Database connection closed');
        }
        process.exit(0);
    });
});