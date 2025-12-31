-- Chat Assistant Database Schema
-- PostgreSQL 16+

-- Create database (run this separately)
-- CREATE DATABASE chat_assistant_db;
-- \c chat_assistant_db;

-- ============================================================
-- TABLE: brands
-- ============================================================
CREATE TABLE IF NOT EXISTS brands (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  logo_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- TABLE: categories
-- ============================================================
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- TABLE: products
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  sku VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  brand_id INTEGER REFERENCES brands(id) ON DELETE SET NULL,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  
  -- Pricing
  price DECIMAL(15, 2) NOT NULL,
  discount_price DECIMAL(15, 2),
  currency VARCHAR(10) DEFAULT 'VND',
  
  -- Details
  description TEXT,
  specs JSONB, -- JSON format: {"ram": "8GB", "storage": "256GB", ...}
  images TEXT[], -- Array of image URLs
  
  -- Inventory
  stock INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  
  -- SEO & Search
  search_vector tsvector,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- TABLE: promotions
-- ============================================================
CREATE TABLE IF NOT EXISTS promotions (
  id SERIAL PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  
  -- Discount
  discount_type VARCHAR(20) NOT NULL, -- percentage, fixed_amount, bundle
  discount_value DECIMAL(15, 2) NOT NULL,
  
  -- Validity
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  
  -- Applicable products (NULL = all products)
  applicable_products INTEGER[], -- Array of product IDs
  
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- INDEXES for Performance
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_stock ON products(stock);
CREATE INDEX IF NOT EXISTS idx_products_search ON products USING GIN(search_vector);

CREATE INDEX IF NOT EXISTS idx_promotions_dates ON promotions(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_promotions_active ON promotions(is_active);

-- ============================================================
-- FULL-TEXT SEARCH Trigger
-- ============================================================
CREATE OR REPLACE FUNCTION products_search_trigger() RETURNS trigger AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('simple', COALESCE(NEW.name, '')), 'A') ||
    setweight(to_tsvector('simple', COALESCE(NEW.description, '')), 'B') ||
    setweight(to_tsvector('simple', COALESCE(NEW.sku, '')), 'C');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS products_search_update ON products;
CREATE TRIGGER products_search_update
  BEFORE INSERT OR UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION products_search_trigger();

-- ============================================================
-- UPDATE TIMESTAMP Trigger
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS products_updated_at ON products;
CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- VIEWS
-- ============================================================

-- View: Active products with brand and category names
CREATE OR REPLACE VIEW v_products_full AS
SELECT 
  p.*,
  b.name AS brand_name,
  b.slug AS brand_slug,
  c.name AS category_name,
  c.slug AS category_slug
FROM products p
LEFT JOIN brands b ON p.brand_id = b.id
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.is_active = TRUE;

-- View: Active promotions
CREATE OR REPLACE VIEW v_active_promotions AS
SELECT *
FROM promotions
WHERE is_active = TRUE
  AND start_date <= NOW()
  AND end_date >= NOW();

-- ============================================================
-- COMMENTS
-- ============================================================
COMMENT ON TABLE products IS 'Product catalog with pricing, specs, and inventory';
COMMENT ON COLUMN products.specs IS 'JSON object containing product specifications';
COMMENT ON COLUMN products.search_vector IS 'Full-text search vector (auto-generated)';
COMMENT ON COLUMN promotions.applicable_products IS 'Array of product IDs. NULL means applies to all products';
