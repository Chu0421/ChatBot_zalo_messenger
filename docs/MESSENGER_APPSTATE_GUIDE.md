# Hướng dẫn import Facebook Messenger AppState

## ⚠️ Vấn đề: Login bằng email/password bị Facebook chặn

Facebook có nhiều cơ chế bảo mật:

- Checkpoint (xác minh ảnh, câu hỏi)
- Chặn đăng nhập từ IP/thiết bị lạ
- Yêu cầu xác thực 2 yếu tố (2FA)

## ✅ Giải pháp: Dùng AppState từ Browser

### **Cách 1: Export Cookies bằng Extension (Dễ nhất)**

#### Bước 1: Cài Extension

- **Chrome:** [EditThisCookie](https://chrome.google.com/webstore/detail/editthiscookie/fngmhnnpilhplaeedifhccceomclgfbg)
- **Firefox:** [Cookie-Editor](https://addons.mozilla.org/en-US/firefox/addon/cookie-editor/)

#### Bước 2: Đăng nhập Facebook

1. Mở browser → Đăng nhập facebook.com bình thường
2. Xác nhận tất cả 2FA, checkpoint nếu có

#### Bước 3: Export Cookies

1. Vẫn ở trang facebook.com
2. Click icon extension → **Export** → **JSON**
3. Copy toàn bộ JSON

#### Bước 4: Chạy script import

```bash
node scripts/import-messenger-appstate.js
```

Paste JSON vào → Enter 2 lần → Done!

---

### **Cách 2: Tạo thủ công (Nếu không dùng extension)**

#### Bước 1: Lấy cookies từ DevTools

1. Đăng nhập facebook.com trên Chrome/Firefox
2. Nhấn `F12` → Tab **Application** (Chrome) hoặc **Storage** (Firefox)
3. Mở **Cookies** → `https://www.facebook.com`
4. Tìm các cookies quan trọng:
   - `c_user`
   - `xs`
   - `datr`
   - `sb`
   - `fr`

#### Bước 2: Tạo file JSON

Tạo file: `server/credentials/messenger_acc_messenger_1234567890.json`

```json
[
  {
    "key": "c_user",
    "value": "YOUR_C_USER_VALUE",
    "domain": ".facebook.com",
    "path": "/",
    "hostOnly": false,
    "creation": "2025-12-21T00:00:00.000Z",
    "lastAccessed": "2025-12-21T00:00:00.000Z"
  },
  {
    "key": "xs",
    "value": "YOUR_XS_VALUE",
    "domain": ".facebook.com",
    "path": "/",
    "hostOnly": false,
    "creation": "2025-12-21T00:00:00.000Z",
    "lastAccessed": "2025-12-21T00:00:00.000Z"
  },
  {
    "key": "datr",
    "value": "YOUR_DATR_VALUE",
    "domain": ".facebook.com",
    "path": "/",
    "hostOnly": false,
    "creation": "2025-12-21T00:00:00.000Z",
    "lastAccessed": "2025-12-21T00:00:00.000Z"
  }
]
```

Thay `YOUR_*_VALUE` bằng giá trị thực từ DevTools.

#### Bước 3: Restart server

```bash
npm run dev:server
```

Tài khoản sẽ tự động restore!

---

### **Cách 3: Dùng `c3c-fbstate` (Tự động)**

Cài package helper:

```bash
npm install -g c3c-fbstate
```

Chạy:

```bash
c3c-fbstate
```

Đăng nhập Facebook trong cửa sổ mở ra → Tự động lưu appstate.

---

## 🔍 Troubleshooting

### Lỗi "Error retrieving userID"

- ✅ Đảm bảo đã đăng nhập Facebook trên browser
- ✅ Tắt hết 2FA
- ✅ Xác minh tất cả checkpoint
- ✅ Dùng appstate thay vì email/password

### Lỗi "Login approval needed"

- Facebook yêu cầu xác nhận đăng nhập
- Mở email → Xác nhận đăng nhập
- Hoặc dùng appstate từ browser đã đăng nhập

### Appstate hết hạn

- Facebook logout tự động sau ~60 ngày
- Export lại cookies mới
- Đăng nhập lại trên browser

---

## 📝 Notes

- **AppState an toàn hơn** email/password (không lưu mật khẩu)
- Facebook **ít chặn hơn** khi dùng session có sẵn
- Nên export appstate từ **tài khoản phụ**, không dùng tài khoản chính
- **Backup appstate** để tránh mất session
