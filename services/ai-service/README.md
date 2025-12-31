# AI Chat Service

AI-powered chatbot for sales, marketing, and customer support.

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env` and fill in your GitHub token:

```bash
cp .env.example .env
```

3. Get GitHub token:

   - Go to https://github.com/settings/tokens
   - Create new token with `read:packages` scope
   - Or use GitHub Models: https://github.com/marketplace/models

4. Start service:

```bash
npm run dev
```

Service will run on http://localhost:3005

## API Endpoints

### POST /api/v1/chat/send

Send message and get AI response

**Request:**

```json
{
  "message": "Tôi muốn mua iPhone 15",
  "conversationHistory": [
    {
      "sender": "user",
      "content": "Xin chào"
    },
    {
      "sender": "assistant",
      "content": "Chào anh/chị! Em có thể giúp gì ạ?"
    }
  ],
  "context": {
    "customerHistory": {}
  }
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "msg_123",
    "content": "Dạ iPhone 15 hiện em đang có giá...",
    "intent": "product_inquiry",
    "role": "sales",
    "mode": "auto",
    "suggestions": ["Giá bao nhiêu?", "Còn hàng không?"],
    "timestamp": "2025-11-29T12:00:00Z"
  }
}
```

### POST /api/v1/chat/classify

Classify intent without generating response

**Request:**

```json
{
  "message": "Tôi muốn khiếu nại"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "intent": "complaint",
    "mode": "manual",
    "shouldAutoReply": false
  }
}
```

## AI Modes

- **AUTO**: AI tự động trả lời (greetings, product inquiry, price, FAQs)
- **SUGGEST**: AI gợi ý, human xác nhận (negotiations, bulk orders)
- **MANUAL**: Human only (complaints, escalations)

## Configuration

Edit `src/config/` files:

- `intents.config.js` - Intent keywords and rules
- `products.config.js` - Products, promotions, FAQs
- `src/prompts/` - System prompts for each role

## Environment Variables

```
GITHUB_TOKEN=your_token
MODEL_NAME=gpt-4o-mini
PORT=3005
```
