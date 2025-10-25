# 🍽️ CECcanteen - College Canteen Management System

## 📌 Project Overview

CECcanteen is a comprehensive web-based canteen management system designed specifically for colleges. It streamlines the entire food ordering process, allowing students to browse menus, place orders, make payments, and track order history. Administrators can manage menu items, process orders, and monitor sales analytics - all through an intuitive, professional web interface.

### ✨ Key Features

**For Students:**
- 🔐 Simple email-based login/registration
- 🍽️ Browse categorized food menu
- 🛒 Interactive shopping cart
- 📝 Quick order placement with token numbers
- 💳 Multiple payment options (Cash/Online)
- 📋 Order history tracking
- ⏰ Preferred time selection

**For Administrators:**
- 👨‍💼 Secure admin dashboard
- 📦 Order management with status updates
- 🍽️ Menu item CRUD operations
- 👥 Customer management
- 📊 Sales reports and analytics
- 💰 Real-time sales tracking

## 🧩 Technology Stack

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** Node.js with Express.js
- **Database:** SQLite3 (file-based, portable)
- **View Engine:** EJS (Embedded JavaScript Templates)
- **Styling:** Modern CSS with Poppins font
- **Deployment:** Netlify/Railway/Render compatible

## 📁 Project Structure

```
CECcanteen/
├── public/                 # Static assets
│   ├── css/
│   │   ├── style.css      # Main stylesheet
│   │   ├── welcome-styles.css
│   │   └── admin-styles.css
│   └── js/
│       ├── welcome.js     # Login page scripts
│       ├── menu.js        # Menu & cart functionality
│       └── admin.js       # Admin dashboard scripts
├── views/                 # EJS templates
│   ├── welcome.ejs        # Login page
│   ├── menu.ejs           # Menu browsing
│   ├── orders.ejs         # Order history
│   └── admin.ejs          # Admin dashboard
├── database/
│   ├── schema.sql         # Database schema
│   └── canteen.db         # SQLite database file
├── server.js              # Main Express server
├── index.js               # Alternative entry point
├── package.json           # Node dependencies
└── netlify.toml           # Netlify deployment config
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v14.0.0 or higher)
- npm (comes with Node.js)

### Installation

1. **Clone or Download the repository:**
   ```bash
   cd CECcanteen
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```
   Or on Windows:
   ```bash
   run.bat
   ```

4. **Access the application:**
   - Open your browser and navigate to: `http://localhost:3000`

### Default Login Credentials

**Student Login:**
- Any name and email (auto-registration)

**Admin Login:**
- Email: `admin@ceccanteen.com`
- Password: `admin123`

## 📦 Database Schema

The system uses SQLite3 with the following tables:

- **customers** - Student/user information
- **menu_items** - Food items with pricing
- **orders** - Order records
- **order_items** - Individual items in orders
- **payments** - Payment transaction records
- **staff** - Staff information (optional)
- **inventory** - Stock management (optional)

## 🌐 Deployment

### Deploy to Netlify

1. **Install Netlify CLI:**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify:**
   ```bash
   netlify login
   ```

3. **Initialize and deploy:**
   ```bash
   netlify init
   netlify deploy --prod
   ```

### Deploy to Railway/Render

1. Push code to GitHub
2. Connect repository to Railway/Render
3. Set build command: `npm install`
4. Set start command: `npm start`
5. Deploy!

**Note:** For production deployment, consider using a persistent database solution instead of SQLite (PostgreSQL, MySQL, etc.)

## 👥 Development Team

Submitted by:
- 👩‍💻 **Anna Raju** (Roll no 21)
- 👩‍💻 **Arsha Das** (Roll no 23)
- 👩‍💻 **Bagya N R** (Roll no 27)
- 👩‍💻 **Bavya Krishna** (Roll no 28)

## 📝 Features in Detail

### Student Journey
1. **Login/Register** - Simple email-based authentication
2. **Browse Menu** - Filter by category (Main Course, Snacks, Beverages)
3. **Add to Cart** - Interactive quantity controls
4. **Checkout** - Enter token number, select time and payment method
5. **Order Confirmation** - Receive order receipt
6. **Track Orders** - View order history and status

### Admin Journey
1. **Secure Login** - Admin credentials required
2. **Dashboard** - Overview of sales and statistics
3. **Manage Orders** - Update order status (Pending → Preparing → Delivered)
4. **Menu Management** - Add/Edit/Delete menu items
5. **Customer List** - View registered customers
6. **Reports** - Sales analytics and insights

## 🎨 Design Highlights

- **Modern UI/UX** - Clean, professional interface
- **Responsive Design** - Works on mobile, tablet, and desktop
- **Beautiful Backgrounds** - High-quality food imagery
- **Smooth Animations** - CSS transitions and hover effects
- **Color Scheme** - Professional blue and green accents
- **Typography** - Poppins font for readability

## 🔧 Configuration

### Port Configuration
Default port is 3000. To change:
```javascript
const PORT = process.env.PORT || 3000;
```

### Database Location
Database file is stored at:
```
./database/canteen.db
```

## 🐛 Troubleshooting

**Database errors:**
- Ensure `database` folder exists
- Check write permissions
- Delete `canteen.db` and restart to reinitialize

**Port already in use:**
- Change PORT in server.js
- Or stop the process using port 3000

**Dependencies not installing:**
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again

## 📄 License

MIT License - Feel free to use for educational purposes

## 🙏 Acknowledgments

- Unsplash for background images
- Google Fonts for Poppins typography
- Express.js community
- SQLite team

## 📞 Support

For issues or questions, please contact the development team.

---

**Made with ❤️ by the CECcanteen Team**
