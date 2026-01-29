# Hướng Dẫn Deploy Chi Tiết Lên Koyeb

## 📋 Yêu Cầu Trước Khi Deploy

1. ✅ Tài khoản GitHub (để lưu code)
2. ✅ Tài khoản Koyeb (https://app.koyeb.com - có gói free)
3. ✅ Tài khoản Facebook Developer (https://developers.facebook.com)
4. ✅ API Key của OpenAI HOẶC Google Gemini

---

## 🔧 BƯỚC 1: Chuẩn Bị Code

### 1.1. Push code lên GitHub

```bash
# Clone hoặc tạo repository mới trên GitHub
# Ví dụ: https://github.com/username/facebook-chatbot-ai

# Trong thư mục dự án
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/username/facebook-chatbot-ai.git
git push -u origin main
```

---

## 📱 BƯỚC 2: Tạo Facebook App

### 2.1. Tạo App Mới
1. Truy cập https://developers.facebook.com
2. Click **My Apps** → **Create App**
3. Chọn **Business** (hoặc Other nếu không có option Business)
4. Điền:
   - App Name: `Chatbot AI Shop`
   - Contact Email: email của bạn
5. Click **Create App**

### 2.2. Thêm Messenger Product
1. Trong dashboard app → Click **Add Product**
2. Tìm **Messenger** → Click **Set Up**

### 2.3. Lấy App Credentials
1. Settings → Basic
2. Copy:
   - **App ID**: `1234567890123456` (ví dụ)
   - **App Secret**: Click **Show** → Copy

⚠️ **LƯU Ý**: Giữ App Secret bí mật, không share công khai!

---

## ☁️ BƯỚC 3: Deploy Lên Koyeb

### 3.1. Tạo Tài Khoản Koyeb
1. Truy cập https://app.koyeb.com
2. Sign up (có thể dùng GitHub account)
3. Verify email

### 3.2. Tạo App Mới
1. Click **Create App** hoặc **Create Web Service**
2. Chọn **GitHub** as deployment method
3. **Connect GitHub**: Authorize Koyeb truy cập GitHub
4. Chọn repository: `facebook-chatbot-ai`
5. Branch: `main`

### 3.3. Cấu Hình Build
- **Builder**: Docker (hoặc Buildpack - auto detect Node.js)
- **Build command**: (để trống, auto detect)
- **Run command**: `npm start`

### 3.4. Cấu Hình Service
- **Name**: `chatbot-ai` (hoặc tên bạn thích)
- **Region**: `Singapore` (gần VN nhất) hoặc `Frankfurt`
- **Instance type**: `Free` (hoặc Eco nếu cần nhiều resource hơn)
- **Port**: `3000`
- **Health check path**: `/` (optional)

### 3.5. Thêm Environment Variables

Click **Add Environment Variable** và thêm từng cặp sau:

| Key | Value | Ghi Chú |
|-----|-------|---------|
| `PORT` | `3000` | Port server |
| `SESSION_SECRET` | `my-super-secret-key-2024` | Đổi thành chuỗi ngẫu nhiên |
| `FACEBOOK_APP_ID` | `1234567890123456` | App ID từ bước 2.3 |
| `FACEBOOK_APP_SECRET` | `abc123xyz456...` | App Secret từ bước 2.3 |
| `CALLBACK_URL` | `https://chatbot-ai-username.koyeb.app/auth/facebook/callback` | Thay `chatbot-ai-username` bằng tên app bạn đặt |
| `ADMIN_USERNAME` | `admin` | Username để login |
| `ADMIN_PASSWORD` | `Admin@123456` | Password mạnh |

⚠️ **QUAN TRỌNG**: 
- Đợi Koyeb deploy xong để biết URL chính xác
- URL có dạng: `https://your-app-name-your-org.koyeb.app`
- Cập nhật lại `CALLBACK_URL` với URL đúng

### 3.6. Deploy
1. Click **Deploy**
2. Đợi 2-5 phút
3. Kiểm tra status: **Healthy** (màu xanh)

### 3.7. Lấy URL App
- Sau khi deploy thành công, Koyeb sẽ cung cấp URL
- Ví dụ: `https://chatbot-ai-abc123.koyeb.app`
- **LƯU LẠI URL NÀY**

---

## 🔗 BƯỚC 4: Cấu Hình Facebook App (Tiếp)

### 4.1. Cấu Hình OAuth Redirect
1. Vào Facebook App → Settings → Basic
2. Kéo xuống **App Domains**
3. Thêm domain: `chatbot-ai-abc123.koyeb.app` (không có https://)
4. **Website**: Add Platform → Website
   - Site URL: `https://chatbot-ai-abc123.koyeb.app`
5. Click **Save Changes**

### 4.2. Cấu Hình Messenger Platform
1. Facebook App → Messenger → Settings
2. Scroll xuống **Webhooks** → Click **Add Callback URL**

Điền:
- **Callback URL**: `https://chatbot-ai-abc123.koyeb.app/webhook`
- **Verify Token**: `MY_VERIFY_TOKEN_123` (đúng như trong code)

3. Click **Verify and Save**

⚠️ Nếu verify thất bại:
- Kiểm tra app Koyeb đã running
- Kiểm tra URL đúng
- Kiểm tra verify token đúng

4. Sau khi verify thành công, **Subscribe to fields**:
   - ✅ `messages`
   - ✅ `messaging_postbacks`

### 4.3. Cấu Hình Page Access
1. Messenger → Settings → **Token Generation**
2. Chọn một fanpage test
3. Copy **Page Access Token** → Lưu lại (dùng để test)

---

## 🎯 BƯỚC 5: Kết Nối Fanpage

### 5.1. Login vào Admin Panel
1. Truy cập: `https://chatbot-ai-abc123.koyeb.app`
2. Login:
   - Username: `admin` (hoặc giá trị ADMIN_USERNAME bạn đặt)
   - Password: mật khẩu bạn đặt ở env

### 5.2. Kết Nối Facebook
1. Click **Đăng nhập với Facebook**
2. Facebook sẽ yêu cầu quyền:
   - ✅ Manage Pages
   - ✅ Read Page Messages
   - ✅ Send Messages
3. Chọn fanpage muốn kết nối
4. Click **Continue**

### 5.3. Kiểm Tra Kết Nối
- Sau khi redirect về, sẽ thấy "Đã kết nối" ở Dashboard
- Nếu lỗi, kiểm tra console logs trên Koyeb

---

## 🤖 BƯỚC 6: Cấu Hình AI

### 6.1. Chọn AI Provider

**Option 1: Google Gemini (RẺ NHẤT - Khuyến nghị)**
1. Truy cập: https://makersuite.google.com/app/apikey
2. Click **Create API Key**
3. Copy API key

**Option 2: OpenAI**
1. Truy cập: https://platform.openai.com/api-keys
2. Click **Create new secret key**
3. Copy API key

### 6.2. Cấu Hình trong Dashboard
1. Vào **Chat AI** → **Kết Nối AI**
2. Chọn provider và model (ví dụ: Gemini 1.5-flash)
3. Paste API Key
4. Check **Kích hoạt**
5. Click **Lưu**

---

## ✅ BƯỚC 7: Test Chatbot

### 7.1. Thêm Sản Phẩm Mẫu
1. **Chat AI** → **Sản Phẩm** → **Thêm Sản Phẩm**
2. Điền:
   - Tên: Kem Dưỡng Ẩm ABC
   - Giá: 299000
   - Mô tả: Kem dưỡng ẩm cao cấp cho da khô
   - Upload ảnh
   - Freeship: ✅
3. Click **Lưu**

### 7.2. Cấu Hình Training
1. **Chat AI** → **Training AI**
2. Nhập prompt:
```
Bạn là chuyên viên tư vấn bán hàng chuyên nghiệp, thân thiện và nhiệt tình. 
Hãy tư vấn sản phẩm cho khách hàng một cách tận tâm nhất.
Nếu khách hỏi về sản phẩm không có, hãy lịch sự từ chối và giới thiệu sản phẩm tương tự.
```
3. Click **Lưu Training**

### 7.3. Bật Bot
1. **Chat AI** → **Cài Đặt**
2. Bật **Bật/Tắt Bot** ✅
3. Check các thông tin cần hỏi:
   - ✅ Yêu cầu Tên
   - ✅ Yêu cầu Số Điện Thoại
4. Click **Lưu Cài Đặt**

### 7.4. Test Trên Messenger
1. Vào fanpage của bạn trên Facebook
2. Gửi tin nhắn: "Xin chào"
3. Bot sẽ trả lời và hỏi thông tin
4. Test thêm: "Có kem dưỡng ẩm không?"

---

## 🔍 BƯỚC 8: Kiểm Tra & Debug

### 8.1. Xem Logs trên Koyeb
1. Koyeb Dashboard → Your App → **Logs**
2. Kiểm tra errors (nếu có)

### 8.2. Common Issues

**Issue 1: Webhook verify failed**
- ✅ Kiểm tra verify token đúng: `MY_VERIFY_TOKEN_123`
- ✅ Kiểm tra app đã deploy xong
- ✅ URL webhook đúng

**Issue 2: Bot không trả lời**
- ✅ Kiểm tra bot đã bật chưa (Settings)
- ✅ Kiểm tra AI config đã có API key
- ✅ Xem logs để debug

**Issue 3: Không kết nối được Facebook**
- ✅ Kiểm tra CALLBACK_URL đúng
- ✅ Kiểm tra App ID và Secret
- ✅ Kiểm tra domain settings trong Facebook App

---

## 💾 BƯỚC 9: Backup & Maintenance

### 9.1. Backup Database
- Database SQLite được lưu tại `/database.sqlite`
- Koyeb không có persistent storage → Dùng external DB nếu cần
- Hoặc thường xuyên export data

### 9.2. Monitor Usage
1. **Chat AI** → **Bill**
2. Theo dõi:
   - Tokens used
   - Chi phí (VNĐ)
3. Lọc theo ngày/tháng

### 9.3. Update Code
```bash
# Cập nhật code
git add .
git commit -m "Update features"
git push origin main

# Koyeb sẽ tự động deploy lại
```

---

## 🎉 HOÀN TẤT!

Giờ bạn đã có một chatbot AI hoàn chỉnh:
- ✅ Tự động trả lời tin nhắn Facebook
- ✅ Quản lý sản phẩm qua dashboard
- ✅ Theo dõi khách hàng
- ✅ Thống kê chi phí AI

---

## 📞 Support

Nếu gặp vấn đề:
1. Xem logs trên Koyeb
2. Kiểm tra lại từng bước
3. Đảm bảo tất cả environment variables đúng
4. Test từng tính năng riêng lẻ

**Chi phí dự kiến**: 
- Koyeb Free: $0/tháng (có giới hạn)
- AI (Gemini 1.5-flash): ~50-100k VNĐ/tháng (ước tính cho 1000 tin nhắn)

Chúc bạn thành công! 🚀
