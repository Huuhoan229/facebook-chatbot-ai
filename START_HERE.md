# 🎯 BẮT ĐẦU TỪ ĐÂY!

## Chào mừng bạn đến với Facebook Chatbot AI! 👋

Đây là hệ thống chatbot AI hoàn chỉnh cho Facebook Fanpage với dashboard quản trị đẹp mắt và đầy đủ tính năng.

---

## 📚 Tài Liệu Hướng Dẫn

Tôi đã chuẩn bị đầy đủ tài liệu cho bạn. Hãy đọc theo thứ tự sau:

### 1. 🚀 [QUICKSTART.md](QUICKSTART.md) - BẮT ĐẦU Ở ĐÂY!
**Thời gian: 10 phút**

Hướng dẫn nhanh để:
- Setup local trong 5 phút
- Test chatbot ngay lập tức
- Hiểu cách hoạt động

👉 **ĐỌC FILE NÀY TRƯỚC TIÊN!**

---

### 2. 📖 [README.md](README.md) - Tổng Quan Dự Án
**Thời gian: 15 phút**

Tìm hiểu về:
- Tất cả tính năng
- Chi phí dự kiến
- Kỹ thuật sử dụng
- FAQ

---

### 3. ☁️ [DEPLOY.md](DEPLOY.md) - Deploy Lên Production
**Thời gian: 30 phút**

Hướng dẫn chi tiết từng bước:
- Deploy lên Koyeb (Free)
- Cấu hình Facebook App
- Setup Webhook
- Troubleshooting

👉 **ĐỌC KHI BẠN MUỐN DEPLOY THẬT**

---

### 4. 📁 [STRUCTURE.md](STRUCTURE.md) - Cấu Trúc Dự Án
**Thời gian: 10 phút**

Hiểu rõ về:
- Cấu trúc folder/file
- Database schema
- Data flow
- Code organization

👉 **ĐỌC NẾU BẠN MUỐN TÙY CHỈNH CODE**

---

## ⚡ Quick Start (Cho người vội)

### Bước 1: Cài đặt
```bash
npm install
cp .env.example .env
# Sửa file .env với thông tin của bạn
```

### Bước 2: Chạy
```bash
npm start
# Truy cập: http://localhost:3000
# Login: admin / admin123
```

### Bước 3: Cấu hình
1. Dashboard → Đăng nhập Facebook
2. Chat AI → Kết nối AI (nhập API key)
3. Chat AI → Sản phẩm → Thêm sản phẩm
4. Chat AI → Cài đặt → Bật bot ✅

### Bước 4: Test
- Nhắn tin vào fanpage
- Bot sẽ tự động trả lời! 🎉

---

## 📋 Checklist Setup

- [ ] Đã đọc QUICKSTART.md
- [ ] Đã cài đặt dependencies (`npm install`)
- [ ] Đã tạo file .env từ .env.example
- [ ] Đã có Facebook App (App ID & Secret)
- [ ] Đã có API key AI (OpenAI hoặc Gemini)
- [ ] Đã chạy được local (`npm start`)
- [ ] Đã login vào dashboard
- [ ] Đã kết nối Facebook
- [ ] Đã thêm ít nhất 1 sản phẩm
- [ ] Đã cấu hình AI (API key)
- [ ] Đã bật bot
- [ ] Đã test tin nhắn thành công

---

## 🎓 Học Theo Cấp Độ

### Cấp độ 1: Beginner (Người mới)
**Mục tiêu**: Chạy được chatbot cơ bản

1. ✅ Đọc QUICKSTART.md
2. ✅ Setup local
3. ✅ Test với 1 sản phẩm
4. ✅ Hiểu cách bot hoạt động

**Thời gian**: 30 phút

---

### Cấp độ 2: Intermediate (Trung bình)
**Mục tiêu**: Deploy production và tùy chỉnh

1. ✅ Đọc DEPLOY.md
2. ✅ Deploy lên Koyeb
3. ✅ Thêm nhiều sản phẩm
4. ✅ Tùy chỉnh training prompt
5. ✅ Setup kho ảnh

**Thời gian**: 2 giờ

---

### Cấp độ 3: Advanced (Nâng cao)
**Mục tiêu**: Tùy chỉnh code và optimize

1. ✅ Đọc STRUCTURE.md
2. ✅ Hiểu database schema
3. ✅ Tùy chỉnh UI/UX
4. ✅ Thêm tính năng mới
5. ✅ Optimize performance

**Thời gian**: 1 ngày

---

## 🎯 Các Tính Năng Chính

### ✨ Dashboard
- Đăng nhập bảo mật
- Kết nối Facebook tự động (OAuth)
- Thống kê realtime
- UI/UX đẹp, responsive

### 🤖 Chat AI
- Quản lý sản phẩm (CRUD)
- Quản lý quà tặng
- Kho ảnh thông minh
- Training AI với prompt
- Luật thép (không cho bot bịa)
- Bộ nhớ ngữ cảnh (10 tin nhắn)
- Tự động hỏi thông tin khách

### 💰 Billing
- Theo dõi token usage
- Tính chi phí tự động
- Lọc theo ngày/tháng/năm
- Export báo cáo

### 👥 Quản lý khách hàng
- Tự động lưu thông tin
- Tìm kiếm/lọc
- Xem lịch sử chat

---

## 🆘 Cần Giúp Đỡ?

### Common Issues

**1. Bot không trả lời**
→ Kiểm tra: Bot đã bật? AI config có API key?

**2. Không kết nối được Facebook**
→ Kiểm tra: CALLBACK_URL, App ID/Secret

**3. Lỗi webhook verify**
→ Kiểm tra: Verify token đúng `MY_VERIFY_TOKEN_123`

**4. AI trả lời sai**
→ Cải thiện training prompt, thêm ví dụ

### Tài Nguyên Hỗ Trợ

- 📖 [Facebook Developer Docs](https://developers.facebook.com/docs/messenger-platform)
- 🤖 [OpenAI API Docs](https://platform.openai.com/docs)
- 🔷 [Google Gemini Docs](https://ai.google.dev/docs)
- ☁️ [Koyeb Docs](https://www.koyeb.com/docs)

---

## 💡 Tips & Best Practices

1. **Viết prompt tốt**
   - Rõ ràng, chi tiết
   - Có ví dụ cụ thể
   - Nhấn mạnh "không được bịa"

2. **Tối ưu chi phí**
   - Dùng Gemini 1.5-flash (rẻ nhất)
   - Monitor usage hàng ngày
   - Tối ưu prompt để giảm tokens

3. **Cải thiện trải nghiệm**
   - Thêm nhiều ảnh chi tiết
   - Training prompt theo phong cách brand
   - Test nhiều tình huống

4. **Bảo mật**
   - Đổi mật khẩu admin
   - Không share API keys
   - Backup database thường xuyên

---

## 📊 Roadmap

### Version 1.0 (Hiện tại) ✅
- ✅ Chatbot cơ bản
- ✅ Dashboard admin
- ✅ Quản lý sản phẩm
- ✅ Kết nối AI
- ✅ Thống kê chi phí

### Version 1.1 (Sắp ra)
- [ ] Import/Export sản phẩm Excel
- [ ] Multi-fanpage support
- [ ] Advanced analytics
- [ ] Template responses

### Version 2.0 (Tương lai)
- [ ] Tích hợp thanh toán
- [ ] CRM integration
- [ ] A/B testing prompts
- [ ] Mobile app

---

## 🎉 Bắt Đầu Ngay!

**Bước tiếp theo của bạn:**

👉 [Đọc QUICKSTART.md](QUICKSTART.md) để bắt đầu trong 10 phút!

---

**Chúc bạn thành công!** 🚀

Nếu bạn thấy hữu ích, hãy ⭐ star repo này!

---

**Version**: 1.0.0  
**Last Updated**: January 2026  
**Author**: Your Name  
**License**: MIT
