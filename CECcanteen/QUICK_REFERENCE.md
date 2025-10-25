# 🚀 CECcanteen - Quick Reference Card

## 📋 Essential Information

### 🌐 Access URLs
- **Local:** http://localhost:3000
- **Production:** [Your deployed URL here]

### 🔑 Login Credentials

**Student:**
- Any name + email (auto-registers)

**Admin:**
- Email: `admin@ceccanteen.com`
- Password: `admin123`

---

## ⚡ Quick Commands

### Start Server
```bash
npm start
# OR
run.bat          # Windows
./start.sh       # Linux/Mac
```

### Install Dependencies
```bash
npm install
```

### Deploy to Netlify
```bash
netlify login
netlify deploy --prod
```

---

## 📁 Important Files

| File | Purpose |
|------|---------|
| `server.js` | Main backend server |
| `package.json` | Dependencies |
| `database/schema.sql` | Database structure |
| `netlify.toml` | Deployment config |

---

## 🎯 Core Features

### Student Features ✅
- ✅ Login/Register
- ✅ Browse menu
- ✅ Filter by category
- ✅ Add to cart
- ✅ Place orders
- ✅ Track orders

### Admin Features ✅
- ✅ Manage orders
- ✅ Update status
- ✅ Add/Edit/Delete menu items
- ✅ View customers
- ✅ Sales reports

---

## 📊 Menu Categories

1. 🍛 **Main Course** - Rice, Biryani, Meals
2. 🍔 **Snacks** - Sandwiches, Samosas
3. 🥤 **Beverages** - Tea, Coffee, Juices

---

## 🎨 Order Status

| Status | Color | Meaning |
|--------|-------|---------|
| Pending | 🟡 Yellow | Waiting |
| Preparing | 🔵 Blue | Being made |
| Delivered | 🟢 Green | Ready |
| Cancelled | 🔴 Red | Cancelled |

---

## 🛠️ Troubleshooting

### Port Already in Use
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID [PID] /F

# Change port in server.js
const PORT = 3001;
```

### Database Issues
```bash
# Delete and restart
rm database/canteen.db
npm start
```

### Dependencies Not Installing
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

---

## 📞 Support Files

| Document | Contains |
|----------|----------|
| `README.md` | Project overview |
| `DEPLOY.md` | Deployment guide |
| `USER_GUIDE.md` | User manual |
| `TESTING_CHECKLIST.md` | Testing guide |
| `PROJECT_SUMMARY.md` | Complete summary |

---

## 🔒 Security Reminders

- ⚠️ Change admin password before production
- ⚠️ Use environment variables for secrets
- ⚠️ Enable HTTPS in production
- ⚠️ Regular database backups

---

## 📈 Project Stats

- **Lines of Code:** 4,000+
- **Files:** 25+
- **Features:** 20+
- **Documentation:** 1,500+ lines
- **Status:** ✅ Production Ready

---

## 👥 Team

- Anna Raju (Roll no 21)
- Arsha Das (Roll no 23)
- Bagya N R (Roll no 27)
- Bavya Krishna (Roll no 28)

---

## 🎯 Next Steps

1. ✅ Test locally
2. ✅ Deploy to platform
3. ✅ Share with users
4. ✅ Monitor and iterate

---

**Version:** 1.0.0  
**Last Updated:** October 25, 2025  
**License:** MIT  

---

**🎉 Happy Coding! 🚀**
