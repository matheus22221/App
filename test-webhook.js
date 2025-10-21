const crypto = require('crypto');
const axios = require('axios');

// Test webhook payload
const testPayload = {
  type: 'purchase.approved',
  purchase_id: 'test_purchase_123',
  user_id: 'test_user_456',
  product_id: 'test_product_789',
  status: 'approved',
  created_at: new Date().toISOString()
};

// Generate webhook signature
const webhookSecret = process.env.WHOP_WEBHOOK_SECRET || 'test_secret';
const signature = crypto
  .createHmac('sha256', webhookSecret)
  .update(JSON.stringify(testPayload))
  .digest('hex');

// Test webhook endpoint
async function testWebhook() {
  try {
    console.log('🧪 Testando webhook do Whop...');
    console.log('📦 Payload:', JSON.stringify(testPayload, null, 2));
    console.log('🔐 Signature:', `sha256=${signature}`);

    const response = await axios.post('http://localhost:3001/api/webhooks/whop', testPayload, {
      headers: {
        'Content-Type': 'application/json',
        'whop-signature': `sha256=${signature}`
      }
    });

    console.log('✅ Webhook testado com sucesso!');
    console.log('📊 Response:', response.data);
  } catch (error) {
    console.error('❌ Erro ao testar webhook:', error.response?.data || error.message);
  }
}

// Test health endpoint
async function testHealth() {
  try {
    console.log('🏥 Testando health check...');
    const response = await axios.get('http://localhost:3001/health');
    console.log('✅ Health check OK:', response.data);
  } catch (error) {
    console.error('❌ Health check falhou:', error.message);
  }
}

// Run tests
async function runTests() {
  console.log('🚀 Iniciando testes...\n');

  await testHealth();
  console.log('');
  await testWebhook();

  console.log('\n✨ Testes concluídos!');
}

runTests();
