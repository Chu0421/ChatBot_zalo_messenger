/**
 * Chat Controller - Handle AI chat requests
 */

import { azureAIService } from '../services/azure-ai.service.js';
import { AI_MODES, MODE_RULES } from '../config/intents.config.js';
import { uploadImageFromUrl, isCloudinaryConfigured } from '../utils/image-processor.js';

/**
 * POST /api/v1/chat/send
 * Send message and get AI response
 */
export const sendMessage = async (req, res) => {
  try {
    const { message, conversationHistory = [], context = {} } = req.body;
    
    // Validation
    if (!message || typeof message !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Message is required and must be a string'
      });
    }
    
    if (message.length > 2000) {
      return res.status(400).json({
        success: false,
        error: 'Message too long (max 2000 characters)'
      });
    }
    
    console.log('\n📨 New message:', message.substring(0, 100));
    
    // Process image if provided
    let processedContext = { ...context };
    if (context.imageUrl) {
      console.log('🖼️ Image detected:', context.imageUrl.substring(0, 80));
      
      // Upload to Cloudinary if configured
      if (isCloudinaryConfigured()) {
        try {
          const cloudinaryUrl = await uploadImageFromUrl(context.imageUrl);
          processedContext.imageUrl = cloudinaryUrl;
          console.log('✅ Image processed via Cloudinary');
        } catch (error) {
          console.warn('⚠️ Cloudinary upload failed, using original URL:', error.message);
          // Keep original URL as fallback
        }
      } else {
        console.log('⚠️ Cloudinary not configured, using original image URL');
        // GPT-4o can read some URLs directly
      }
    }
    
    console.log('🔧 Calling azureAIService.generateChatResponse...');
    
    // Generate AI response
    const response = await azureAIService.generateChatResponse(
      message,
      conversationHistory,
      processedContext
    );
    
    console.log('✅ Response received:', JSON.stringify(response).substring(0, 100));
    
    // Determine AI mode based on intent
    let mode = AI_MODES.AUTO;
    if (MODE_RULES[AI_MODES.MANUAL].includes(response.intent)) {
      mode = AI_MODES.MANUAL;
    } else if (MODE_RULES[AI_MODES.SUGGEST].includes(response.intent)) {
      mode = AI_MODES.SUGGEST;
    }
    
    res.json({
      success: true,
      data: {
        ...response,
        mode: mode
      }
    });
    
  } catch (error) {
    console.error('❌ Send message error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
};

/**
 * POST /api/v1/chat/classify
 * Classify intent of a message
 */
export const classifyMessage = async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }
    
    const intent = azureAIService.classifyIntent(message);
    
    // Determine mode
    let mode = AI_MODES.AUTO;
    if (MODE_RULES[AI_MODES.MANUAL].includes(intent)) {
      mode = AI_MODES.MANUAL;
    } else if (MODE_RULES[AI_MODES.SUGGEST].includes(intent)) {
      mode = AI_MODES.SUGGEST;
    }
    
    res.json({
      success: true,
      data: {
        intent: intent,
        mode: mode,
        shouldAutoReply: mode === AI_MODES.AUTO
      }
    });
    
  } catch (error) {
    console.error('❌ Classify error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * GET /api/v1/chat/health
 * Health check
 */
export const healthCheck = async (req, res) => {
  try {
    const health = await azureAIService.checkHealth();
    
    res.json({
      success: true,
      service: 'AI Chat Service',
      timestamp: new Date().toISOString(),
      ...health
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
