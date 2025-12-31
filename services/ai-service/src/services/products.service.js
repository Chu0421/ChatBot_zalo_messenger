/**
 * Products Service - Abstraction layer for product queries
 * Switches between mock data and PostgreSQL database
 */

import * as repository from '../db/products.repository.js';

// Check if database is available
const isDatabaseAvailable = async () => {
  try {
    await repository.getAllProducts();
    return true;
  } catch (error) {
    console.warn('⚠️ Database not available, using mock data');
    return false;
  }
};

// Mock data fallback
import { PRODUCTS as MOCK_PRODUCTS, PROMOTIONS as MOCK_PROMOTIONS } from '../config/products.config.js';

let useDatabase = true; // Try database first

/**
 * Get all products with promotions applied
 * @returns {Promise<Array>}
 */
export const getAllProducts = async () => {
  if (!useDatabase) {
    console.log('📦 Using mock products data');
    return MOCK_PRODUCTS;
  }
  
  try {
    const products = await repository.getAllProducts();
    return products.map(formatProduct);
  } catch (error) {
    console.error('❌ Database failed, falling back to mock data:', error.message);
    useDatabase = false; // Disable database for future calls
    return MOCK_PRODUCTS;
  }
};

/**
 * Get product by ID
 * @param {number} id - Product ID
 * @returns {Promise<Object|null>}
 */
export const getProductById = async (id) => {
  try {
    const product = await repository.getProductById(id);
    return product ? formatProduct(product) : null;
  } catch (error) {
    console.error('❌ Failed to get product:', error.message);
    return null;
  }
};

/**
 * Search products with fuzzy matching
 * @param {string} query - Search query (product name, brand, category)
 * @param {number} limit - Max results (default: 10)
 * @returns {Promise<Array>}
 */
export const searchProducts = async (query, limit = 10) => {
  try {
    const products = await repository.searchProducts(query, limit);
    return products.map(formatProduct);
  } catch (error) {
    console.error('❌ Failed to search products:', error.message);
    return [];
  }
};

/**
 * Search products by price range
 * @param {number} minPrice - Minimum price (VND)
 * @param {number} maxPrice - Maximum price (VND)
 * @param {number} limit - Max results
 * @returns {Promise<Array>}
 */
export const searchByPriceRange = async (minPrice, maxPrice, limit = 10) => {
  try {
    const products = await repository.searchByPriceRange(minPrice, maxPrice, limit);
    return products.map(formatProduct);
  } catch (error) {
    console.error('❌ Failed to search by price:', error.message);
    return [];
  }
};

/**
 * Get products by category
 * @param {string} categoryName - Category name (smartphones, laptops, tablets, accessories)
 * @param {number} limit - Max results
 * @returns {Promise<Array>}
 */
export const getProductsByCategory = async (categoryName, limit = 20) => {
  try {
    const products = await repository.searchByCategory(categoryName, limit);
    return products.map(formatProduct);
  } catch (error) {
    console.error('❌ Failed to get products by category:', error.message);
    return [];
  }
};

/**
 * Get active promotions
 * @returns {Promise<Array>}
 */
export const getActivePromotions = async () => {
  if (!useDatabase) {
    console.log('📦 Using mock promotions data');
    const now = new Date();
    return MOCK_PROMOTIONS.filter(promo => {
      const start = new Date(promo.startDate);
      const end = new Date(promo.endDate);
      return now >= start && now <= end;
    });
  }
  
  try {
    return await repository.getActivePromotions();
  } catch (error) {
    console.error('❌ Database failed, falling back to mock data:', error.message);
    useDatabase = false;
    return MOCK_PROMOTIONS;
  }
};

/**
 * Get similar products (same category, similar price range)
 * @param {number} productId - Product ID
 * @param {number} limit - Max results
 * @returns {Promise<Array>}
 */
export const getSimilarProducts = async (productId, limit = 5) => {
  try {
    const products = await repository.getSimilarProducts(productId, limit);
    return products.map(formatProduct);
  } catch (error) {
    console.error('❌ Failed to get similar products:', error.message);
    return [];
  }
};

/**
 * Get product statistics (counts, price ranges)
 * @returns {Promise<Object>}
 */
export const getProductStats = async () => {
  try {
    return await repository.getProductStats();
  } catch (error) {
    console.error('❌ Failed to get stats:', error.message);
    return {
      total_products: 0,
      total_categories: 0,
      avg_price: 0,
      min_price: 0,
      max_price: 0
    };
  }
};

/**
 * Format product for AI consumption
 * @param {Object} product - Raw product from database
 * @returns {Object} Formatted product
 */
const formatProduct = (product) => {
  const hasPromotion = product.promotion_discount > 0 || product.promotion_name;
  const finalPrice = hasPromotion ? product.price_after_discount : product.price;
  
  return {
    id: product.id,
    name: product.name,
    brand: product.brand_name,
    category: product.category_name,
    price: product.price,
    discountPrice: hasPromotion ? product.price_after_discount : null,
    finalPrice: finalPrice,
    stock: product.stock,
    description: product.description,
    specs: product.specifications || {},
    images: product.images || [],
    
    // Promotion info
    promotion: hasPromotion ? {
      name: product.promotion_name,
      discount: product.promotion_discount,
      type: product.promotion_type,
      endDate: product.promotion_end_date
    } : null,
    
    // Formatted strings for AI
    priceFormatted: formatPrice(product.price),
    finalPriceFormatted: formatPrice(finalPrice),
    savingsFormatted: hasPromotion ? formatPrice(product.price - finalPrice) : null
  };
};

/**
 * Format price to Vietnamese currency
 * @param {number} price - Price in VND
 * @returns {string}
 */
const formatPrice = (price) => {
  if (price >= 1000000) {
    return `${(price / 1000000).toFixed(1)}tr`;
  }
  return `${(price / 1000).toFixed(0)}k`;
};

/**
 * Parse user query for product attributes
 * @param {string} query - User query
 * @returns {Object} Parsed attributes
 */
export const parseQuery = (query) => {
  const lower = query.toLowerCase();
  
  // Extract price range
  let minPrice = null;
  let maxPrice = null;
  
  const pricePatterns = [
    /dưới (\d+) triệu/i,
    /dưới (\d+)tr/i,
    /< (\d+) triệu/i,
    /từ (\d+) đến (\d+) triệu/i,
    /(\d+) đến (\d+)tr/i,
    /khoảng (\d+) triệu/i
  ];
  
  for (const pattern of pricePatterns) {
    const match = query.match(pattern);
    if (match) {
      if (match[2]) {
        // Range: "từ X đến Y triệu"
        minPrice = parseInt(match[1]) * 1000000;
        maxPrice = parseInt(match[2]) * 1000000;
      } else {
        // Single value: "dưới X triệu" or "khoảng X triệu"
        const value = parseInt(match[1]) * 1000000;
        if (lower.includes('dưới') || lower.includes('<')) {
          maxPrice = value;
        } else if (lower.includes('khoảng')) {
          minPrice = value * 0.8;
          maxPrice = value * 1.2;
        }
      }
      break;
    }
  }
  
  // Extract category
  let category = null;
  if (lower.includes('điện thoại') || lower.includes('phone') || lower.includes('smartphone')) {
    category = 'smartphones';
  } else if (lower.includes('laptop') || lower.includes('máy tính')) {
    category = 'laptops';
  } else if (lower.includes('tablet') || lower.includes('máy tính bảng')) {
    category = 'tablets';
  } else if (lower.includes('tai nghe') || lower.includes('sạc') || lower.includes('phụ kiện')) {
    category = 'accessories';
  }
  
  return {
    minPrice,
    maxPrice,
    category,
    originalQuery: query
  };
};

export default {
  getAllProducts,
  getProductById,
  searchProducts,
  searchByPriceRange,
  getProductsByCategory,
  getActivePromotions,
  getSimilarProducts,
  getProductStats,
  parseQuery
};
