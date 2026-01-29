# 🚀 Quick Start Guide

## Bắt đầu nhanh trong 10 phút!

### 1️⃣ Clone & Setup (2 phút)

```bash
git clone https://github.com/yourusername/facebook-chatbot-ai.git
cd facebook-chatbot-ai
npm install
```

### 2️⃣ Tạo Facebook App (3 phút)

1. https://developers.facebook.com → Create App → Business
2. Add Product: Messenger
3. Copy App ID & App Secret

### 3️⃣ Tạo API Key AI (2 phút)

**Chọn 1 trong 2:**

**A. Google Gemini (RẺ - Khuyến nghị):**
- https://makersuite.google.com/app/apikey
- Create API Key

**B. OpenAI:**
- https://platform.openai.com/api-keys
- Create new secret key

### 4️⃣ Setup Environment (1 phút)

```bash
cp .env.example .env
# Sửa file .env với thông tin của bạn
```

### 5️⃣ Run Local (2 phút)

```bash
npm start
# Mở: http://localhost:3000
# Login: admin / admin123
```

---

## 🌐 Deploy lên Koyeb

### Quick Deploy

1. Push code lên GitHub
2. Koyeb → Create App → GitHub → Chọn repo
3. Add Environment Variables (copy từ .env)
4. Deploy!

**Chi tiết**: Xem [DEPLOY.md](DEPLOY.md)

---

## ⚡ Test Ngay

### 1. Login Dashboard
- URL: http://localhost:3000 (hoặc Koyeb URL)
- Username: `admin`
- Password: `admin123` (hoặc của bạn)

### 2. Kết nối Facebook
- Dashboard → "Đăng nhập với Facebook"
- Chọn fanpage

### 3. Thêm Sản Phẩm
- Chat AI → Sản Phẩm → Thêm Sản Phẩm
- Điền thông tin → Lưu

### 4. Cấu hình AI
- Chat AI → Kết Nối AI
- Chọn provider (Gemini/OpenAI)
- Paste API key → Kích hoạt

### 5. Bật Bot
- Chat AI → Cài Đặt
- Bật "Bật/Tắt Bot" ✅

### 6. Test!
- Vào fanpage trên Messenger
- Gửi: "Xin chào"
- Bot sẽ trả lời! 🎉

---

## 📊 Features Checklist

Sau khi setup xong, bạn có thể:

- ✅ Chat tự động với khách hàng
- ✅ Quản lý sản phẩm qua web
- ✅ Training AI với prompt riêng
- ✅ Thêm ảnh chi tiết sản phẩm
- ✅ Theo dõi thông tin khách hàng
- ✅ Thống kê chi phí AI
- ✅ Hỏi thông tin khách tự động

---

## 🎯 Next Steps

1. **Tùy chỉnh Training Prompt**
   - Chat AI → Training AI
   - Viết prompt phù hợp với business

2. **Thêm nhiều sản phẩm**
   - Import hàng loạt (feature sắp có)

3. **Setup Webhook trên Facebook**
   - Xem hướng dẫn trong [DEPLOY.md](DEPLOY.md)

4. **Monitor Performance**
   - Chat AI → Bill
   - Theo dõi usage & cost

---

## ❓ Troubleshooting

**Bot không trả lời?**
- ✅ Check bot đã bật chưa
- ✅ Check AI config có API key
- ✅ Xem logs

**Không kết nối được Facebook?**
- ✅ Check CALLBACK_URL đúng
- ✅ Check App ID/Secret
- ✅ Check OAuth settings

**Lỗi khác?**
- Xem file [DEPLOY.md](DEPLOY.md) phần Debug

---

## 💡 Tips

1. **Tiết kiệm chi phí**: Dùng Gemini 1.5-flash
2. **Training tốt**: Viết prompt chi tiết, có ví dụ
3. **Test nhiều**: Thử nhiều câu hỏi khác nhau
4. **Monitor usage**: Theo dõi bill hàng ngày

---

## 🎓 Resources

- [README.md](README.md) - Tài liệu đầy đủ
- [DEPLOY.md](DEPLOY.md) - Hướng dẫn deploy chi tiết
- Facebook Developer Docs: https://developers.facebook.com/docs/messenger-platform

---

**Thời gian setup**: ~10 phút
**Chi phí**: ~50-100k VNĐ/tháng (ước tính)
**Độ khó**: ⭐⭐ (Trung bình)

Chúc bạn thành công! 🚀
