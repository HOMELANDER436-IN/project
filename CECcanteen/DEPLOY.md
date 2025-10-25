# 🚀 CECcanteen Deployment Guide

## 📋 Table of Contents
1. [Local Deployment](#local-deployment)
2. [Netlify Deployment](#netlify-deployment)
3. [Railway Deployment](#railway-deployment)
4. [Render Deployment](#render-deployment)
5. [Troubleshooting](#troubleshooting)

---

## 🏠 Local Deployment

### Prerequisites
- Node.js v14.0.0 or higher
- npm (comes with Node.js)
- Git (optional)

### Steps

1. **Navigate to project directory:**
   ```bash
   cd CECcanteen
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   
   **Option 1 - Using npm:**
   ```bash
   npm start
   ```
   
   **Option 2 - Using Windows batch file:**
   ```bash
   run.bat
   ```
   
   **Option 3 - Using PowerShell:**
   ```bash
   .\run.ps1
   ```

4. **Access the application:**
   - Open browser: http://localhost:3000
   - Student Login: Any name + email
   - Admin Login: admin@ceccanteen.com / admin123

---

## 🌐 Netlify Deployment

### Method 1: Netlify CLI (Recommended)

1. **Install Netlify CLI:**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify:**
   ```bash
   netlify login
   ```

3. **Initialize site:**
   ```bash
   netlify init
   ```
   - Choose "Create & configure a new site"
   - Select your team
   - Give your site a name (e.g., ceccanteen-yourname)

4. **Deploy to production:**
   ```bash
   netlify deploy --prod
   ```

### Method 2: GitHub Integration

1. **Push code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit - CECcanteen"
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```

2. **Connect to Netlify:**
   - Go to https://app.netlify.com
   - Click "New site from Git"
   - Choose GitHub
   - Select your repository
   - Configure build settings:
     - **Build command:** `npm install`
     - **Publish directory:** `public`
   - Click "Deploy site"

### Important Notes for Netlify:
- The `netlify.toml` file is already configured
- Database will be recreated on each deployment (SQLite limitations)
- For production, consider using external database services

---

## 🚂 Railway Deployment

1. **Push code to GitHub** (if not done already)

2. **Deploy to Railway:**
   - Go to https://railway.app
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Railway will auto-detect Node.js

3. **Configuration:**
   - Build Command: `npm install`
   - Start Command: `npm start`
   - PORT will be automatically set by Railway

4. **Generate Domain:**
   - Go to Settings → Generate Domain
   - Your app will be live!

### Environment Variables (Optional):
```
NODE_ENV=production
PORT=3000
```

---

## 🎨 Render Deployment

1. **Push code to GitHub** (if not done already)

2. **Deploy to Render:**
   - Go to https://render.com
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Configure:
     - **Name:** ceccanteen
     - **Environment:** Node
     - **Build Command:** `npm install`
     - **Start Command:** `npm start`
     - **Instance Type:** Free

3. **Deploy:**
   - Click "Create Web Service"
   - Wait for deployment to complete
   - Access your app via the provided URL

---

## 🔧 Production Considerations

### Database
**Current Setup:** SQLite3 (file-based)
- ✅ Good for: Local development, testing
- ❌ Limited for: Production with multiple instances

**Production Recommendation:**
- Use PostgreSQL, MySQL, or MongoDB
- Update connection string in `server.js`
- Migration guide available in docs

### Environment Variables
Create a `.env` file:
```env
PORT=3000
NODE_ENV=production
ADMIN_EMAIL=admin@ceccanteen.com
ADMIN_PASSWORD=admin123
DATABASE_URL=your_database_url
```

Install dotenv:
```bash
npm install dotenv
```

Update server.js:
```javascript
require('dotenv').config();
const PORT = process.env.PORT || 3000;
```

---

## 🐛 Troubleshooting

### Database Issues
**Problem:** Database not initializing
**Solution:**
```bash
# Delete existing database
rm database/canteen.db
# Restart server
npm start
```

### Port Already in Use
**Problem:** Error: Port 3000 is already in use
**Solution:**
```bash
# Find and kill process using port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or change port in server.js
const PORT = process.env.PORT || 3001;
```

### Dependencies Not Installing
**Problem:** npm install fails
**Solution:**
```bash
# Clear npm cache
npm cache clean --force
# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json
# Reinstall
npm install
```

### Build Fails on Deployment
**Problem:** Deployment fails during build
**Solution:**
- Check Node.js version (use v18)
- Verify all dependencies in package.json
- Check build logs for specific errors
- Ensure database folder exists

### Static Files Not Loading
**Problem:** CSS/JS not loading after deployment
**Solution:**
- Verify `public` folder structure
- Check browser console for 404 errors
- Ensure express.static middleware is configured
- Clear browser cache

---

## 📊 Performance Tips

1. **Enable Compression:**
   ```bash
   npm install compression
   ```
   ```javascript
   const compression = require('compression');
   app.use(compression());
   ```

2. **Add Caching Headers:**
   ```javascript
   app.use(express.static('public', {
     maxAge: '1d'
   }));
   ```

3. **Use Production Mode:**
   ```bash
   NODE_ENV=production npm start
   ```

---

## 🔒 Security Checklist

- [ ] Change default admin password
- [ ] Use environment variables for secrets
- [ ] Enable HTTPS in production
- [ ] Implement rate limiting
- [ ] Add input validation
- [ ] Use prepared statements (already done)
- [ ] Enable CORS protection
- [ ] Add session timeout

---

## 📞 Support

For deployment issues:
1. Check this guide first
2. Review error logs
3. Contact development team
4. Check GitHub Issues

---

## 🎯 Next Steps After Deployment

1. Test all features:
   - [ ] Student login/registration
   - [ ] Browse menu
   - [ ] Add to cart
   - [ ] Place orders
   - [ ] View order history
   - [ ] Admin login
   - [ ] Manage menu items
   - [ ] Update order status
   - [ ] View reports

2. Share with users:
   - Provide URL
   - Share login credentials
   - Create user guide

3. Monitor:
   - Check error logs
   - Monitor performance
   - Gather user feedback

---

**🎉 Congratulations! Your CECcanteen is now deployed!**

---

Made with ❤️ by the CECcanteen Team
- Anna Raju (Roll no 21)
- Arsha Das (Roll no 23)
- Bagya N R (Roll no 27)
- Bavya Krishna (Roll no 28)
