# Chat Viewer - Zalo Integration

Ứng dụng chat viewer tích hợp với Zalo API để quản lý và nhắn tin real-time.

## 🌟 Tính năng

- ✅ Đăng nhập Zalo qua QR Code
- ✅ Hiển thị danh sách conversations (friends & groups)
- ✅ Gửi và nhận tin nhắn real-time
- ✅ Lưu trữ tin nhắn và accounts với localStorage
- ✅ Auto-restore sessions khi refresh
- ✅ Message listener với polling architecture
- ✅ Giao diện responsive, thân thiện

## 🚀 Công nghệ sử dụng

### Frontend

- **React 18** - UI Framework
- **TypeScript** - Type Safety
- **Vite** - Build Tool & Dev Server
- **Tailwind CSS** - Styling
- **Zustand** - State Management

### Backend

- **Node.js + Express** - REST API Server
- **zalo-api-final** - Zalo API Wrapper
- **CORS** - Cross-Origin Resource Sharing

## 📁 Cấu trúc thư mục

```
Chat/
├── src/
│   ├── api/
│   │   ├── zaloService.ts      # API wrapper cho backend
│   │   └── mockApi.ts          # Mock data (fallback)
│   ├── components/
│   │   ├── AccountList.tsx     # Danh sách accounts
│   │   ├── ConversationList.tsx
│   │   ├── ChatWindow.tsx
│   │   ├── LoginModal.tsx      # QR login UI
│   │   └── MessageBubble.tsx
│   ├── store/
│   │   └── index.ts            # Zustand state + localStorage
│   ├── types/
│   │   └── index.ts            # TypeScript types
│   └── App.tsx
├── server/
│   ├── index.js                # Express backend
│   └── credentials/            # Zalo login sessions
└── package.json
```

## 🛠️ Cài đặt và chạy

### 1. Cài đặt dependencies

```bash
npm install
```

### 2. Chạy ứng dụng

**Chạy cả frontend và backend:**

```bash
npm run dev:all
```

**Hoặc chạy riêng:**

```bash
# Terminal 1 - Frontend (Vite)
npm run dev

# Terminal 2 - Backend (Express)
npm run dev:server
```

- Frontend: http://localhost:3000
- Backend: http://localhost:3001

### 3. Build cho production

```bash
npm run build
```

## 📖 Hướng dẫn sử dụng

### 1. Thêm account Zalo

1. Click **"+ Thêm tài khoản"** → Chọn Zalo
2. Nhập tên account → Bật "Sử dụng Zalo API"
3. Scan QR code bằng Zalo app trên điện thoại
4. Xác nhận đăng nhập → Account được thêm tự động

### 2. Xem conversations

1. Click vào account đã đăng nhập
2. Danh sách friends/groups hiển thị ở cột giữa
3. Click conversation để xem tin nhắn

### 3. Gửi tin nhắn

1. Chọn conversation
2. Nhập tin nhắn ở ô input
3. Click "Gửi" hoặc Enter
4. Tin nhắn được gửi qua Zalo API

### 4. Nhận tin nhắn real-time

- Listener tự động bật khi chọn account
- Frontend poll mỗi 2 giây
- Tin nhắn mới hiển thị tự động

## 🔌 API Endpoints (Backend)

### Authentication

- `POST /api/zalo/login-qr` - Tạo QR code đăng nhập
- `GET /api/zalo/login-status/:accountId` - Poll QR status
- `POST /api/zalo/login` - Login từ credentials

### Conversations & Messages

- `GET /api/zalo/account-info/:accountId` - Lấy thông tin account
- `GET /api/zalo/conversations/:accountId` - Lấy danh sách conversations
- `POST /api/zalo/send-message` - Gửi tin nhắn
- `GET /api/zalo/messages/:accountId/:conversationId` - Lấy tin nhắn

### Real-time Listener

- `POST /api/zalo/start-listener` - Bật listener nhận tin
- `GET /api/zalo/poll-messages/:accountId` - Poll tin nhắn mới
- `POST /api/zalo/stop-listener` - Tắt listener

## 💾 Data Persistence

- **Accounts**: localStorage key `accounts`
- **Messages**: localStorage key `messages`
- **Selected Account**: localStorage key `selectedAccountId`
- **Sessions**: `server/credentials/*.json` files

## 📊 Workflow

1. **Login**: QR Code → Scan → Backend lưu credentials
2. **Load Conversations**: API getAllFriends/getAllGroups
3. **Send Message**: Frontend → Backend → Zalo API
4. **Receive Messages**:
   - Backend listener nhận tin từ Zalo
   - Queue messages in memory
   - Frontend poll mỗi 2s → Hiển thị

## 🐛 Troubleshooting

### QR không hiện

- Check backend running (port 3001)
- Kiểm tra network/firewall
- Log backend: "🚀 Starting QR login..."

### Tin nhắn không nhận

- Check listener started: "👂 Listener started"
- Check message received: "📨 New message received"
- Check polling: "📤 Polling: Returning X messages"

### Account disconnect sau refresh

- Credentials expired → Đăng nhập lại
- Check auto-login log: "✅ Auto-logged in"

## 📄 License

MIT

---

**Made with ❤️ using React + TypeScript + Node.js + Zalo API**
