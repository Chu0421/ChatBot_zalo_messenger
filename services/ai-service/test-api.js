import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const token = process.env.GITHUB_TOKEN;
const endpoint = process.env.ENDPOINT || 'https://models.inference.ai.azure.com';
const model = process.env.MODEL_NAME || 'gpt-4o-mini';

console.log('🔍 Testing GitHub Models API');
console.log('Token length:', token?.length);
console.log('Token (first 20 chars):', token?.substring(0, 20));
console.log('Endpoint:', endpoint);
console.log('Model:', model);
console.log('\n📡 Calling API...\n');

try {
  const response = await axios.post(
    `${endpoint}/chat/completions`,
    {
      model: model,
      messages: [
        { role: 'system', content: 'You are a helpful assistant.' },
        { role: 'user', content: 'Say hello in Vietnamese' }
      ],
      temperature: 0.7,
      max_tokens: 100
    },
    {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      timeout: 15000
    }
  );
  
  console.log('✅ SUCCESS!');
  console.log('Response:', JSON.stringify(response.data, null, 2));
  
} catch (error) {
  console.error('❌ ERROR!');
  console.error('Message:', error.message);
  
  if (error.response) {
    console.error('Status:', error.response.status);
    console.error('Status Text:', error.response.statusText);
    console.error('Data:', JSON.stringify(error.response.data, null, 2));
  } else if (error.request) {
    console.error('No response received');
    console.error('Request config:', error.config);
  } else {
    console.error('Error setting up request:', error.message);
  }
}
