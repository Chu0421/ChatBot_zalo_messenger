/**
 * Simple test for function calling
 */

const testQuery = async () => {
  const response = await fetch('http://localhost:3005/api/v1/chat/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      message: 'Tìm giúp em điện thoại iPhone',
      conversationHistory: []
    })
  });
  
  const data = await response.json();
  console.log('AI Response:', JSON.stringify(data, null, 2));
};

testQuery().catch(console.error);
