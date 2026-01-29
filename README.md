# Facebook Chatbot AI - Hệ Thống Chatbot Thông Minh

Hệ thống chatbot AI hoàn chỉnh cho Facebook Fanpage với dashboard quản trị chuyên nghiệp.

## ✨ Tính Năng

### 🔐 Dashboard
- Đăng nhập bảo mật
- Kết nối Facebook Fanpage qua OAuth (không cần token thủ công)
- Thống kê realtime
- Cấu hình webhook tự động

### 🤖 Chat AI
- **Training AI**: Tùy chỉnh prompt để training bot
- **Quản lý sản phẩm**: Thêm/sửa/xóa sản phẩm với đầy đủ thông tin
- **Quản lý quà tặng**: Tạo danh sách quà tặng kèm theo
- **Kho ảnh**: Thêm ảnh chi tiết cho từng sản phẩm với mô tả để AI tự động gửi
- **Luật thép**: Các quy tắc bắt buộc để bot không bịa thông tin
- **Cài đặt bot**: Bật/tắt bot, yêu cầu thông tin khách hàng
- **Kết nối AI**: Hỗ trợ OpenAI (GPT-4o-mini, GPT-3.5-turbo) và Gemini (1.5-flash, 1.5-pro)
- **Thống kê chi phí**: Theo dõi token usage và chi phí theo ngày/tháng/năm

### 👥 Thông Tin Khách Hàng
- Tự động lưu thông tin khách hàng từ chat
- Tìm kiếm và lọc khách hàng
- Xem lịch sử chat

### 🧠 AI Features
- Bộ nhớ ngữ cảnh (10 tin nhắn gần nhất)
- Tự động hỏi thông tin còn thiếu
- Tư vấn sản phẩm thông minh
- Gửi ảnh tự động dựa vào mô tả

## 🚀 Deploy lên Koyeb

### Bước 1: Chuẩn bị
1. Tạo tài khoản Koyeb: https://app.koyeb.com
2. Tạo tài khoản GitHub và push code lên repository

### Bước 2: Tạo Facebook App
1. Truy cập https://developers.facebook.com
2. Tạo app mới → Chọn "Business"
3. Thêm sản phẩm "Messenger"
4. Lấy `App ID` và `App Secret`

### Bước 3: Deploy trên Koyeb
1. Đăng nhập Koyeb → Create App
2. Chọn "GitHub" → Connect repository của bạn
3. Cấu hình:
   - **Build**: Automatic (Node.js)
   - **Port**: 3000
   - **Region**: Chọn gần Việt Nam nhất (Singapore)

4. Thêm Environment Variables:
```
PORT=3000
SESSION_SECRET=random-secret-key-here-change-this
FACEBOOK_APP_ID=your-facebook-app-id
FACEBOOK_APP_SECRET=your-facebook-app-secret
CALLBACK_URL=https://your-app-name.koyeb.app/auth/facebook/callback
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-password
```

5. Click "Deploy"

### Bước 4: Cấu hình Facebook App
1. Vào Facebook App Settings
2. **OAuth Redirect URIs**: Thêm `https://your-app-name.koyeb.app/auth/facebook/callback`
3. Messenger → Settings:
   - **Webhooks**: 
     - Callback URL: `https://your-app-name.koyeb.app/webhook`
     - Verify Token: `MY_VERIFY_TOKEN_123`
     - Subscribe: `messages`, `messaging_postbacks`

### Bước 5: Kết nối Fanpage
1. Truy cập `https://your-app-name.koyeb.app`
2. Đăng nhập với ADMIN_USERNAME và ADMIN_PASSWORD
3. Click "Đăng nhập với Facebook"
4. Chọn fanpage muốn kết nối

## 📝 Hướng Dẫn Sử Dụng

### Cấu hình AI
1. Vào **Chat AI** → **Kết Nối AI**
2. Chọn provider (OpenAI hoặc Gemini)
3. Nhập API Key
4. Kích hoạt

### Thêm sản phẩm
1. **Chat AI** → **Sản Phẩm** → **Thêm Sản Phẩm**
2. Điền thông tin đầy đủ
3. Chọn quà tặng kèm theo (nếu có)
4. Lưu

### Thêm ảnh vào kho
1. Đảm bảo đã có sản phẩm
2. **Chat AI** → **Kho Ảnh** → **Thêm Ảnh**
3. Chọn sản phẩm
4. Upload ảnh và viết mô tả chi tiết
5. Bot sẽ tự động gửi ảnh này khi khách hỏi về nội dung trong mô tả

### Training bot
1. **Chat AI** → **Training AI**
2. Viết prompt hướng dẫn bot
3. Ví dụ: "Bạn là chuyên gia tư vấn mỹ phẩm, hãy nhiệt tình và chuyên nghiệp..."

## 💰 Chi Phí AI (Giá rẻ nhất)

| Provider | Model | Chi phí/1M tokens (VNĐ) |
|----------|-------|-------------------------|
| Gemini | 1.5-flash | ~1,875 VNĐ |
| OpenAI | gpt-4o-mini | ~3,750 VNĐ |
| Gemini | 1.5-pro | ~31,250 VNĐ |
| OpenAI | gpt-3.5-turbo | ~12,500 VNĐ |

**Khuyến nghị**: Dùng Gemini 1.5-flash cho chi phí thấp nhất!

## 🔒 Bảo Mật

- Session-based authentication
- API keys được mã hóa trong database
- Environment variables cho thông tin nhạy cảm
- Không lưu password plaintext

## 🛠️ Kỹ Thuật

- **Backend**: Node.js + Express
- **Database**: SQLite (tự động tạo)
- **Frontend**: EJS + Vanilla JavaScript
- **AI**: OpenAI API, Google Gemini API
- **OAuth**: Passport.js + Facebook Strategy

## 📱 Responsive

Giao diện tối ưu cho:
- Desktop
- Tablet  
- Mobile

## 🤝 Hỗ Trợ

Nếu gặp vấn đề:
1. Kiểm tra logs trên Koyeb
2. Đảm bảo Environment Variables đúng
3. Kiểm tra Facebook App settings
4. Verify webhook đã được subscribe

## 📄 License

MIT License - Tự do sử dụng cho mục đích cá nhân và thương mại.

---

**Lưu ý quan trọng**:
- Cần có API key của OpenAI hoặc Gemini
- Facebook App phải được approved để sử dụng với nhiều fanpage
- Koyeb free tier có giới hạn, nâng cấp nếu cần

## 🎯 Roadmap

- [ ] Tích hợp thanh toán
- [ ] Export báo cáo Excel
- [ ] Multi-fanpage support
- [ ] Chatbot analytics
- [ ] A/B testing prompts
