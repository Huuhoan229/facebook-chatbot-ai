require('dotenv').config();
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const passport = require('passport');
const FacebookStrategy = require('passport-facebook').Strategy;
const db = require('./database');
const multer = require('multer');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: './public/uploads/',
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

app.use(passport.initialize());
app.use(passport.session());

// Passport configuration
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID,
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    callbackURL: process.env.CALLBACK_URL,
    profileFields: ['id', 'displayName', 'emails']
  },
  (accessToken, refreshToken, profile, done) => {
    profile.accessToken = accessToken;
    return done(null, profile);
  }
));

// Middleware kiểm tra đăng nhập
function isAuthenticated(req, res, next) {
  if (req.session.isAdmin) {
    return next();
  }
  res.redirect('/login');
}

// ==================== ROUTES ====================

// Login page
app.get('/login', (req, res) => {
  res.render('login', { error: null });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
    req.session.isAdmin = true;
    res.redirect('/dashboard');
  } else {
    res.render('login', { error: 'Sai tên đăng nhập hoặc mật khẩu' });
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login');
});

// Dashboard
app.get('/dashboard', isAuthenticated, (req, res) => {
  db.get('SELECT value FROM config WHERE key = ?', ['page_access_token'], (err, row) => {
    const isConnected = row && row.value && row.value.length > 0;
    res.render('dashboard', { isConnected });
  });
});

// Facebook OAuth
app.get('/auth/facebook', isAuthenticated, passport.authenticate('facebook', {
  scope: ['pages_show_list', 'pages_messaging', 'pages_manage_metadata']
}));

app.get('/auth/facebook/callback',
  passport.authenticate('facebook', { failureRedirect: '/dashboard' }),
  async (req, res) => {
    try {
      const userAccessToken = req.user.accessToken;
      
      // Get pages
      const pagesResponse = await axios.get(`https://graph.facebook.com/v18.0/me/accounts?access_token=${userAccessToken}`);
      const pages = pagesResponse.data.data;
      
      if (pages.length > 0) {
        const page = pages[0]; // Lấy page đầu tiên
        
        // Lưu page access token và page ID
        db.run('UPDATE config SET value = ? WHERE key = ?', [page.access_token, 'page_access_token']);
        db.run('UPDATE config SET value = ? WHERE key = ?', [page.id, 'page_id']);
        
        // Subscribe to webhooks
        await axios.post(`https://graph.facebook.com/v18.0/${page.id}/subscribed_apps`, {
          subscribed_fields: 'messages,messaging_postbacks',
          access_token: page.access_token
        });
      }
      
      res.redirect('/dashboard?success=1');
    } catch (error) {
      console.error('Facebook auth error:', error);
      res.redirect('/dashboard?error=1');
    }
  }
);

// Webhook verification
app.get('/webhook', (req, res) => {
  db.get('SELECT value FROM config WHERE key = ?', ['verify_token'], (err, row) => {
    const VERIFY_TOKEN = row ? row.value : 'MY_VERIFY_TOKEN_123';
    
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    
    if (mode && token === VERIFY_TOKEN) {
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  });
});

// Webhook handler
app.post('/webhook', async (req, res) => {
  const body = req.body;
  
  if (body.object === 'page') {
    for (const entry of body.entry) {
      const webhookEvent = entry.messaging[0];
      const senderId = webhookEvent.sender.id;
      
      if (webhookEvent.message) {
        await handleMessage(senderId, webhookEvent.message);
      }
    }
    res.status(200).send('EVENT_RECEIVED');
  } else {
    res.sendStatus(404);
  }
});

// Chat AI Routes
app.get('/chat-ai', isAuthenticated, (req, res) => {
  res.render('chat-ai');
});

// Products API
app.get('/api/products', isAuthenticated, (req, res) => {
  db.all('SELECT * FROM products ORDER BY created_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/products', isAuthenticated, upload.single('cover_image'), (req, res) => {
  const { name, price, description, freeship, gifts } = req.body;
  const coverImage = req.file ? '/uploads/' + req.file.filename : null;
  
  db.run(
    'INSERT INTO products (name, price, description, cover_image, freeship, gifts) VALUES (?, ?, ?, ?, ?, ?)',
    [name, price, description, coverImage, freeship ? 1 : 0, gifts],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, success: true });
    }
  );
});

app.put('/api/products/:id', isAuthenticated, upload.single('cover_image'), (req, res) => {
  const { name, price, description, freeship, gifts } = req.body;
  const coverImage = req.file ? '/uploads/' + req.file.filename : req.body.existing_image;
  
  db.run(
    'UPDATE products SET name = ?, price = ?, description = ?, cover_image = ?, freeship = ?, gifts = ? WHERE id = ?',
    [name, price, description, coverImage, freeship ? 1 : 0, gifts, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

app.delete('/api/products/:id', isAuthenticated, (req, res) => {
  db.run('DELETE FROM products WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Gifts API (tương tự Products)
app.get('/api/gifts', isAuthenticated, (req, res) => {
  db.all('SELECT * FROM gifts ORDER BY created_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/gifts', isAuthenticated, upload.single('image'), (req, res) => {
  const { name, description } = req.body;
  const image = req.file ? '/uploads/' + req.file.filename : null;
  
  db.run(
    'INSERT INTO gifts (name, description, image) VALUES (?, ?, ?)',
    [name, description, image],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, success: true });
    }
  );
});

app.delete('/api/gifts/:id', isAuthenticated, (req, res) => {
  db.run('DELETE FROM gifts WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Image Gallery API
app.get('/api/image-gallery', isAuthenticated, (req, res) => {
  db.all(`
    SELECT ig.*, p.name as product_name 
    FROM image_gallery ig 
    LEFT JOIN products p ON ig.product_id = p.id 
    ORDER BY ig.created_at DESC
  `, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/image-gallery', isAuthenticated, upload.single('image'), (req, res) => {
  const { product_id, description } = req.body;
  const imageUrl = req.file ? '/uploads/' + req.file.filename : null;
  
  db.run(
    'INSERT INTO image_gallery (product_id, image_url, description) VALUES (?, ?, ?)',
    [product_id, imageUrl, description],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, success: true });
    }
  );
});

app.delete('/api/image-gallery/:id', isAuthenticated, (req, res) => {
  db.run('DELETE FROM image_gallery WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Config API
app.get('/api/config', isAuthenticated, (req, res) => {
  db.all('SELECT * FROM config', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const config = {};
    rows.forEach(row => config[row.key] = row.value);
    res.json(config);
  });
});

app.post('/api/config', isAuthenticated, (req, res) => {
  const updates = req.body;
  const promises = Object.entries(updates).map(([key, value]) => {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)',
        [key, value],
        (err) => err ? reject(err) : resolve()
      );
    });
  });
  
  Promise.all(promises)
    .then(() => res.json({ success: true }))
    .catch(err => res.status(500).json({ error: err.message }));
});

// AI Config API
app.get('/api/ai-config', isAuthenticated, (req, res) => {
  db.all('SELECT * FROM ai_config', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.put('/api/ai-config/:id', isAuthenticated, (req, res) => {
  const { api_key, cost_per_million_tokens, enabled } = req.body;
  db.run(
    'UPDATE ai_config SET api_key = ?, cost_per_million_tokens = ?, enabled = ? WHERE id = ?',
    [api_key, cost_per_million_tokens, enabled ? 1 : 0, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

// Customers API
app.get('/api/customers', isAuthenticated, (req, res) => {
  db.all('SELECT * FROM customers ORDER BY last_contact DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/customers', isAuthenticated, (req, res) => {
  res.render('customers');
});

// Token Usage API
app.get('/api/token-usage', isAuthenticated, (req, res) => {
  const { start_date, end_date } = req.query;
  let query = 'SELECT * FROM token_usage WHERE 1=1';
  const params = [];
  
  if (start_date) {
    query += ' AND date(timestamp) >= ?';
    params.push(start_date);
  }
  if (end_date) {
    query += ' AND date(timestamp) <= ?';
    params.push(end_date);
  }
  
  query += ' ORDER BY timestamp DESC';
  
  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ==================== CHATBOT LOGIC ====================

async function handleMessage(senderId, message) {
  // Kiểm tra bot có được bật không
  const botEnabled = await getConfigValue('bot_enabled');
  if (botEnabled !== 'true') return;
  
  const userMessage = message.text;
  if (!userMessage) return;
  
  // Lưu tin nhắn của khách
  await saveCustomerMessage(senderId, userMessage);
  
  // Lấy context (10 tin nhắn gần nhất)
  const context = await getChatContext(senderId);
  
  // Kiểm tra xem có đủ thông tin khách hàng chưa
  const customer = await getOrCreateCustomer(senderId);
  const missingInfo = await checkMissingInfo(customer);
  
  if (missingInfo.length > 0) {
    // Hỏi thông tin còn thiếu
    const response = await askForMissingInfo(missingInfo, userMessage, customer);
    await sendMessage(senderId, response);
    await saveBotMessage(customer.id, response);
    return;
  }
  
  // Gọi AI để trả lời
  const aiResponse = await getAIResponse(userMessage, context, customer);
  
  // Gửi tin nhắn
  await sendMessage(senderId, aiResponse.text);
  await saveBotMessage(customer.id, aiResponse.text);
  
  // Lưu thống kê token
  if (aiResponse.tokens) {
    await saveTokenUsage(customer.id, aiResponse.tokens, aiResponse.cost, aiResponse.provider, aiResponse.model);
  }
  
  // Gửi ảnh nếu có
  if (aiResponse.images && aiResponse.images.length > 0) {
    for (const imageUrl of aiResponse.images) {
      await sendImage(senderId, imageUrl);
    }
  }
}

async function getAIResponse(userMessage, context, customer) {
  // Lấy cấu hình AI
  const aiConfig = await new Promise((resolve, reject) => {
    db.get('SELECT * FROM ai_config WHERE enabled = 1 LIMIT 1', (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
  
  if (!aiConfig || !aiConfig.api_key) {
    return { text: 'Xin lỗi, hệ thống AI chưa được cấu hình.' };
  }
  
  // Lấy training prompt
  const trainingPrompt = await getConfigValue('training_prompt');
  
  // Lấy danh sách sản phẩm
  const products = await new Promise((resolve, reject) => {
    db.all('SELECT * FROM products', (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
  
  // Lấy danh sách quà tặng
  const gifts = await new Promise((resolve, reject) => {
    db.all('SELECT * FROM gifts', (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
  
  // Lấy kho ảnh
  const imageGallery = await new Promise((resolve, reject) => {
    db.all('SELECT * FROM image_gallery', (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
  
  // Tạo system prompt
  const systemPrompt = `${trainingPrompt}

LUẬT THÉP - BẮT BUỘC TUÂN THỦ:
1. KHÔNG ĐƯỢC tự ý bịa ra thông tin sản phẩm không có trong dữ liệu
2. KHÔNG ĐƯỢC sửa đổi giá, mô tả, hoặc thông tin sản phẩm
3. CHỈ tư vấn các sản phẩm có trong danh sách dưới đây
4. NÊU RÕ nếu không có thông tin hoặc sản phẩm khách hỏi
5. KHÔNG hứa hẹn những gì không có trong dữ liệu

THÔNG TIN KHÁCH HÀNG:
- Tên: ${customer.name || 'Chưa có'}
- Số điện thoại: ${customer.phone || 'Chưa có'}
- Địa chỉ: ${customer.address || 'Chưa có'}

DANH SÁCH SẢN PHẨM:
${products.map(p => `
- ${p.name}
  Giá: ${p.price.toLocaleString('vi-VN')} VNĐ
  Mô tả: ${p.description}
  Freeship: ${p.freeship ? 'Có' : 'Không'}
  Quà tặng kèm theo: ${p.gifts || 'Không có'}
`).join('\n')}

DANH SÁCH QUÀ TẶNG:
${gifts.map(g => `- ${g.name}: ${g.description}`).join('\n')}

KHO ẢNH SẢN PHẨM:
${imageGallery.map(img => `- Ảnh ID ${img.id}: ${img.description} (Liên quan đến sản phẩm ID ${img.product_id})`).join('\n')}

Nếu khách hàng hỏi về nội dung liên quan đến mô tả ảnh, hãy đề xuất gửi ảnh đó (trả về image_id trong response).`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...context.map(msg => ({
      role: msg.is_bot ? 'assistant' : 'user',
      content: msg.message
    })),
    { role: 'user', content: userMessage }
  ];
  
  try {
    if (aiConfig.provider === 'openai') {
      return await callOpenAI(messages, aiConfig);
    } else if (aiConfig.provider === 'gemini') {
      return await callGemini(messages, aiConfig);
    }
  } catch (error) {
    console.error('AI Error:', error);
    return { text: 'Xin lỗi, có lỗi xảy ra khi xử lý yêu cầu của bạn.' };
  }
}

async function callOpenAI(messages, config) {
  const OpenAI = require('openai');
  const openai = new OpenAI({ apiKey: config.api_key });
  
  const completion = await openai.chat.completions.create({
    model: config.model,
    messages: messages,
    temperature: 0.7
  });
  
  const response = completion.choices[0].message.content;
  const tokensUsed = completion.usage.total_tokens;
  const costVND = (tokensUsed / 1000000) * config.cost_per_million_tokens * 25000; // USD to VND
  
  // Tìm image_id trong response
  const imageIds = extractImageIds(response);
  const images = await getImagesById(imageIds);
  
  return {
    text: response.replace(/\[IMAGE:\d+\]/g, ''), // Remove image markers
    tokens: tokensUsed,
    cost: costVND,
    provider: config.provider,
    model: config.model,
    images: images
  };
}

async function callGemini(messages, config) {
  // Gemini API implementation
  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/${config.model}:generateContent?key=${config.api_key}`,
    {
      contents: messages.filter(m => m.role !== 'system').map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      })),
      systemInstruction: { parts: [{ text: messages.find(m => m.role === 'system')?.content }] }
    }
  );
  
  const text = response.data.candidates[0].content.parts[0].text;
  const tokensUsed = response.data.usageMetadata.totalTokenCount;
  const costVND = (tokensUsed / 1000000) * config.cost_per_million_tokens * 25000;
  
  const imageIds = extractImageIds(text);
  const images = await getImagesById(imageIds);
  
  return {
    text: text.replace(/\[IMAGE:\d+\]/g, ''),
    tokens: tokensUsed,
    cost: costVND,
    provider: config.provider,
    model: config.model,
    images: images
  };
}

function extractImageIds(text) {
  const regex = /\[IMAGE:(\d+)\]/g;
  const ids = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    ids.push(parseInt(match[1]));
  }
  return ids;
}

async function getImagesById(ids) {
  if (ids.length === 0) return [];
  
  return new Promise((resolve, reject) => {
    const placeholders = ids.map(() => '?').join(',');
    db.all(`SELECT image_url FROM image_gallery WHERE id IN (${placeholders})`, ids, (err, rows) => {
      if (err) reject(err);
      else resolve(rows.map(r => r.image_url));
    });
  });
}

async function sendMessage(recipientId, text) {
  const pageAccessToken = await getConfigValue('page_access_token');
  if (!pageAccessToken) return;
  
  await axios.post(
    `https://graph.facebook.com/v18.0/me/messages?access_token=${pageAccessToken}`,
    {
      recipient: { id: recipientId },
      message: { text: text }
    }
  );
}

async function sendImage(recipientId, imageUrl) {
  const pageAccessToken = await getConfigValue('page_access_token');
  if (!pageAccessToken) return;
  
  const fullUrl = imageUrl.startsWith('http') ? imageUrl : `${process.env.CALLBACK_URL}${imageUrl}`;
  
  await axios.post(
    `https://graph.facebook.com/v18.0/me/messages?access_token=${pageAccessToken}`,
    {
      recipient: { id: recipientId },
      message: {
        attachment: {
          type: 'image',
          payload: { url: fullUrl }
        }
      }
    }
  );
}

// Helper functions
async function getConfigValue(key) {
  return new Promise((resolve, reject) => {
    db.get('SELECT value FROM config WHERE key = ?', [key], (err, row) => {
      if (err) reject(err);
      else resolve(row ? row.value : null);
    });
  });
}

async function getOrCreateCustomer(facebookId) {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM customers WHERE facebook_id = ?', [facebookId], (err, row) => {
      if (err) return reject(err);
      
      if (row) {
        db.run('UPDATE customers SET last_contact = CURRENT_TIMESTAMP WHERE id = ?', [row.id]);
        resolve(row);
      } else {
        db.run(
          'INSERT INTO customers (facebook_id) VALUES (?)',
          [facebookId],
          function(err) {
            if (err) return reject(err);
            db.get('SELECT * FROM customers WHERE id = ?', [this.lastID], (err, newRow) => {
              if (err) reject(err);
              else resolve(newRow);
            });
          }
        );
      }
    });
  });
}

async function saveCustomerMessage(facebookId, message) {
  const customer = await getOrCreateCustomer(facebookId);
  
  // Cập nhật thông tin từ tin nhắn nếu có
  await extractAndUpdateCustomerInfo(customer.id, message);
  
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO chat_history (customer_id, message, is_bot) VALUES (?, ?, 0)',
      [customer.id, message],
      (err) => err ? reject(err) : resolve()
    );
  });
}

async function saveBotMessage(customerId, message) {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO chat_history (customer_id, message, is_bot) VALUES (?, ?, 1)',
      [customerId, message],
      (err) => err ? reject(err) : resolve()
    );
  });
}

async function getChatContext(facebookId) {
  const customer = await getOrCreateCustomer(facebookId);
  
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT * FROM chat_history WHERE customer_id = ? ORDER BY timestamp DESC LIMIT 10',
      [customer.id],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows.reverse());
      }
    );
  });
}

async function checkMissingInfo(customer) {
  const missing = [];
  const requireName = await getConfigValue('required_info_name');
  const requirePhone = await getConfigValue('required_info_phone');
  const requireAddress = await getConfigValue('required_info_address');
  
  if (requireName === 'true' && !customer.name) missing.push('name');
  if (requirePhone === 'true' && !customer.phone) missing.push('phone');
  if (requireAddress === 'true' && !customer.address) missing.push('address');
  
  return missing;
}

async function askForMissingInfo(missingInfo, userMessage, customer) {
  // Thử trích xuất thông tin từ tin nhắn
  await extractAndUpdateCustomerInfo(customer.id, userMessage);
  
  // Kiểm tra lại
  const updatedCustomer = await new Promise((resolve, reject) => {
    db.get('SELECT * FROM customers WHERE id = ?', [customer.id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
  
  const stillMissing = await checkMissingInfo(updatedCustomer);
  
  if (stillMissing.length === 0) {
    return 'Cảm ơn bạn đã cung cấp thông tin! Bạn cần tư vấn gì ạ?';
  }
  
  const infoMap = {
    name: 'tên',
    phone: 'số điện thoại',
    address: 'địa chỉ'
  };
  
  return `Để phục vụ bạn tốt hơn, cho mình xin ${stillMissing.map(i => infoMap[i]).join(', ')} của bạn được không ạ?`;
}

async function extractAndUpdateCustomerInfo(customerId, message) {
  // Extract phone number
  const phoneRegex = /(0|\+84)[0-9]{9,10}/g;
  const phoneMatch = message.match(phoneRegex);
  if (phoneMatch) {
    db.run('UPDATE customers SET phone = ? WHERE id = ?', [phoneMatch[0], customerId]);
  }
  
  // Extract name (simple heuristic)
  const nameRegex = /tên (là |)([A-ZÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ][a-zàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]+(?: [A-ZÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ][a-zàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]+)*)/i;
  const nameMatch = message.match(nameRegex);
  if (nameMatch) {
    db.run('UPDATE customers SET name = ? WHERE id = ?', [nameMatch[2], customerId]);
  }
}

async function saveTokenUsage(customerId, tokens, cost, provider, model) {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO token_usage (customer_id, tokens_used, cost_vnd, ai_provider, ai_model) VALUES (?, ?, ?, ?, ?)',
      [customerId, tokens, cost, provider, model],
      (err) => err ? reject(err) : resolve()
    );
  });
}

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
