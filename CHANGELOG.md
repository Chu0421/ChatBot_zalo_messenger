# 📝 Changelog - AI Chatbot Integration

## [1.0.0] - 2025-12-01

### ✨ Added - AI Service (Port 3005)

**Core Service:**

- Express server với GitHub Models API (GPT-4o-mini)
- Intent classification engine (20+ intents)
- Response caching (5 phút TTL)
- Conversation history tracking (10 messages)
- Health check endpoints

**Prompts System:**

- `sales-prompt.js` - Nhân viên bán hàng chuyên nghiệp (tiếng Việt)
- `marketing-prompt.js` - Marketing manager với FOMO tactics
- `support-prompt.js` - Customer support empathetic approach

**Configuration:**

- `intents.config.js` - 20+ intent types, keywords mapping, mode rules
- `products.config.js` - Mock products database, promotions, FAQs, policies

**API Endpoints:**

- `POST /api/v1/chat/send` - Generate AI response
- `POST /api/v1/chat/classify` - Classify intent only
- `GET /health` - Service health check

### ✨ Added - Backend Integration (Port 3001)

**AI Components:**

- `server/ai/ai-service-client.js` - Axios wrapper for AI API calls
- `server/ai/message-router.js` - Intent classification & routing logic
- Conversation history management (Map-based, per user)

**Zalo Integration:**

- Modified `listener.on('message')` to async handler
- AI processing pipeline: Receive → Classify → Generate → Auto-send
- Marks AI messages with metadata: `isAI`, `aiRole`, `aiIntent`

**Configuration:**

- `server/.env` - AI_ENABLED, AI_AUTO_REPLY, AI_SERVICE_URL
- Dynamic imports for proper dotenv loading order

**3 AI Modes:**

- **AUTO**: AI tự động gửi reply (greeting, product inquiry, price)
- **SUGGEST**: AI gợi ý, nhân viên quyết định (order, promotion)
- **MANUAL**: Tắt AI, nhân viên tự trả lời (complaints, refunds)

### ✨ Added - Frontend UI

**New Components:**

- `AISuggestionPanel.tsx` - Display AI draft replies with edit capability
- `AIModeToggle.tsx` - Switch between AUTO/SUGGEST/MANUAL modes
- `AIBadge.tsx` - Show AI role badge on messages

**Updated Components:**

- `MessageBubble.tsx` - Added AI badge display for AI-generated messages
- `ChatWindow.tsx` - Integrated AI suggestion panel and mode toggle in header

**State Management:**

- Added AI state to Zustand store: `aiMode`, `aiEnabled`, `aiSuggestion`
- Actions: `setAIMode()`, `setAISuggestion()`, `dismissAISuggestion()`
- Persisted `aiMode` and `aiEnabled` to localStorage

**Types:**

- Extended `Message` interface với `isAI`, `aiRole`, `aiIntent` fields

**API Client:**

- `src/api/aiService.ts` - Frontend wrapper for AI service calls
- Functions: `generateAIResponse()`, `classifyIntent()`, `checkAIHealth()`

### 🔧 Changed

**Dependencies:**

- Added `lucide-react` - Icon library cho UI components
- Added `dotenv` - Environment variables loading
- Added `axios` - HTTP client for AI service

**File Structure:**

```
services/ai-service/        # New AI microservice
├── src/
│   ├── index.js           # Express server
│   ├── controllers/       # Request handlers
│   ├── services/          # AI logic
│   ├── prompts/           # Role-specific prompts
│   └── config/            # Intents, products config
├── test-api.js            # API testing script
└── package.json

server/ai/                 # New backend AI integration
├── ai-service-client.js   # API client
└── message-router.js      # Routing logic

src/components/            # New frontend components
├── AISuggestionPanel.tsx
├── AIModeToggle.tsx
└── AIBadge.tsx
```

### 🐛 Fixed

**Configuration Loading Issues:**

- Fixed ES6 module hoisting causing dotenv to load after service initialization
- Implemented lazy loading pattern for config in `azure-ai.service.js`
- Token now loads correctly after environment variables are set

**Backend AI Integration:**

- Fixed dynamic imports in `server/index.js` to load AI modules after dotenv
- Resolved AI_ENABLED not being recognized from .env file

**Type Safety:**

- Extended Message interface with AI-specific fields
- Fixed TypeScript errors in ChatWindow component

### 📚 Documentation

**New Guides:**

- `docs/AI_USAGE_GUIDE.md` - Comprehensive usage instructions
- `docs/AI_CHATBOT_INTEGRATION_GUIDE.md` - Original integration guide
- `services/ai-service/README.md` - AI service documentation

**Code Comments:**

- Added JSDoc comments to all AI service methods
- Documented intent classification logic
- Explained mode rules and routing decisions

### 🔒 Security

**Environment Variables:**

- Moved sensitive data to `.env` files
- Added `.env.example` templates
- GitHub token properly secured

**API Security:**

- CORS configured for frontend/backend only
- Helmet.js security headers
- Request timeout limits (15s)

### ⚡ Performance

**Optimizations:**

- Response caching (5 minutes TTL)
- Conversation history limited to 10 messages
- Token max_tokens: 500 (balance speed/quality)

### 🎯 Configuration

**Required Environment Variables:**

AI Service (`.env`):

```
GITHUB_TOKEN=your_token
ENDPOINT=https://models.inference.ai.azure.com
MODEL_NAME=gpt-4o-mini
PORT=3005
```

Backend (`server/.env`):

```
AI_ENABLED=true
AI_AUTO_REPLY=true
AI_SERVICE_URL=http://localhost:3005
```

### 📊 Statistics

- **AI Service**: 9 files, ~800 lines of code
- **Backend Integration**: 2 files, ~260 lines of code
- **Frontend UI**: 4 components, ~400 lines of code
- **Total**: 15+ new files, 1500+ lines of code

### 🚀 Deployment

**Development:**

```bash
# Terminal 1: AI Service
cd services/ai-service && npm run dev

# Terminal 2: Backend
npm run dev:server

# Terminal 3: Frontend
npm run dev
```

**Testing:**

```bash
# Test AI service directly
cd services/ai-service && node test-api.js

# Test API endpoint
curl http://localhost:3005/api/v1/chat/send \
  -d '{"message":"Hello"}' -H "Content-Type: application/json"
```

---

## 📋 Todo - Upcoming Features

- [ ] Phase 7: Test với Zalo messages thật
- [ ] Phase 8: Customize products database với dữ liệu thật
- [ ] Phase 9: Tune prompts based on feedback
- [ ] Analytics tracking cho AI performance
- [ ] Redis integration cho persistent conversation history
- [ ] Streaming responses với Server-Sent Events
- [ ] A/B testing cho different prompts
- [ ] Multi-language support
- [ ] Voice message handling
- [ ] Image analysis integration

---

**Contributors:** AI Development Team
**Release Date:** December 1, 2025
**Version:** 1.0.0 - Initial Release
