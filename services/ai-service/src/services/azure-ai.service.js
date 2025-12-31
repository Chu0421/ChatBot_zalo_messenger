/**
 * Azure AI Service - GitHub Models API Integration
 */

import axios from 'axios';
import { INTENTS, INTENT_KEYWORDS, INTENT_TO_ROLE } from '../config/intents.config.js';
import { getSalesPromptWithContext } from '../prompts/sales-prompt.js';
import { getMarketingPromptWithContext } from '../prompts/marketing-prompt.js';
import { getSupportPromptWithContext } from '../prompts/support-prompt.js';
import { FAQS, POLICIES } from '../config/products.config.js';
import * as productsService from './products.service.js';
import { productSearchTools, executeFunctionCall, formatFunctionResult } from './ai-function-tools.js';

class AzureAIService {
  constructor() {
    // Cache for responses (5 minutes TTL)
    this.cache = new Map();
    this.CACHE_TTL = 300000; // 5 minutes
  }
  
  // Get config lazily when needed (after dotenv loads)
  getConfig() {
    if (!this._configLoaded) {
      this.token = process.env.GITHUB_TOKEN;
      this.endpoint = process.env.ENDPOINT || 'https://models.inference.ai.azure.com';
      this.modelName = process.env.MODEL_NAME || 'gpt-4o-mini';
      
      if (!this.token) {
        console.warn('⚠️  GITHUB_TOKEN not found in environment variables');
      } else {
        console.log('🔑 Token loaded - length:', this.token?.length, 'first 20:', this.token?.substring(0, 20));
      }
      this._configLoaded = true;
    }
    return { token: this.token, endpoint: this.endpoint, modelName: this.modelName };
  }

  /**
   * Classify intent from user message
   */
  classifyIntent(message) {
    const lowerMessage = message.toLowerCase();
    
    // Check each intent's keywords
    for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
      for (const keyword of keywords) {
        if (lowerMessage.includes(keyword)) {
          return intent;
        }
      }
    }
    
    return INTENTS.UNKNOWN;
  }

  /**
   * Get appropriate system prompt based on role
   */
  async getSystemPrompt(role, context = {}) {
    try {
      const activePromotions = await productsService.getActivePromotions();
      
      switch (role) {
        case 'sales': {
          // Get products from database
          const products = await productsService.getAllProducts();
          return getSalesPromptWithContext(products, activePromotions);
        }
        
        case 'marketing': {
          return getMarketingPromptWithContext(activePromotions, context.customerHistory || {});
        }
        
        case 'support': {
          return getSupportPromptWithContext(FAQS, POLICIES);
        }
        
        default: {
          const products = await productsService.getAllProducts();
          return getSalesPromptWithContext(products, activePromotions);
        }
      }
    } catch (error) {
      console.error('❌ Failed to get system prompt:', error.message);
      // Fallback to support prompt (no database needed)
      return getSupportPromptWithContext(FAQS, POLICIES);
    }
  }

  /**
   * Build conversation messages for AI
   */
  async buildMessages(userMessage, conversationHistory = [], role = 'sales', context = {}) {
    const messages = [];
    
    // System message
    const systemPrompt = await this.getSystemPrompt(role, context);
    messages.push({
      role: 'system',
      content: systemPrompt
    });
    
    // Add conversation history (last 10 messages only)
    const recentHistory = conversationHistory.slice(-10);
    for (const msg of recentHistory) {
      if (msg.sender === 'user') {
        messages.push({ role: 'user', content: msg.content });
      } else if (msg.sender === 'assistant' || msg.sender === 'ai') {
        messages.push({ role: 'assistant', content: msg.content });
      }
    }
    
    // Current message - check if has image
    const imageUrl = context.imageUrl;
    if (imageUrl) {
      // Vision message with image
      messages.push({ 
        role: 'user', 
        content: [
          {
            type: 'text',
            text: userMessage || 'Hãy phân tích hình ảnh này và trả lời câu hỏi của khách hàng.'
          },
          {
            type: 'image_url',
            image_url: {
              url: imageUrl
            }
          }
        ]
      });
      console.log('🖼️ Vision mode: Analyzing image', imageUrl.substring(0, 50) + '...');
    } else {
      // Text-only message
      messages.push({ role: 'user', content: userMessage });
    }
    
    return messages;
  }

  /**
   * Generate cache key
   */
  getCacheKey(messages, role) {
    const lastMessage = messages[messages.length - 1]?.content || '';
    return `${lastMessage.toLowerCase().trim()}_${role}`;
  }

  /**
   * Get cached response
   */
  getCachedResponse(cacheKey) {
    const cached = this.cache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < this.CACHE_TTL) {
      console.log('✅ Cache hit:', cacheKey);
      return cached.response;
    }
    return null;
  }

  /**
   * Set cached response
   */
  setCachedResponse(cacheKey, response) {
    this.cache.set(cacheKey, {
      response,
      timestamp: Date.now()
    });
    
    // Clean old cache entries if too many
    if (this.cache.size > 100) {
      const now = Date.now();
      for (const [key, value] of this.cache.entries()) {
        if (now - value.timestamp > this.CACHE_TTL) {
          this.cache.delete(key);
        }
      }
    }
  }

  /**
   * Generate suggestions based on response
   */
  generateSuggestions(content, intent) {
    const suggestions = [];
    
    if (intent === INTENTS.PRODUCT_INQUIRY) {
      suggestions.push('Tôi muốn xem thêm sản phẩm khác');
      suggestions.push('Giá bao nhiêu?');
      suggestions.push('Còn hàng không?');
    } else if (intent === INTENTS.PRICE_INQUIRY) {
      suggestions.push('Có khuyến mãi không?');
      suggestions.push('Mua ngay');
      suggestions.push('So sánh với sản phẩm khác');
    } else if (intent === INTENTS.GREETING) {
      suggestions.push('Tôi muốn mua điện thoại');
      suggestions.push('Có khuyến mãi gì không?');
      suggestions.push('Tư vấn laptop cho mình');
    }
    
    return suggestions.slice(0, 3);
  }

  /**
   * Main method: Generate AI response
   */
  async generateChatResponse(userMessage, conversationHistory = [], context = {}) {
    try {
      // 0. Load config (lazy loading after dotenv)
      const config = this.getConfig();
      
      // 1. Classify intent
      const intent = this.classifyIntent(userMessage);
      console.log('🎯 Intent:', intent);
      
      // 2. Determine role
      const role = INTENT_TO_ROLE[intent] || 'sales';
      console.log('👤 Role:', role);
      
      // 3. Build messages
      const messages = await this.buildMessages(userMessage, conversationHistory, role, context);
      
      // 4. Check cache
      const cacheKey = this.getCacheKey(messages, role);
      const cachedResponse = this.getCachedResponse(cacheKey);
      if (cachedResponse) {
        return cachedResponse;
      }
      
      // 5. Call GitHub Models API with Function Calling
      console.log('🤖 Calling AI API...');
      console.log('📝 Messages count:', messages.length);
      console.log('📝 System prompt length:', messages[0]?.content?.length || 0);
      console.log('📝 User message:', userMessage.substring(0, 100));
      
      let response = await axios.post(
        `${config.endpoint}/chat/completions`,
        {
          model: config.modelName,
          messages: messages,
          temperature: 0.3,
          max_tokens: 500,
          top_p: 0.9,
          tools: productSearchTools.map(tool => ({ type: 'function', function: tool })),
          tool_choice: 'auto'
        },
        {
          headers: {
            'Authorization': `Bearer ${config.token}`,
            'Content-Type': 'application/json'
          },
          timeout: 15000
        }
      );
      
      let aiMessage = response.data.choices?.[0]?.message;
      
      // 5.1. Handle function calls if AI wants to use them
      if (aiMessage?.tool_calls && aiMessage.tool_calls.length > 0) {
        console.log('🔧 AI wants to call functions:', aiMessage.tool_calls.map(tc => tc.function.name).join(', '));
        
        // Add AI's function call request to messages
        messages.push(aiMessage);
        
        // Execute each function call
        for (const toolCall of aiMessage.tool_calls) {
          const functionName = toolCall.function.name;
          const functionArgs = JSON.parse(toolCall.function.arguments);
          
          console.log(`🔧 Executing function: ${functionName}`, functionArgs);
          
          // Execute the function
          const functionResult = await executeFunctionCall(functionName, functionArgs);
          const formattedResult = formatFunctionResult(functionResult);
          
          console.log(`✅ Function result:`, formattedResult.substring(0, 200));
          
          // Add function result to messages
          messages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: formattedResult
          });
        }
        
        // Call AI again with function results
        console.log('🤖 Calling AI API again with function results...');
        response = await axios.post(
          `${config.endpoint}/chat/completions`,
          {
            model: config.modelName,
            messages: messages,
            temperature: 0.3,
            max_tokens: 500,
            top_p: 0.9
          },
          {
            headers: {
              'Authorization': `Bearer ${config.token}`,
              'Content-Type': 'application/json'
            },
            timeout: 15000
          }
        );
        
        aiMessage = response.data.choices?.[0]?.message;
      }
      
      const aiContent = aiMessage?.content || 'Xin lỗi, em không hiểu câu hỏi của anh/chị.';
      
      // 6. Build result
      const result = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        content: aiContent.trim(),
        intent: intent,
        role: role,
        suggestions: this.generateSuggestions(aiContent, intent),
        timestamp: new Date().toISOString()
      };
      
      // 7. Cache result
      this.setCachedResponse(cacheKey, result);
      
      console.log('✅ AI Response generated');
      return result;
      
    } catch (error) {
      console.error('❌ AI Service Error:', error.message);
      console.error('📋 Error stack:', error.stack);
      if (error.response) {
        console.error('📋 Response status:', error.response.status);
        console.error('📋 Response data:', JSON.stringify(error.response.data, null, 2));
      } else if (error.request) {
        console.error('📋 No response received from API');
      } else {
        console.error('📋 Error details:', error);
      }
      
      // Force output
      process.stderr.write(`\n=== FULL ERROR ===\n${JSON.stringify({
        message: error.message,
        status: error.response?.status,
        data: error.response?.data
      }, null, 2)}\n==================\n`);
      
      
      // Fallback response
      return {
        id: Date.now().toString(),
        content: 'Xin lỗi anh/chị, em đang gặp sự cố kỹ thuật. Anh/chị vui lòng thử lại sau giây lát ạ! 🙏',
        intent: INTENTS.UNKNOWN,
        role: 'sales',
        suggestions: ['Thử lại', 'Nói chuyện với nhân viên'],
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Health check
   */
  async checkHealth() {
    try {
      const config = this.getConfig();
      
      if (!config.token) {
        return {
          status: 'unhealthy',
          message: 'Missing GITHUB_TOKEN'
        };
      }
      
      return {
        status: 'healthy',
        model: config.modelName,
        endpoint: this.endpoint,
        cacheSize: this.cache.size
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message
      };
    }
  }
}

export const azureAIService = new AzureAIService();
