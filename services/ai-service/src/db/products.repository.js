/**
 * Products Repository - Database operations for products
 */

import { query } from './connection.js';

/**
 * Get all active products
 */
export async function getAllProducts() {
  const sql = `
    SELECT 
      p.*,
      b.name as brand_name,
      b.slug as brand_slug,
      c.name as category_name,
      c.slug as category_slug
    FROM products p
    LEFT JOIN brands b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = TRUE
    ORDER BY p.created_at DESC
  `;
  
  const result = await query(sql);
  return result.rows;
}

/**
 * Get product by ID
 */
export async function getProductById(id) {
  const sql = `
    SELECT 
      p.*,
      b.name as brand_name,
      c.name as category_name
    FROM products p
    LEFT JOIN brands b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.id = $1 AND p.is_active = TRUE
  `;
  
  const result = await query(sql, [id]);
  return result.rows[0];
}

/**
 * Search products by keyword (fuzzy search)
 */
export async function searchProducts(keyword) {
  const searchTerm = `%${keyword}%`;
  
  const sql = `
    SELECT 
      p.*,
      b.name as brand_name,
      c.name as category_name,
      ts_rank(p.search_vector, to_tsquery('simple', $2)) as rank
    FROM products p
    LEFT JOIN brands b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = TRUE
      AND (
        p.name ILIKE $1
        OR b.name ILIKE $1
        OR c.name ILIKE $1
        OR p.short_description ILIKE $1
        OR p.full_description ILIKE $1
        OR p.search_vector @@ to_tsquery('simple', $2)
      )
    ORDER BY rank DESC, p.price DESC
    LIMIT 20
  `;
  
  // Normalize keyword for full-text search
  const tsQuery = keyword
    .toLowerCase()
    .replace(/\s+/g, ' & ')
    .trim();
  
  const result = await query(sql, [searchTerm, tsQuery]);
  return result.rows;
}

/**
 * Search products by price range
 */
export async function searchByPriceRange(minPrice, maxPrice) {
  const sql = `
    SELECT 
      p.*,
      b.name as brand_name,
      c.name as category_name
    FROM products p
    LEFT JOIN brands b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = TRUE
      AND p.price >= $1
      AND p.price <= $2
    ORDER BY p.price ASC
  `;
  
  const result = await query(sql, [minPrice, maxPrice]);
  return result.rows;
}

/**
 * Search products by category
 */
export async function searchByCategory(categorySlug, filters = {}) {
  let sql = `
    SELECT 
      p.*,
      b.name as brand_name,
      c.name as category_name
    FROM products p
    LEFT JOIN brands b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = TRUE
      AND c.slug = $1
  `;
  
  const params = [categorySlug];
  let paramIndex = 2;
  
  // Add brand filter
  if (filters.brand) {
    sql += ` AND b.slug = $${paramIndex}`;
    params.push(filters.brand);
    paramIndex++;
  }
  
  // Add max price filter
  if (filters.maxPrice) {
    sql += ` AND p.price <= $${paramIndex}`;
    params.push(filters.maxPrice);
    paramIndex++;
  }
  
  // Add min price filter
  if (filters.minPrice) {
    sql += ` AND p.price >= $${paramIndex}`;
    params.push(filters.minPrice);
    paramIndex++;
  }
  
  sql += ` ORDER BY p.price DESC`;
  
  const result = await query(sql, params);
  return result.rows;
}

/**
 * Get products by brand
 */
export async function getProductsByBrand(brandSlug) {
  const sql = `
    SELECT 
      p.*,
      b.name as brand_name,
      c.name as category_name
    FROM products p
    LEFT JOIN brands b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = TRUE
      AND b.slug = $1
    ORDER BY p.price DESC
  `;
  
  const result = await query(sql, [brandSlug]);
  return result.rows;
}

/**
 * Get active promotions
 */
export async function getActivePromotions() {
  const sql = `
    SELECT *
    FROM promotions
    WHERE is_active = TRUE
      AND start_date <= NOW()
      AND end_date >= NOW()
    ORDER BY created_at DESC
  `;
  
  const result = await query(sql);
  return result.rows;
}

/**
 * Get promotions for a specific product
 */
export async function getPromotionsForProduct(productId) {
  const sql = `
    SELECT *
    FROM promotions
    WHERE is_active = TRUE
      AND start_date <= NOW()
      AND end_date >= NOW()
      AND (
        applicable_products IS NULL
        OR $1 = ANY(applicable_products)
      )
  `;
  
  const result = await query(sql, [productId]);
  return result.rows;
}

/**
 * Get low stock products (stock < 10)
 */
export async function getLowStockProducts() {
  const sql = `
    SELECT 
      p.*,
      b.name as brand_name,
      c.name as category_name
    FROM products p
    LEFT JOIN brands b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = TRUE
      AND p.stock < 10
    ORDER BY p.stock ASC
  `;
  
  const result = await query(sql);
  return result.rows;
}

/**
 * Get similar products (same category, similar price range)
 */
export async function getSimilarProducts(productId, limit = 5) {
  const sql = `
    WITH target_product AS (
      SELECT category_id, price
      FROM products
      WHERE id = $1
    )
    SELECT 
      p.*,
      b.name as brand_name,
      c.name as category_name
    FROM products p
    LEFT JOIN brands b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    CROSS JOIN target_product tp
    WHERE p.is_active = TRUE
      AND p.id != $1
      AND p.category_id = tp.category_id
      AND p.price BETWEEN (tp.price * 0.7) AND (tp.price * 1.3)
    ORDER BY ABS(p.price - tp.price) ASC
    LIMIT $2
  `;
  
  const result = await query(sql, [productId, limit]);
  return result.rows;
}

/**
 * Get product stats by category
 */
export async function getProductStats() {
  const sql = `
    SELECT 
      c.name as category,
      COUNT(p.id) as total_products,
      SUM(p.stock) as total_stock,
      MIN(p.price) as min_price,
      MAX(p.price) as max_price,
      AVG(p.price) as avg_price
    FROM categories c
    LEFT JOIN products p ON c.id = p.category_id AND p.is_active = TRUE
    GROUP BY c.name
    ORDER BY total_products DESC
  `;
  
  const result = await query(sql);
  return result.rows;
}
