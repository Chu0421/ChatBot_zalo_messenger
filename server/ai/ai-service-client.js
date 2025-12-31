/**
 * AI Service Client - Call AI service from Zalo backend
 */

import axios from 'axios';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:3005';

class AIServiceClient {
  constructor() {
    this.baseURL = AI_SERVICE_URL;
    
    // Debug: Log environment variable
    console.log('🔍 Debug AI_ENABLED:', process.env.AI_ENABLED, 'Type:', typeof process.env.AI_ENABLED);
    
    this.enabled = process.env.AI_ENABLED === 'true';
    
    if (!this.enabled) {
      console.log('⚠️  AI Service is DISABLED (set AI_ENABLED=true to enable)');
    } else {
      console.log(`✅ AI Service enabled: ${this.baseURL}`);
    }
  }

  /**
   * Generate AI response for a message
   */
  async generateResponse(message, conversationHistory = [], context = {}) {
    if (!this.enabled) {
      return null;
    }

    try {
      const response = await axios.post(
        `${this.baseURL}/api/v1/chat/send`,
        {
          message,
          conversationHistory,
          context
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 15000
        }
      );

      if (response.data.success) {
        return response.data.data;
      }

      return null;
    } catch (error) {
      console.error('❌ AI Service Error:', error.message);
      return null;
    }
  }

  /**
   * Classify message intent
   */
  async classifyIntent(message) {
    if (!this.enabled) {
      return {
        intent: 'unknown',
        mode: 'manual',
        shouldAutoReply: false
      };
    }

    try {
      const response = await axios.post(
        `${this.baseURL}/api/v1/chat/classify`,
        { message },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 5000
        }
      );

      if (response.data.success) {
        return response.data.data;
      }

      return {
        intent: 'unknown',
        mode: 'manual',
        shouldAutoReply: false
      };
    } catch (error) {
      console.error('❌ AI Classify Error:', error.message);
      return {
        intent: 'unknown',
        mode: 'manual',
        shouldAutoReply: false
      };
    }
  }

  /**
   * Check if AI should auto-reply to this message
   */
  async shouldAutoReply(message) {
    const classification = await this.classifyIntent(message);
    return classification.shouldAutoReply && classification.mode === 'auto';
  }

  /**
   * Health check
   */
  async checkHealth() {
    if (!this.enabled) {
      return { status: 'disabled' };
    }

    try {
      const response = await axios.get(`${this.baseURL}/health`, {
        timeout: 3000
      });
      return response.data;
    } catch (error) {
      return { status: 'unhealthy', error: error.message };
    }
  }
}

export const aiServiceClient = new AIServiceClient();
