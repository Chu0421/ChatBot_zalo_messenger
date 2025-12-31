# 🤖 AI Chatbot Integration - Hướng Dẫn Sử Dụng

## 📋 Tổng Quan

Hệ thống AI Chatbot tự động trả lời khách hàng trên Zalo với 3 vai trò chuyên môn:

- **Sales**: Tư vấn sản phẩm, giá cả, khuyến mãi
- **Marketing**: Quảng bá sản phẩm, tạo FOMO, kêu gọi hành động
- **Support**: Xử lý khiếu nại, hỗ trợ kỹ thuật, chăm sóc khách hàng

## 🚀 Cách Chạy

### 1. Start AI Service (Port 3005)

```bash
cd services/ai-service
npm run dev
```

### 2. Start Backend (Port 3001)

```bash
npm run dev:server
```

### 3. Start Frontend (Port 3000)

```bash
npm run dev:server
```

## 🎮 Các Chế Độ AI

### 🟢 AUTO Mode

- AI **tự động trả lời** tin nhắn khách hàng
- Áp dụng cho: Greeting, Product Inquiry, Price Inquiry
- Không cần nhân viên can thiệp

### 🔵 SUGGEST Mode (Khuyến nghị)

- AI **gợi ý** draft reply
- Nhân viên **xem trước, sửa, hoặc gửi**
- Áp dụng cho: Order Request, Promotion Request
- Cân bằng giữa tự động và kiểm soát

### ⚫ MANUAL Mode

- AI **tắt hoàn toàn**
- Nhân viên **tự trả lời**
- Áp dụng cho: Complaints, Refund Request, Technical Issue
- Yêu cầu sự thấu cảm và quyết định của con người

## 📱 Giao Diện Frontend

### Header - AI Mode Toggle

```
┌─────────────────────────────────────┐
│  AI Mode:  [AUTO] [SUGGEST] [MANUAL] │
└─────────────────────────────────────┘
```

### Message với AI Badge

```
┌─────────────────────────────────────┐
│ Khách Hàng [AI Sales] 10:30         │
│ Dạ, iPhone 15 Pro Max có giá...     │
└─────────────────────────────────────┘
```

### AI Suggestion Panel (SUGGEST Mode)

```
┌─────────────────────────────────────┐
│ ✨ AI Suggestion (Sales)         [X]│
│                                      │
│ Dạ, iPhone 15 Pro Max hiện có giá  │
│ 28 triệu, nhưng em đang có ưu đãi   │
│ chỉ còn 25 triệu ạ! 📱              │
│                                      │
│ [Gửi] [Sửa] [Copy]                  │
└─────────────────────────────────────┘
```

## 🔧 Cấu Hình

### AI Service (.env)

```env
GITHUB_TOKEN=your_github_pat_token_here
ENDPOINT=https://models.inference.ai.azure.com
MODEL_NAME=gpt-4o-mini
PORT=3005
```

### Backend (.env)

```env
AI_ENABLED=true
AI_AUTO_REPLY=true
AI_SERVICE_URL=http://localhost:3005
```

## 📊 Intent Classification

AI tự động phân loại tin nhắn khách hàng:

| Intent          | Keywords             | Mode    | Role    |
| --------------- | -------------------- | ------- | ------- |
| Greeting        | xin chào, hello, hi  | AUTO    | Sales   |
| Product Inquiry | sản phẩm, giới thiệu | AUTO    | Sales   |
| Price Inquiry   | giá, bao nhiêu tiền  | AUTO    | Sales   |
| Order Request   | đặt hàng, mua        | SUGGEST | Sales   |
| Complaint       | khiếu nại, tệ        | MANUAL  | Support |
| Refund Request  | hoàn tiền, trả lại   | MANUAL  | Support |

## 🎨 Customization

### 1. Thêm Sản Phẩm

Sửa file `services/ai-service/src/config/products.config.js`:

```javascript
export const PRODUCTS = [
  {
    id: "your-product-id",
    name: "Tên Sản Phẩm",
    price: 10000000,
    salePrice: 9000000,
    description: "Mô tả sản phẩm",
    category: "Danh mục",
    inStock: true,
  },
  // ...
];
```

### 2. Thêm FAQ

```javascript
export const FAQS = [
  {
    question: "Câu hỏi thường gặp?",
    answer: "Câu trả lời chi tiết...",
    category: "Danh mục",
  },
  // ...
];
```

### 3. Tùy Chỉnh Prompts

Sửa files trong `services/ai-service/src/prompts/`:

- `sales-prompt.js` - Giọng điệu sales
- `marketing-prompt.js` - Chiến lược marketing
- `support-prompt.js` - Cách xử lý khiếu nại

## 🧪 Testing

### Test AI Service

```bash
cd services/ai-service
node test-api.js
```

### Test với tin nhắn thử

```bash
curl -X POST http://localhost:3005/api/v1/chat/send \
  -H "Content-Type: application/json" \
  -d '{"message":"Tôi muốn mua iPhone","conversationHistory":[]}'
```

## 📈 Monitoring

### Backend Logs

- `🎯 Intent: product_inquiry` - Intent detected
- `👤 Role: sales` - Role assigned
- `✅ AI Response generated` - Success
- `❌ AI Service Error` - Failed (check token/API)

### AI Service Logs

- `🤖 Calling AI API...` - Request to GitHub Models
- `📝 Messages count: 2` - Conversation length
- `📋 Response status: 200` - API success

## 🔒 Security

### GitHub Token

- Lưu trong `.env`, **KHÔNG commit** vào git
- Tạo token tại: https://github.com/settings/tokens
- Quyền cần thiết: `read:packages`

### Environment Variables

```bash
# Add to .gitignore
.env
services/ai-service/.env
server/.env
```

## 🐛 Troubleshooting

### AI Service 401 Error

```
❌ Request failed with status code 401
```

**Fix**: Kiểm tra GITHUB_TOKEN trong `.env`, đảm bảo token đầy đủ (93 ký tự)

### AI Service DISABLED

```
⚠️ AI Service is DISABLED
```

**Fix**: Thêm `AI_ENABLED=true` vào `server/.env`

### No AI Response

```
AI response: null
```

**Fix**:

1. Kiểm tra AI service đang chạy: `http://localhost:3005/health`
2. Check logs trong terminal của AI service
3. Verify network connection

## 📞 Support

Nếu gặp vấn đề:

1. Check logs trong terminal
2. Verify .env files đã config đúng
3. Test AI service với `test-api.js`
4. Review GitHub token permissions

## 🎯 Next Steps

- [ ] Test với Zalo messages thật
- [ ] Customize products cho công ty
- [ ] Tune prompts dựa trên feedback
- [ ] Add analytics tracking
- [ ] Implement conversation history persistence (Redis)
- [ ] Add streaming responses (SSE)
