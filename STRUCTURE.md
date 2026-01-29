# 📁 Cấu Trúc Dự Án

```
facebook-chatbot-ai/
├── 📄 server.js                 # Main server file
├── 📄 database.js               # Database setup & schemas
├── 📄 package.json              # Dependencies
├── 📄 .env.example              # Environment variables template
├── 📄 .gitignore                # Git ignore rules
├── 📄 Procfile                  # Deployment config for Koyeb
├── 📄 app.json                  # App metadata
├── 📄 README.md                 # Documentation chính
├── 📄 DEPLOY.md                 # Hướng dẫn deploy chi tiết
├── 📄 QUICKSTART.md             # Quick start guide
├── 📄 STRUCTURE.md              # File này
│
├── 📂 views/                    # EJS Templates
│   ├── 📄 login.ejs             # Trang đăng nhập
│   ├── 📄 dashboard.ejs         # Dashboard chính
│   ├── 📄 chat-ai.ejs           # Quản lý Chat AI
│   ├── 📄 customers.ejs         # Quản lý khách hàng
│   │
│   └── 📂 partials/             # Components tái sử dụng
│       ├── 📄 sidebar.ejs       # Sidebar menu
│       ├── 📄 header.ejs        # Page header
│       └── 📄 modals.ejs        # Modal dialogs
│
├── 📂 public/                   # Static files
│   ├── 📂 css/
│   │   └── 📄 style.css         # Main stylesheet
│   │
│   ├── 📂 js/
│   │   └── 📄 chat-ai.js        # Chat AI page logic
│   │
│   └── 📂 uploads/              # Uploaded images
│       └── 📄 .gitkeep          # Keep folder in git
│
└── 📄 database.sqlite           # SQLite database (auto-created)
```

---

## 📋 Chi Tiết Các File Quan Trọng

### Backend

**server.js**
- Express server setup
- Routes handling
- Facebook OAuth logic
- Webhook handler
- Chatbot AI logic
- API endpoints

**database.js**
- SQLite database initialization
- Table schemas:
  - `config` - Cấu hình hệ thống
  - `products` - Sản phẩm
  - `gifts` - Quà tặng
  - `image_gallery` - Kho ảnh
  - `customers` - Khách hàng
  - `chat_history` - Lịch sử chat
  - `token_usage` - Thống kê tokens
  - `ai_config` - Cấu hình AI

### Frontend

**views/**
- EJS templates cho các trang
- Partials: Components tái sử dụng
- Responsive design

**public/css/style.css**
- Modern UI/UX design
- CSS Variables
- Responsive layout
- Beautiful color scheme
- Animations & transitions

**public/js/chat-ai.js**
- Tab management
- AJAX calls
- Form handling
- Image preview
- Modal controls

### Configuration

**.env.example**
```
PORT=3000
SESSION_SECRET=...
FACEBOOK_APP_ID=...
FACEBOOK_APP_SECRET=...
CALLBACK_URL=...
ADMIN_USERNAME=admin
ADMIN_PASSWORD=...
```

**package.json**
- Dependencies:
  - express: Web framework
  - passport: OAuth authentication
  - sqlite3: Database
  - openai: OpenAI API
  - axios: HTTP client
  - multer: File upload
  - ejs: Template engine

---

## 🗄️ Database Schema

### Table: products
```sql
id, name, price, description, 
cover_image, freeship, gifts, created_at
```

### Table: gifts
```sql
id, name, description, image, created_at
```

### Table: image_gallery
```sql
id, product_id, image_url, description, created_at
```

### Table: customers
```sql
id, facebook_id, name, phone, address,
first_contact, last_contact
```

### Table: chat_history
```sql
id, customer_id, message, is_bot, timestamp
```

### Table: token_usage
```sql
id, customer_id, tokens_used, cost_vnd,
ai_provider, ai_model, timestamp
```

### Table: ai_config
```sql
id, provider, model, api_key,
cost_per_million_tokens, enabled
```

---

## 🔄 Data Flow

### 1. User Message Flow
```
Facebook Messenger
    ↓
Webhook (/webhook)
    ↓
handleMessage()
    ↓
Check bot enabled?
    ↓
Get chat context (10 messages)
    ↓
Check customer info
    ↓
Call AI API
    ↓
Process response
    ↓
Send message back
    ↓
Save to database
```

### 2. Admin Dashboard Flow
```
Login (/login)
    ↓
Session check
    ↓
Dashboard (/dashboard)
    ↓
API calls (/api/*)
    ↓
Database operations
    ↓
JSON response
    ↓
Update UI
```

---

## 🎨 UI/UX Design

### Color Scheme
- Primary: `#667eea` (Purple)
- Secondary: `#764ba2` (Dark Purple)
- Success: `#48bb78` (Green)
- Warning: `#ed8936` (Orange)
- Danger: `#f56565` (Red)
- Info: `#4299e1` (Blue)

### Typography
- Font: Inter (Google Fonts)
- Headers: 600-700 weight
- Body: 400-500 weight

### Components
- Cards with shadow
- Smooth transitions
- Hover effects
- Modal dialogs
- Responsive tables
- Modern forms

---

## 🔐 Security Features

1. **Session-based auth**
   - Express session
   - Secure cookies

2. **Environment variables**
   - Sensitive data not in code
   - .env.example as template

3. **Input validation**
   - Form validation
   - SQL injection prevention (parameterized queries)

4. **API key protection**
   - Not exposed in frontend
   - Masked in display

---

## 📊 Performance

### Optimization
- Static file caching
- Minimal dependencies
- Efficient database queries
- Lazy loading for images

### Monitoring
- Token usage tracking
- Cost calculation
- Error logging
- Request tracking

---

## 🚀 Deployment Targets

### Supported Platforms
- ✅ Koyeb (Recommended)
- ✅ Heroku
- ✅ Railway
- ✅ Render
- ✅ VPS (any Linux server)

### Requirements
- Node.js 18+
- SQLite 3
- Internet connection
- Facebook App

---

## 🔧 Development

### Local Setup
```bash
npm install
cp .env.example .env
# Edit .env
npm start
```

### Testing
```bash
# Manual testing
# Use Postman for API testing
# Test webhook with ngrok
```

### Adding Features
1. Update database schema (database.js)
2. Add routes (server.js)
3. Create views (views/)
4. Add frontend logic (public/js/)
5. Update CSS if needed (public/css/)

---

## 📝 Notes

- SQLite auto-creates on first run
- Uploads folder needs write permission
- Session secret should be random
- FB App needs to be in development mode for testing
- Production: Switch FB App to live mode

---

## 🎯 Future Enhancements

Potential features to add:
- [ ] Multi-language support
- [ ] Export/Import data
- [ ] Advanced analytics
- [ ] A/B testing for prompts
- [ ] Scheduled messages
- [ ] Integration with CRM
- [ ] Payment gateway
- [ ] Email notifications

---

**Last Updated**: January 2026
**Version**: 1.0.0
