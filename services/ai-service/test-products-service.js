/**
 * Quick test for products service
 */

import * as productsService from './src/services/products.service.js';

console.log('🧪 Testing Products Service...\n');

async function runTests() {
  try {
    // Test 1: Get all products
    console.log('1️⃣ Testing getAllProducts()...');
    const allProducts = await productsService.getAllProducts();
    console.log(`✅ Found ${allProducts.length} products`);
    if (allProducts.length > 0) {
      console.log('   Sample:', allProducts[0].name, '-', allProducts[0].finalPriceFormatted);
    }
    
    // Test 2: Search products
    console.log('\n2️⃣ Testing searchProducts("iPhone")...');
    const iphones = await productsService.searchProducts('iPhone');
    console.log(`✅ Found ${iphones.length} iPhone products`);
    iphones.slice(0, 3).forEach(p => {
      console.log(`   - ${p.name}: ${p.finalPriceFormatted}`);
    });
    
    // Test 3: Search by price range
    console.log('\n3️⃣ Testing searchByPriceRange(10tr - 30tr)...');
    const midRange = await productsService.searchByPriceRange(10000000, 30000000);
    console.log(`✅ Found ${midRange.length} products in 10-30tr range`);
    midRange.slice(0, 3).forEach(p => {
      console.log(`   - ${p.name}: ${p.finalPriceFormatted}`);
    });
    
    // Test 4: Get by category
    console.log('\n4️⃣ Testing getProductsByCategory("smartphones")...');
    const phones = await productsService.getProductsByCategory('smartphones');
    console.log(`✅ Found ${phones.length} smartphones`);
    
    // Test 5: Get promotions
    console.log('\n5️⃣ Testing getActivePromotions()...');
    const promos = await productsService.getActivePromotions();
    console.log(`✅ Found ${promos.length} active promotions`);
    promos.forEach(p => {
      console.log(`   - ${p.name}: ${p.discount_percentage}% off`);
    });
    
    // Test 6: Get product stats
    console.log('\n6️⃣ Testing getProductStats()...');
    const stats = await productsService.getProductStats();
    console.log('✅ Stats:');
    console.log(`   - Total products: ${stats.total_products}`);
    console.log(`   - Avg price: ${stats.avg_price}`);
    console.log(`   - Price range: ${stats.min_price} - ${stats.max_price}`);
    
    console.log('\n✅ All tests passed!');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

runTests();
