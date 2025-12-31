/**
 * Test AI Function Calling
 * Tests the integrated function calling in Azure AI Service
 */

import axios from 'axios';

const API_URL = 'http://localhost:3005/api/v1/chat/send';

async function testChat(message, description) {
  console.log('\n' + '='.repeat(60));
  console.log(`🧪 TEST: ${description}`);
  console.log('='.repeat(60));
  console.log('📝 User message:', message);
  
  try {
    const response = await axios.post(API_URL, {
      message: message,
      conversationHistory: []
    });
    
    console.log('✅ AI Response:', response.data.content);
    console.log('🎯 Intent:', response.data.intent);
    console.log('👤 Role:', response.data.role);
    
    return response.data;
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    throw error;
  }
}

async function runTests() {
  console.log('🚀 Starting Function Calling Tests...\n');
  
  try {
    // Test 1: Search for product by name
    await testChat(
      'Tìm giúp em điện thoại iPhone',
      'Search by product name (iPhone)'
    );
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 2: Search by price range
    await testChat(
      'Em muốn tìm điện thoại dưới 10 triệu',
      'Search by price range'
    );
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 3: Search by category
    await testChat(
      'Cho em xem laptop gaming',
      'Search by category'
    );
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 4: Product not found (should trigger similar products)
    await testChat(
      'Có bán máy ảnh Canon không?',
      'Product not found (fallback)'
    );
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 5: Get promotions
    await testChat(
      'Có khuyến mãi gì không?',
      'Get promotions'
    );
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ All tests completed successfully!');
    console.log('='.repeat(60));
    
  } catch (error) {
    console.error('\n❌ Tests failed:', error.message);
    process.exit(1);
  }
}

runTests();
