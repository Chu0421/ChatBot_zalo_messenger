/**
 * AI Service API Client - Frontend gọi AI service
 */

const AI_SERVICE_URL = 'http://localhost:3005';

export interface AIResponse {
  id: string;
  content: string;
  intent: string;
  role: 'sales' | 'marketing' | 'support';
  suggestions: string[];
  timestamp: string;
}

export interface AIClassification {
  intent: string;
  mode: 'auto' | 'suggest' | 'manual';
  shouldAutoReply: boolean;
}

/**
 * Gọi AI để generate response
 */
export async function generateAIResponse(
  message: string,
  conversationHistory: Array<{ sender: string; content: string }> = []
): Promise<AIResponse | null> {
  try {
    const response = await fetch(`${AI_SERVICE_URL}/api/v1/chat/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        conversationHistory,
        context: {}
      }),
    });

    if (!response.ok) {
      throw new Error(`AI Service error: ${response.status}`);
    }

    const data = await response.json();
    return data.success ? data.data : null;
  } catch (error) {
    console.error('Failed to generate AI response:', error);
    return null;
  }
}

/**
 * Phân loại intent của tin nhắn
 */
export async function classifyIntent(message: string): Promise<AIClassification | null> {
  try {
    const response = await fetch(`${AI_SERVICE_URL}/api/v1/chat/classify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      throw new Error(`AI Service error: ${response.status}`);
    }

    const data = await response.json();
    return data.success ? data.data : null;
  } catch (error) {
    console.error('Failed to classify intent:', error);
    return null;
  }
}

/**
 * Health check AI service
 */
export async function checkAIHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${AI_SERVICE_URL}/health`, {
      method: 'GET',
    });
    return response.ok;
  } catch (error) {
    console.error('AI Service health check failed:', error);
    return false;
  }
}
