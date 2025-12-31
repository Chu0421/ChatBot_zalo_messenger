# AI Chatbot Integration Guide

## Hướng dẫn Tích hợp AI Chatbot vào Hệ thống

---

## 📋 Mục lục

1. [Tổng quan Kiến trúc](#tổng-quan-kiến-trúc)
2. [Backend - AI Service](#backend---ai-service)
3. [Frontend - Chat UI Integration](#frontend---chat-ui-integration)
4. [API Endpoints và Contracts](#api-endpoints-và-contracts)
5. [Cấu hình Environment](#cấu-hình-environment)
6. [Flow Chart và Data Flow](#flow-chart-và-data-flow)
7. [Best Practices](#best-practices)
8. [Troubleshooting](#troubleshooting)

---

## 🏗️ Tổng quan Kiến trúc

### Kiến trúc Tổng thể

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│   React App     │────────▶│   AI Service     │────────▶│  GitHub Models  │
│  (Frontend)     │◀────────│   (Express)      │◀────────│   API (GPT-4)   │
│   Port 3001     │   HTTP  │   Port 3005      │  REST   │                 │
└─────────────────┘         └──────────────────┘         └─────────────────┘
        │                            │
        │                            │
        ▼                            ▼
┌─────────────────┐         ┌──────────────────┐
│  Chat UI        │         │  Cache Layer     │
│  Components     │         │  (In-Memory)     │
└─────────────────┘         └──────────────────┘
```

### Tech Stack

**Backend:**

- **Framework**: Express.js + TypeScript
- **AI Provider**: GitHub Models API (Azure AI)
- **Model**: OpenAI GPT-4o-mini
- **Caching**: In-memory Map với TTL
- **Security**: Helmet, CORS
- **Logging**: Morgan

**Frontend:**

- **Framework**: React + TypeScript
- **UI Library**: Ant Design
- **HTTP Client**: Axios
- **State Management**: React Hooks (useState, useEffect)
- **Routing**: React Router

---

## 🔧 Backend - AI Service

### 1. Service Architecture

#### File Structure

```
services/ai-service/
├── src/
│   ├── index.ts                      # Express server setup
│   ├── controllers/
│   │   └── chat.controller.ts        # Request handlers
│   └── services/
│       └── azure-ai.service.ts       # AI logic & API calls
├── .env                              # Environment variables
├── package.json
└── tsconfig.json
```

### 2. Core Components

#### A. Express Server (`index.ts`)

**Responsibilities:**

- Khởi tạo Express app
- Setup middleware (CORS, Helmet, Morgan)
- Route registration
- Error handling

**Key Code:**

```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

const app = express();
const PORT = process.env.PORT || 3005;

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));

// Routes
app.post('/api/v1/chat/send', sendMessage);
app.get('/api/v1/chat/quick-actions', getQuickActions);
app.post('/api/v1/chat/quick-actions/execute', executeQuickAction);
app.get('/health', healthCheck);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 AI Service running on port ${PORT}`);
});
```

#### B. Chat Controller (`chat.controller.ts`)

**Responsibilities:**

- Nhận và validate request
- Build conversation context
- Gọi AI service
- Trả về response

**Key Features:**

1. **Intent Classification**: Phân loại ý định người dùng
   - `greeting`: Chào hỏi
   - `trip_planning`: Lên kế hoạch du lịch
   - `hotel_search`: Tìm khách sạn
   - `flight_search`: Tìm chuyến bay
   - `default`: Các câu hỏi khác

2. **Context Management**: Quản lý lịch sử hội thoại

**Code Example:**

```typescript
export const sendMessage = async (req: Request, res: Response) => {
  const { message, language = 'en', context = [] } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  // Build conversation history
  const messages: ChatMessage[] = [];

  // Add previous messages from context
  if (context && Array.isArray(context)) {
    context.forEach((msg: any) => {
      if (msg.sender === 'user') {
        messages.push({ role: 'user', content: msg.content });
      } else if (msg.sender === 'assistant') {
        messages.push({ role: 'assistant', content: msg.content });
      }
    });
  }

  // Add current message
  messages.push({ role: 'user', content: message });

  // Generate AI response
  const response = await azureAIService.generateChatResponse(messages, language);

  res.json(response);
};
```

#### C. Azure AI Service (`azure-ai.service.ts`)

**Responsibilities:**

- Gọi GitHub Models API
- Quản lý caching
- Generate suggestions
- Classify response types

**Key Features:**

1. **Response Caching**:

```typescript
private cache: Map<string, { response: ChatCompletionResponse; timestamp: number }>;
private readonly CACHE_TTL = 300000; // 5 minutes

private getCacheKey(messages: ChatMessage[], language: string): string {
  const lastMessage = messages[messages.length - 1]?.content || '';
  return `${lastMessage.toLowerCase().trim()}_${language}`;
}

private getCachedResponse(cacheKey: string): ChatCompletionResponse | null {
  const cached = this.cache.get(cacheKey);
  if (cached && (Date.now() - cached.timestamp) < this.CACHE_TTL) {
    return cached.response;
  }
  return null;
}
```

2. **AI API Call**:

```typescript
async generateChatResponse(
  messages: ChatMessage[],
  language: string = 'en'
): Promise<ChatCompletionResponse> {
  // Check cache first
  const cacheKey = this.getCacheKey(messages, language);
  const cachedResponse = this.getCachedResponse(cacheKey);
  if (cachedResponse) return cachedResponse;

  // System message
  const systemMessage: ChatMessage = {
    role: 'system',
    content: language === 'vi'
      ? `Bạn là trợ lý đại lý du lịch AI cho StarByte Travel. Hãy trả lời ngắn gọn, thân thiện bằng tiếng Việt.`
      : `You are an AI travel assistant for StarByte Travel. Keep responses concise and friendly.`
  };

  const fullMessages = [systemMessage, ...messages];

  // Call GitHub Models API
  const response = await axios.post('https://models.github.ai/inference/chat/completions', {
    model: this.modelName,
    messages: fullMessages,
    temperature: 0.3,
    max_tokens: 500,
    stream: false
  }, {
    headers: {
      'Authorization': `Bearer ${this.token}`,
      'Content-Type': 'application/json'
    },
    timeout: 15000
  });

  const content = response.data.choices?.[0]?.message?.content || '';

  // Classify and generate suggestions
  const responseType = this.classifyResponseType(content);
  const suggestions = this.generateSuggestions(content, language);

  const result = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    content,
    type: responseType,
    suggestions
  };

  // Cache result
  this.setCachedResponse(cacheKey, result);

  return result;
}
```

3. **Response Classification**:

```typescript
private classifyResponseType(content: string): 'text' | 'trip_suggestion' | 'booking_info' | 'error' {
  const lowerContent = content.toLowerCase();

  if (lowerContent.includes('itinerary') || lowerContent.includes('lịch trình')) {
    return 'trip_suggestion';
  }

  if (lowerContent.includes('booking') || lowerContent.includes('đặt chỗ')) {
    return 'booking_info';
  }

  return 'text';
}
```

4. **Suggestions Generator**:

```typescript
private generateSuggestions(content: string, language: string): string[] {
  const suggestions: string[] = [];
  const lowerContent = content.toLowerCase();

  if (language === 'vi') {
    if (lowerContent.includes('du lịch')) {
      suggestions.push('Tôi muốn xem gợi ý điểm đến');
      suggestions.push('Hãy giúp tôi lập kế hoạch chi tiết');
      suggestions.push('Ngân sách khoảng bao nhiêu?');
    }

    if (lowerContent.includes('máy bay')) {
      suggestions.push('Tìm vé máy bay giá rẻ');
      suggestions.push('Kiểm tra lịch bay');
    }
  }

  return suggestions.slice(0, 3);
}
```

### 3. Environment Configuration

**`.env` file:**

```bash
# GitHub Models API Configuration
GITHUB_TOKEN=github_pat_xxxxxxxxxxxxx
ENDPOINT=https://models.github.ai/inference
MODEL_NAME=openai/gpt-4o-mini

# Service Configuration
PORT=3005
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

---

## 💻 Frontend - Chat UI Integration

### 1. Frontend Architecture

#### File Structure

```
apps/web/src/
├── pages/
│   └── FullScreenChatPage.tsx       # Chat page container
├── components/
│   └── ChatPageContent.tsx          # Chat UI implementation
├── services/
│   ├── azure-ai.service.ts          # API client
│   └── chat.service.ts              # Chat service wrapper
└── styles/
    └── travel-chat.css              # Chat styling
```

### 2. Core Components

#### A. Chat Service (`azure-ai.service.ts`)

**API Client Implementation:**

```typescript
import axios from 'axios';

const AI_SERVICE_URL = import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:3005';

const api = axios.create({
  baseURL: AI_SERVICE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

export interface ChatMessage {
  content: string;
  sender: 'user' | 'assistant';
  type?: string;
  data?: any;
  suggestions?: string[];
}

export interface ChatResponse {
  id: string;
  content: string;
  type: 'text' | 'trip_suggestion' | 'booking_info' | 'error';
  data?: any;
  suggestions?: string[];
}

export class AzureAIService {
  async sendMessage(message: string, language: string = 'en', context: ChatMessage[] = []): Promise<ChatResponse> {
    try {
      const response = await api.post('/api/v1/chat/send', {
        message,
        language,
        context,
      });

      return response.data;
    } catch (error) {
      console.error('Error sending message:', error);

      return {
        id: Date.now().toString(),
        content:
          language === 'vi'
            ? 'Xin lỗi, tôi đang gặp sự cố kỹ thuật.'
            : "Sorry, I'm experiencing technical difficulties.",
        type: 'error',
      };
    }
  }

  async executeQuickAction(actionId: string, data?: any, language: string = 'en'): Promise<ChatResponse> {
    const response = await api.post('/api/v1/chat/quick-actions/execute', {
      actionId,
      data,
      language,
    });

    return response.data;
  }

  async getQuickActions(language: string = 'en') {
    const response = await api.get('/api/v1/chat/quick-actions', {
      params: { language },
    });

    return response.data;
  }

  async checkHealth() {
    const response = await api.get('/health');
    return response.data;
  }
}

export const azureAIService = new AzureAIService();
```

#### B. Chat UI Component (`ChatPageContent.tsx`)

**Key Implementation:**

```typescript
import React, { useState, useRef, useEffect } from 'react';
import { Input, Button, Avatar, Spin } from 'antd';
import { SendOutlined, RobotOutlined, UserOutlined } from '@ant-design/icons';
import { chatService } from '../services/chat.service';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
}

export const ChatPageContent: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      content: 'Xin chào! 👋 Tôi là trợ lý du lịch AI...',
      sender: 'assistant',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || loading) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue.trim(),
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setLoading(true);

    try {
      // Call AI service
      const response = await chatService.sendMessage({
        message: userMessage.content,
        language: 'vi',
        context: {
          conversationHistory: messages.map(msg => ({
            content: msg.content,
            sender: msg.sender,
            id: msg.id,
            timestamp: msg.timestamp,
            type: 'text'
          }))
        }
      });

      // Add assistant message
      const assistantMessage: Message = {
        id: response.id,
        content: response.content,
        sender: 'assistant',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Failed to send message:', error);

      // Add error message
      const errorMessage: Message = {
        id: 'error-' + Date.now(),
        content: 'Xin lỗi, tôi gặp sự cố kỹ thuật.',
        sender: 'assistant',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-container">
      <div className="messages-container">
        {messages.map((msg) => (
          <div key={msg.id} className={`message message-${msg.sender}`}>
            <Avatar
              icon={msg.sender === 'user' ? <UserOutlined /> : <RobotOutlined />}
              className="message-avatar"
            />
            <div className="message-content">
              <div className="message-text">{msg.content}</div>
              <div className="message-time">
                {msg.timestamp.toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="message message-assistant">
            <Avatar icon={<RobotOutlined />} />
            <Spin size="small" />
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="input-container">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onPressEnter={handleSendMessage}
          placeholder="Nhập tin nhắn..."
          disabled={loading}
        />
        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={handleSendMessage}
          loading={loading}
        >
          Gửi
        </Button>
      </div>
    </div>
  );
};
```

### 3. Environment Configuration

**`.env` file for Frontend:**

```bash
VITE_AI_SERVICE_URL=http://localhost:3005
VITE_API_URL=http://localhost:3000
```

---

## 📡 API Endpoints và Contracts

### 1. Chat Endpoints

#### POST `/api/v1/chat/send`

**Description**: Gửi tin nhắn và nhận phản hồi từ AI

**Request:**

```typescript
{
  message: string;          // Tin nhắn từ user
  language: 'vi' | 'en';   // Ngôn ngữ
  context?: Array<{         // Lịch sử hội thoại (optional)
    content: string;
    sender: 'user' | 'assistant';
    id: string;
    timestamp: Date;
    type: string;
  }>;
}
```

**Response:**

```typescript
{
  id: string;                                    // Unique message ID
  content: string;                               // Nội dung phản hồi
  type: 'text' | 'trip_suggestion' | 'booking_info' | 'error';
  data?: any;                                    // Dữ liệu bổ sung (nếu có)
  suggestions?: string[];                        // Gợi ý câu hỏi tiếp theo
}
```

**Example:**

```bash
curl -X POST http://localhost:3005/api/v1/chat/send \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Tôi muốn đi du lịch Đà Nẵng",
    "language": "vi",
    "context": []
  }'
```

#### GET `/api/v1/chat/quick-actions`

**Description**: Lấy danh sách quick actions

**Query Parameters:**

- `language`: 'vi' | 'en' (default: 'en')

**Response:**

```typescript
Array<{
  id: string;
  label: string;
  action: string;
}>;
```

**Example:**

```bash
curl http://localhost:3005/api/v1/chat/quick-actions?language=vi
```

#### POST `/api/v1/chat/quick-actions/execute`

**Description**: Thực thi một quick action

**Request:**

```typescript
{
  actionId: string;        // ID của action
  data?: any;             // Dữ liệu bổ sung
  language: 'vi' | 'en';  // Ngôn ngữ
}
```

**Response:** Giống như `/api/v1/chat/send`

**Example:**

```bash
curl -X POST http://localhost:3005/api/v1/chat/quick-actions/execute \
  -H "Content-Type: application/json" \
  -d '{
    "actionId": "plan-trip",
    "data": { "destination": "Đà Nẵng" },
    "language": "vi"
  }'
```

#### GET `/health`

**Description**: Health check endpoint

**Response:**

```typescript
{
  status: 'OK';
  service: 'AI Service';
  timestamp: string;
}
```

---

## 🔄 Flow Chart và Data Flow

### 1. Message Flow

```
User Input
    │
    ▼
┌─────────────────────────┐
│  ChatPageContent        │
│  - Capture input        │
│  - Create user message  │
│  - Update local state   │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  azure-ai.service.ts    │
│  - Build request        │
│  - Add context          │
│  - HTTP POST            │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  AI Service Backend     │
│  - Validate request     │
│  - Check cache          │
│  - Build messages       │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  Azure AI Service       │
│  - Add system message   │
│  - Call GitHub API      │
│  - Process response     │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  GitHub Models API      │
│  - GPT-4o-mini          │
│  - Generate response    │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  Response Processing    │
│  - Classify type        │
│  - Generate suggestions │
│  - Cache result         │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  Frontend Update        │
│  - Add assistant msg    │
│  - Show suggestions     │
│  - Scroll to bottom     │
└─────────────────────────┘
```

### 2. Context Management Flow

```
Message 1 (User)    → Added to context
    ↓
Message 1 (AI)      → Added to context
    ↓
Message 2 (User)    → Context: [User1, AI1, User2]
    ↓
Message 2 (AI)      → Context: [User1, AI1, User2, AI2]
    ↓
Message 3 (User)    → Full context sent to API
```

### 3. Caching Strategy

```
Request comes in
    │
    ▼
Generate cache key: "message_language"
    │
    ▼
Check cache
    │
    ├─ Hit? → Return cached response
    │
    └─ Miss? → Call API
                  │
                  ▼
              Cache result (5 min TTL)
                  │
                  ▼
              Return response
```

---

## 🎯 Best Practices

### 1. Performance Optimization

**Caching Strategy:**

```typescript
// Cache common queries for 5 minutes
private readonly CACHE_TTL = 300000;

// Limit cache size
if (this.cache.size > 100) {
  // Clean old entries
  const now = Date.now();
  for (const [key, value] of this.cache.entries()) {
    if (now - value.timestamp > this.CACHE_TTL) {
      this.cache.delete(key);
    }
  }
}
```

**Request Optimization:**

```typescript
// Reduce max_tokens for faster responses
max_tokens: 500,

// Lower temperature for more focused answers
temperature: 0.3,

// Set reasonable timeout
timeout: 15000  // 15 seconds
```

### 2. Error Handling

**Backend:**

```typescript
try {
  const response = await axios.post(endpoint, data);
  return response.data;
} catch (error) {
  console.error('AI Service Error:', error);

  // Return user-friendly fallback
  return {
    id: Date.now().toString(),
    content: language === 'vi' ? 'Xin lỗi, tôi đang gặp sự cố kỹ thuật.' : 'Sorry, technical difficulties.',
    type: 'error',
  };
}
```

**Frontend:**

```typescript
try {
  const response = await chatService.sendMessage(request);
  setMessages((prev) => [...prev, assistantMessage]);
} catch (error) {
  console.error('Failed to send message:', error);
  message.error('Không thể gửi tin nhắn. Vui lòng thử lại.');

  // Add error message to chat
  setMessages((prev) => [...prev, errorMessage]);
}
```

### 3. Security Best Practices

**API Key Protection:**

```typescript
// Never expose API keys in frontend
// Use environment variables
const token = process.env.GITHUB_TOKEN;

// Validate on backend
if (!token) {
  throw new Error('GITHUB_TOKEN is required');
}
```

**CORS Configuration:**

```typescript
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
```

**Input Validation:**

```typescript
// Validate message
if (!message || typeof message !== 'string') {
  return res.status(400).json({ error: 'Invalid message' });
}

// Limit message length
if (message.length > 2000) {
  return res.status(400).json({ error: 'Message too long' });
}
```

### 4. Context Management

**Limit Context Size:**

```typescript
// Keep last 10 messages only
const recentContext = context.slice(-10);

// Or limit by tokens (approximate)
const MAX_CONTEXT_CHARS = 4000;
let totalChars = 0;
const limitedContext = [];

for (let i = context.length - 1; i >= 0; i--) {
  const msgLength = context[i].content.length;
  if (totalChars + msgLength > MAX_CONTEXT_CHARS) break;

  limitedContext.unshift(context[i]);
  totalChars += msgLength;
}
```

### 5. User Experience

**Loading States:**

```typescript
const [loading, setLoading] = useState(false);

// Show loading indicator
{loading && (
  <div className="message message-assistant">
    <Spin size="small" />
    <span>Đang suy nghĩ...</span>
  </div>
)}
```

**Auto-scroll:**

```typescript
const messagesEndRef = useRef<HTMLDivElement>(null);

useEffect(() => {
  messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
}, [messages]);
```

**Typing Indicator:**

```typescript
// Show "typing..." animation while waiting for response
<div className="typing-indicator">
  <span></span>
  <span></span>
  <span></span>
</div>
```

---

## 🔧 Troubleshooting

### Common Issues

#### 1. CORS Errors

**Problem:** Frontend không gọi được API

```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution:**

```typescript
// Backend - Thêm CORS middleware
app.use(
  cors({
    origin: 'http://localhost:3001', // Frontend URL
    credentials: true,
  })
);
```

#### 2. API Timeout

**Problem:** Request mất quá lâu

```
Error: timeout of 15000ms exceeded
```

**Solution:**

```typescript
// Tăng timeout
axios.create({
  timeout: 30000  // 30 seconds
});

// Hoặc optimize API call
{
  temperature: 0.3,     // Faster generation
  max_tokens: 300,      // Shorter responses
}
```

#### 3. Rate Limiting

**Problem:** Quá nhiều requests

```
429 Too Many Requests
```

**Solution:**

```typescript
// Implement request throttling
import { throttle } from 'lodash';

const throttledSend = throttle(sendMessage, 1000, {
  leading: true,
  trailing: false,
});
```

#### 4. Invalid API Key

**Problem:** Authentication failed

```
401 Unauthorized
```

**Solution:**

```bash
# Kiểm tra .env file
GITHUB_TOKEN=github_pat_xxxxxxxxxxxxx

# Verify token còn valid
curl -H "Authorization: Bearer YOUR_TOKEN" \
  https://api.github.com/user
```

#### 5. Context Too Long

**Problem:** Payload quá lớn

```
413 Payload Too Large
```

**Solution:**

```typescript
// Limit context size
const limitedContext = context.slice(-10); // Last 10 messages only

// Or implement sliding window
const MAX_CONTEXT_LENGTH = 5000;
```

---

## 📊 Monitoring và Logging

### Backend Logging

```typescript
// Request logging
app.use(morgan('combined'));

// Custom logging
console.log('Generating chat response for:', messages[messages.length - 1]?.content?.substring(0, 100));

// Error logging
console.error('Azure AI Service Error:', {
  error: error.message,
  stack: error.stack,
  timestamp: new Date().toISOString(),
});
```

### Frontend Logging

```typescript
// API call logging
console.log('Sending request:', request);
console.log('Received response:', response);

// Performance monitoring
const startTime = performance.now();
await chatService.sendMessage(request);
const endTime = performance.now();
console.log(`Response time: ${endTime - startTime}ms`);
```

---

## 🚀 Deployment Checklist

### Backend (AI Service)

- [ ] Set production environment variables
- [ ] Enable HTTPS
- [ ] Configure rate limiting
- [ ] Setup monitoring and alerts
- [ ] Enable request logging
- [ ] Implement API key rotation
- [ ] Setup CDN for static assets
- [ ] Configure auto-scaling

### Frontend

- [ ] Update API endpoints to production
- [ ] Enable production build optimizations
- [ ] Configure CDN
- [ ] Setup error tracking (e.g., Sentry)
- [ ] Implement analytics
- [ ] Enable service worker for offline support
- [ ] Optimize bundle size

---

## 📚 Additional Resources

### Documentation

- [GitHub Models API Docs](https://github.com/marketplace/models)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)
- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)

### Tools

- **Testing**: Postman, Insomnia
- **Monitoring**: Datadog, New Relic
- **Logging**: Winston, Pino
- **Error Tracking**: Sentry

---

## 📝 Changelog

### Version 1.0.0 (Current)

- ✅ Basic chat functionality
- ✅ Multi-language support (Vietnamese + English)
- ✅ Intent classification
- ✅ Response caching
- ✅ Quick actions
- ✅ Context management
- ✅ Suggestions generation

### Future Enhancements

- [ ] Streaming responses (Server-Sent Events)
- [ ] Voice input/output
- [ ] File upload support
- [ ] Multi-modal responses (images, maps)
- [ ] Advanced analytics
- [ ] A/B testing framework
- [ ] Redis caching layer
- [ ] WebSocket support

---

## 💡 Integration Tips

### 1. Integrating into Existing System

**Step 1: Add AI Service**

```bash
# Copy ai-service folder to your services/
cp -r services/ai-service your-project/services/

# Install dependencies
cd your-project/services/ai-service
npm install
```

**Step 2: Configure Environment**

```bash
# Create .env file
GITHUB_TOKEN=your_token_here
ENDPOINT=https://models.github.ai/inference
MODEL_NAME=openai/gpt-4o-mini
PORT=3005
```

**Step 3: Start Service**

```bash
npm run dev
```

**Step 4: Add Frontend Component**

```tsx
import { ChatPageContent } from './components/ChatPageContent';

// In your app
<Route path="/chat" element={<ChatPageContent />} />;
```

### 2. Customizing for Your Use Case

**A. Custom System Prompts:**

```typescript
const systemMessage = {
  role: 'system',
  content: `You are an AI assistant for [YOUR COMPANY].
    You help users with [YOUR SPECIFIC USE CASE].
    Keep responses [YOUR TONE: professional/casual/friendly].`,
};
```

**B. Custom Intent Classification:**

```typescript
export const classifyIntent = (text: string) => {
  const lowerText = text.toLowerCase();

  // Add your custom intents
  if (lowerText.includes('your_keyword')) {
    return 'your_custom_intent';
  }

  return 'default';
};
```

**C. Custom Quick Actions:**

```typescript
const quickActions = [
  {
    id: 'custom-action-1',
    label: 'Your Custom Action',
    action: 'YOUR_ACTION',
  },
  // Add more...
];
```

### 3. Adapting to Different AI Providers

**OpenAI:**

```typescript
const response = await axios.post(
  'https://api.openai.com/v1/chat/completions',
  {
    model: 'gpt-4',
    messages: fullMessages,
  },
  {
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
  }
);
```

**Anthropic Claude:**

```typescript
const response = await axios.post(
  'https://api.anthropic.com/v1/messages',
  {
    model: 'claude-3-sonnet-20240229',
    messages: fullMessages,
  },
  {
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json',
    },
  }
);
```

**Azure OpenAI:**

```typescript
const response = await axios.post(
  `${process.env.AZURE_ENDPOINT}/openai/deployments/${process.env.DEPLOYMENT_NAME}/chat/completions?api-version=2023-05-15`,
  {
    messages: fullMessages,
  },
  {
    headers: {
      'api-key': process.env.AZURE_API_KEY,
      'Content-Type': 'application/json',
    },
  }
);
```

---

## 🎓 Learning Path

### For AI Reading (LLM Context)

Để AI hiểu và tích hợp chatbot, cần nắm:

1. **Architecture**: Microservices pattern với AI service tách biệt
2. **API Contract**: REST API với endpoint `/api/v1/chat/send`
3. **Data Flow**: User → Frontend → AI Service → LLM → Response
4. **Context Management**: Conversation history tracking
5. **Caching Strategy**: In-memory cache với TTL 5 phút
6. **Error Handling**: Graceful fallback cho tất cả error cases
7. **Security**: CORS, API key protection, input validation

### Key Files to Read

1. `services/ai-service/src/services/azure-ai.service.ts` - Core AI logic
2. `services/ai-service/src/controllers/chat.controller.ts` - API handlers
3. `apps/web/src/services/azure-ai.service.ts` - Frontend client
4. `apps/web/src/components/ChatPageContent.tsx` - UI implementation

### Integration Checklist

- [ ] Hiểu request/response format
- [ ] Setup environment variables
- [ ] Configure CORS cho domain của bạn
- [ ] Implement error handling
- [ ] Add loading states trong UI
- [ ] Setup conversation context tracking
- [ ] Implement caching (optional nhưng khuyến nghị)
- [ ] Add monitoring và logging

---

**Document Version**: 1.0.0  
**Last Updated**: November 29, 2025  
**Author**: StarByte Travel Development Team  
**License**: Internal Use Only
