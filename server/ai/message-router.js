/**
 * Message Router - Route incoming Zalo messages to AI or Human
 */

import { aiServiceClient } from './ai-service-client.js';

class MessageRouter {
  constructor() {
    this.aiEnabled = process.env.AI_ENABLED === 'true';
    this.autoReplyEnabled = process.env.AI_AUTO_REPLY === 'true';
    
    // Store conversation history per user (in-memory, limited size)
    this.conversationHistories = new Map();
    this.MAX_HISTORY = 10; // Keep last 10 messages
    
    console.log(`🤖 AI Auto-Reply: ${this.autoReplyEnabled ? 'ENABLED' : 'DISABLED'}`);
  }

  /**
   * Get conversation history for a user
   */
  getConversationHistory(userId) {
    if (!this.conversationHistories.has(userId)) {
      this.conversationHistories.set(userId, []);
    }
    return this.conversationHistories.get(userId);
  }

  /**
   * Add message to conversation history
   */
  addToHistory(userId, sender, content) {
    const history = this.getConversationHistory(userId);
    
    history.push({
      sender,
      content,
      timestamp: new Date().toISOString()
    });

    // Keep only last N messages
    if (history.length > this.MAX_HISTORY) {
      history.shift();
    }
  }

  /**
   * Clear conversation history for a user
   */
  clearHistory(userId) {
    this.conversationHistories.delete(userId);
  }

  /**
   * Process incoming message and decide action
   */
  async processMessage(message, accountId, conversationId, context = {}) {
    try {
      // If AI not enabled, always manual
      if (!this.aiEnabled || !this.autoReplyEnabled) {
        return {
          action: 'manual',
          aiResponse: null
        };
      }

      // Build user ID (for history tracking)
      const userId = `${accountId}_${conversationId}`;

      // Add user message to history
      this.addToHistory(userId, 'user', message);

      // Log if image is present
      if (context.imageUrl) {
        console.log(`[${conversationId}] 🖼️ Message includes image: ${context.imageUrl}`);
      }

      // Classify intent
      console.log(`[${conversationId}] 🔍 Classifying message: "${message.substring(0, 50)}..."`);
      const classification = await aiServiceClient.classifyIntent(message);
      
      console.log(`[${conversationId}] 🎯 Intent: ${classification.intent}, Mode: ${classification.mode}`);

      // If manual only, return early
      if (classification.mode === 'manual') {
        return {
          action: 'manual',
          intent: classification.intent,
          aiResponse: null
        };
      }

      // Generate AI response
      if (classification.shouldAutoReply) {
        console.log(`[${conversationId}] 🤖 Generating AI response...`);
        
        const conversationHistory = this.getConversationHistory(userId);
        const aiResponse = await aiServiceClient.generateResponse(
          message,
          conversationHistory,
          {
            accountId,
            conversationId,
            ...context // Include imageUrl if present
          }
        );

        if (aiResponse) {
          // Add AI response to history
          this.addToHistory(userId, 'assistant', aiResponse.content);

          return {
            action: 'auto',
            intent: classification.intent,
            role: aiResponse.role,
            aiResponse: aiResponse
          };
        }
      }

      // If AI mode is 'suggest', generate suggestion but don't auto-send
      if (classification.mode === 'suggest') {
        console.log(`[${conversationId}] 💡 Generating AI suggestion...`);
        
        const conversationHistory = this.getConversationHistory(userId);
        const aiResponse = await aiServiceClient.generateResponse(
          message,
          conversationHistory,
          {
            accountId,
            conversationId,
            ...context // Include imageUrl if present
          }
        );

        if (aiResponse) {
          return {
            action: 'suggest',
            intent: classification.intent,
            role: aiResponse.role,
            aiResponse: aiResponse
          };
        }
      }

      // Fallback to manual
      return {
        action: 'manual',
        intent: classification.intent,
        aiResponse: null
      };

    } catch (error) {
      console.error('❌ Message Router Error:', error);
      
      return {
        action: 'manual',
        aiResponse: null,
        error: error.message
      };
    }
  }

  /**
   * Clear all conversation histories (cleanup)
   */
  clearAllHistories() {
    this.conversationHistories.clear();
    console.log('🗑️  Cleared all conversation histories');
  }
}

export const messageRouter = new MessageRouter();
