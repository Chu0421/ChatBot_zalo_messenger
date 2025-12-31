-- ============================================
-- CHAT ASSISTANT DATABASE SCHEMA
-- Complete schema for AI chatbot with products
-- ============================================

-- Drop existing tables if any
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS cart_items CASCADE;
DROP TABLE IF EXISTS product_promotions CASCADE;
DROP TABLE IF EXISTS promotions CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS brands CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS conversations CASCADE;
DROP TABLE IF EXISTS messages CASCADE;

-- ============================================
-- 1. BRANDS TABLE (Thương hiệu)
-- ============================================
CREATE TABLE brands (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    logo_url TEXT,
    description TEXT,
    country VARCHAR(50),
    website VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE brands IS 'Thương hiệu sản phẩm (Apple, Samsung, etc.)';

-- ============================================
-- 2. CATEGORIES TABLE (Danh mục)
-- ============================================
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    parent_id INTEGER REFERENCES categories(id),
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE categories IS 'Danh mục sản phẩm (Smartphones, Laptops, etc.)';

-- ============================================
-- 3. PRODUCTS TABLE (Sản phẩm)
-- ============================================
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    sku VARCHAR(100) UNIQUE,
    brand_id INTEGER REFERENCES brands(id) ON DELETE SET NULL,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    
    -- Pricing
    price DECIMAL(15, 2) NOT NULL,
    discount_price DECIMAL(15, 2),
    cost_price DECIMAL(15, 2),
    
    -- Stock
    stock INTEGER DEFAULT 0,
    min_stock_alert INTEGER DEFAULT 5,
    
    -- Description
    short_description TEXT,
    full_description TEXT,
    
    -- Specifications (JSON)
    specifications JSONB DEFAULT '{}',
    
    -- Images
    images JSONB DEFAULT '[]',
    main_image TEXT,
    
    -- SEO
    meta_title VARCHAR(255),
    meta_description TEXT,
    meta_keywords TEXT,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    is_new BOOLEAN DEFAULT false,
    is_bestseller BOOLEAN DEFAULT false,
    
    -- Stats
    view_count INTEGER DEFAULT 0,
    order_count INTEGER DEFAULT 0,
    rating_avg DECIMAL(3, 2) DEFAULT 0,
    rating_count INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Full-text search
    search_vector tsvector
);

COMMENT ON TABLE products IS 'Sản phẩm chính';
COMMENT ON COLUMN products.specifications IS 'Thông số kỹ thuật (RAM, CPU, Screen, etc.)';
COMMENT ON COLUMN products.images IS 'Array of image URLs';

-- ============================================
-- 4. PROMOTIONS TABLE (Khuyến mãi)
-- ============================================
CREATE TABLE promotions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE,
    description TEXT,
    
    -- Discount
    discount_type VARCHAR(20) CHECK (discount_type IN ('percentage', 'fixed', 'bundle', 'gift')),
    discount_value DECIMAL(15, 2),
    
    -- Conditions
    min_purchase_amount DECIMAL(15, 2),
    max_discount_amount DECIMAL(15, 2),
    usage_limit INTEGER,
    usage_count INTEGER DEFAULT 0,
    
    -- Date range
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE promotions IS 'Chương trình khuyến mãi';

-- ============================================
-- 5. PRODUCT_PROMOTIONS (Many-to-many)
-- ============================================
CREATE TABLE product_promotions (
    product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
    promotion_id INTEGER REFERENCES promotions(id) ON DELETE CASCADE,
    PRIMARY KEY (product_id, promotion_id)
);

COMMENT ON TABLE product_promotions IS 'Liên kết sản phẩm và khuyến mãi';

-- ============================================
-- 6. CUSTOMERS TABLE (Khách hàng)
-- ============================================
CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    zalo_user_id VARCHAR(100) UNIQUE,
    phone_number VARCHAR(20) UNIQUE,
    email VARCHAR(255) UNIQUE,
    
    -- Profile
    full_name VARCHAR(255),
    display_name VARCHAR(255),
    avatar_url TEXT,
    gender VARCHAR(10),
    date_of_birth DATE,
    
    -- Address
    address TEXT,
    city VARCHAR(100),
    district VARCHAR(100),
    ward VARCHAR(100),
    
    -- Stats
    total_orders INTEGER DEFAULT 0,
    total_spent DECIMAL(15, 2) DEFAULT 0,
    loyalty_points INTEGER DEFAULT 0,
    
    -- Preferences (JSON)
    preferences JSONB DEFAULT '{}',
    
    -- Status
    is_vip BOOLEAN DEFAULT false,
    is_blocked BOOLEAN DEFAULT false,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_active_at TIMESTAMP
);

COMMENT ON TABLE customers IS 'Thông tin khách hàng';

-- ============================================
-- 7. CONVERSATIONS TABLE (Cuộc hội thoại)
-- ============================================
CREATE TABLE conversations (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE,
    zalo_conversation_id VARCHAR(100) UNIQUE,
    
    -- Type
    conversation_type VARCHAR(20) CHECK (conversation_type IN ('friend', 'group')),
    
    -- AI Settings
    ai_mode VARCHAR(20) DEFAULT 'auto' CHECK (ai_mode IN ('auto', 'suggest', 'manual')),
    ai_enabled BOOLEAN DEFAULT true,
    
    -- Stats
    message_count INTEGER DEFAULT 0,
    last_message_at TIMESTAMP,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE conversations IS 'Cuộc hội thoại với khách hàng';

-- ============================================
-- 8. MESSAGES TABLE (Tin nhắn)
-- ============================================
CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    conversation_id INTEGER REFERENCES conversations(id) ON DELETE CASCADE,
    
    -- Sender
    sender_type VARCHAR(20) CHECK (sender_type IN ('customer', 'agent', 'ai')),
    sender_id VARCHAR(100),
    
    -- Content
    message_type VARCHAR(20) CHECK (message_type IN ('text', 'image', 'file', 'sticker', 'link')),
    content TEXT,
    
    -- Attachments (JSON)
    attachments JSONB DEFAULT '[]',
    
    -- AI Info
    is_ai_generated BOOLEAN DEFAULT false,
    ai_intent VARCHAR(50),
    ai_role VARCHAR(50),
    ai_confidence DECIMAL(3, 2),
    
    -- Status
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE messages IS 'Lịch sử tin nhắn';

-- ============================================
-- 9. ORDERS TABLE (Đơn hàng)
-- ============================================
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
    conversation_id INTEGER REFERENCES conversations(id) ON DELETE SET NULL,
    
    -- Amounts
    subtotal DECIMAL(15, 2) NOT NULL,
    discount_amount DECIMAL(15, 2) DEFAULT 0,
    shipping_fee DECIMAL(15, 2) DEFAULT 0,
    total DECIMAL(15, 2) NOT NULL,
    
    -- Promotion
    promotion_code VARCHAR(50),
    promotion_id INTEGER REFERENCES promotions(id) ON DELETE SET NULL,
    
    -- Delivery
    shipping_address TEXT,
    shipping_city VARCHAR(100),
    shipping_district VARCHAR(100),
    shipping_ward VARCHAR(100),
    shipping_phone VARCHAR(20),
    shipping_name VARCHAR(255),
    
    -- Payment
    payment_method VARCHAR(50),
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
    paid_at TIMESTAMP,
    
    -- Order Status
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'processing', 'shipping', 'delivered', 'cancelled', 'returned')),
    
    -- Notes
    customer_note TEXT,
    admin_note TEXT,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    confirmed_at TIMESTAMP,
    shipped_at TIMESTAMP,
    delivered_at TIMESTAMP,
    cancelled_at TIMESTAMP
);

COMMENT ON TABLE orders IS 'Đơn hàng';

-- ============================================
-- 10. ORDER_ITEMS TABLE (Chi tiết đơn hàng)
-- ============================================
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
    
    -- Product snapshot
    product_name VARCHAR(255) NOT NULL,
    product_sku VARCHAR(100),
    product_image TEXT,
    
    -- Pricing
    price DECIMAL(15, 2) NOT NULL,
    discount_price DECIMAL(15, 2),
    quantity INTEGER NOT NULL,
    subtotal DECIMAL(15, 2) NOT NULL,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE order_items IS 'Chi tiết sản phẩm trong đơn hàng';

-- ============================================
-- 11. CART_ITEMS TABLE (Giỏ hàng)
-- ============================================
CREATE TABLE cart_items (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(customer_id, product_id)
);

COMMENT ON TABLE cart_items IS 'Giỏ hàng tạm thời';

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Products indexes
CREATE INDEX idx_products_brand ON products(brand_id);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_products_active ON products(is_active);
CREATE INDEX idx_products_featured ON products(is_featured) WHERE is_featured = true;
CREATE INDEX idx_products_stock ON products(stock) WHERE stock > 0;

-- Full-text search index
CREATE INDEX idx_products_search ON products USING GIN(search_vector);

-- Orders indexes
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
CREATE INDEX idx_orders_number ON orders(order_number);

-- Messages indexes
CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_created ON messages(created_at DESC);
CREATE INDEX idx_messages_ai ON messages(is_ai_generated) WHERE is_ai_generated = true;

-- Customers indexes
CREATE INDEX idx_customers_zalo ON customers(zalo_user_id);
CREATE INDEX idx_customers_phone ON customers(phone_number);
CREATE INDEX idx_customers_email ON customers(email);

-- Conversations indexes
CREATE INDEX idx_conversations_customer ON conversations(customer_id);
CREATE INDEX idx_conversations_active ON conversations(is_active) WHERE is_active = true;

-- ============================================
-- TRIGGERS FOR AUTO-UPDATE
-- ============================================

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables with updated_at
CREATE TRIGGER update_brands_updated_at BEFORE UPDATE ON brands
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_promotions_updated_at BEFORE UPDATE ON promotions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_conversations_updated_at BEFORE UPDATE ON conversations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Update product search vector
CREATE OR REPLACE FUNCTION products_search_trigger()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector := 
        setweight(to_tsvector('simple', COALESCE(NEW.name, '')), 'A') ||
        setweight(to_tsvector('simple', COALESCE(NEW.short_description, '')), 'B') ||
        setweight(to_tsvector('simple', COALESCE(NEW.full_description, '')), 'C');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER products_search_update 
    BEFORE INSERT OR UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION products_search_trigger();

-- ============================================
-- VIEWS FOR QUICK QUERIES
-- ============================================

-- Active products with brand and category
CREATE OR REPLACE VIEW v_active_products AS
SELECT 
    p.*,
    b.name as brand_name,
    b.logo_url as brand_logo,
    c.name as category_name,
    CASE 
        WHEN p.discount_price IS NOT NULL THEN p.discount_price
        ELSE p.price
    END as final_price,
    CASE 
        WHEN p.discount_price IS NOT NULL THEN 
            ROUND(((p.price - p.discount_price) / p.price * 100)::numeric, 0)
        ELSE 0
    END as discount_percentage
FROM products p
LEFT JOIN brands b ON p.brand_id = b.id
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.is_active = true;

-- Products with active promotions
CREATE OR REPLACE VIEW v_products_with_promotions AS
SELECT 
    p.*,
    pr.id as promotion_id,
    pr.name as promotion_name,
    pr.discount_type,
    pr.discount_value,
    CASE 
        WHEN pr.discount_type = 'percentage' THEN 
            p.price - (p.price * pr.discount_value / 100)
        WHEN pr.discount_type = 'fixed' THEN 
            p.price - pr.discount_value
        ELSE p.price
    END as price_after_promotion
FROM products p
LEFT JOIN product_promotions pp ON p.id = pp.product_id
LEFT JOIN promotions pr ON pp.promotion_id = pr.id
WHERE p.is_active = true
    AND (pr.id IS NULL OR (
        pr.is_active = true 
        AND pr.start_date <= CURRENT_TIMESTAMP 
        AND pr.end_date >= CURRENT_TIMESTAMP
    ));

COMMENT ON VIEW v_active_products IS 'Sản phẩm đang hoạt động với thông tin brand và category';
COMMENT ON VIEW v_products_with_promotions IS 'Sản phẩm với khuyến mãi đang áp dụng';
