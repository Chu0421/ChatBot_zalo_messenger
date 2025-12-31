-- Seed data for Chat Assistant Database
-- Run after schema.sql

-- ============================================================
-- BRANDS
-- ============================================================
INSERT INTO brands (name, slug) VALUES
  ('Apple', 'apple'),
  ('Samsung', 'samsung'),
  ('Xiaomi', 'xiaomi'),
  ('Oppo', 'oppo'),
  ('Vivo', 'vivo'),
  ('Realme', 'realme'),
  ('Dell', 'dell'),
  ('HP', 'hp'),
  ('Asus', 'asus'),
  ('Lenovo', 'lenovo'),
  ('Acer', 'acer'),
  ('Microsoft', 'microsoft')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- CATEGORIES
-- ============================================================
INSERT INTO categories (name, slug, description) VALUES
  ('Smartphone', 'smartphone', 'Điện thoại thông minh'),
  ('Laptop', 'laptop', 'Máy tính xách tay'),
  ('Tablet', 'tablet', 'Máy tính bảng'),
  ('Accessory', 'accessory', 'Phụ kiện công nghệ')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- PRODUCTS - SMARTPHONES (iPhone)
-- ============================================================
INSERT INTO products (sku, name, slug, brand_id, category_id, price, discount_price, description, specs, stock) VALUES
  -- iPhone 16 series (2024-2025)
  ('IP16PM-256', 'iPhone 16 Pro Max 256GB', 'iphone-16-pro-max-256gb', 
   (SELECT id FROM brands WHERE slug='apple'), 
   (SELECT id FROM categories WHERE slug='smartphone'),
   34990000, 32990000,
   'iPhone 16 Pro Max - Chip A18 Pro, Camera 48MP, Titanium Grade 5, màn hình Super Retina XDR',
   '{"ram": "8GB", "storage": "256GB", "screen": "6.9 inch", "battery": "4685 mAh", "chip": "A18 Pro"}',
   20),
  
  ('IP16PM-512', 'iPhone 16 Pro Max 512GB', 'iphone-16-pro-max-512gb',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   40990000, 38990000,
   'iPhone 16 Pro Max - Chip A18 Pro, Camera 48MP, Titanium Grade 5',
   '{"ram": "8GB", "storage": "512GB", "screen": "6.9 inch", "battery": "4685 mAh", "chip": "A18 Pro"}',
   15),

  ('IP16P-256', 'iPhone 16 Pro 256GB', 'iphone-16-pro-256gb',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   28990000, 26990000,
   'iPhone 16 Pro - Chip A18 Pro, Camera 48MP, Titanium',
   '{"ram": "8GB", "storage": "256GB", "screen": "6.3 inch", "battery": "3582 mAh", "chip": "A18 Pro"}',
   25),

  ('IP16-128', 'iPhone 16 128GB', 'iphone-16-128gb',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   22990000, 21990000,
   'iPhone 16 - Chip A18, Camera 48MP, Dynamic Island',
   '{"ram": "8GB", "storage": "128GB", "screen": "6.1 inch", "battery": "3561 mAh", "chip": "A18"}',
   30),

  -- iPhone 15 series (2023-2024)
  ('IP15PM-256', 'iPhone 15 Pro Max 256GB', 'iphone-15-pro-max-256gb',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   28990000, 25990000,
   'iPhone 15 Pro Max - Chip A17 Pro, Camera 48MP, Titanium, USB-C',
   '{"ram": "8GB", "storage": "256GB", "screen": "6.7 inch", "battery": "4422 mAh", "chip": "A17 Pro"}',
   18),

  ('IP15P-256', 'iPhone 15 Pro 256GB', 'iphone-15-pro-256gb',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   24990000, 22990000,
   'iPhone 15 Pro - Chip A17 Pro, Camera 48MP, Titanium',
   '{"ram": "8GB", "storage": "256GB", "screen": "6.1 inch", "battery": "3274 mAh", "chip": "A17 Pro"}',
   22),

  ('IP15-128', 'iPhone 15 128GB', 'iphone-15-128gb',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   19990000, 18990000,
   'iPhone 15 - Chip A16 Bionic, Camera 48MP, Dynamic Island, USB-C',
   '{"ram": "6GB", "storage": "128GB", "screen": "6.1 inch", "battery": "3349 mAh", "chip": "A16 Bionic"}',
   35),

  -- iPhone 14 series (2022-2023)
  ('IP14PM-256', 'iPhone 14 Pro Max 256GB', 'iphone-14-pro-max-256gb',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   24990000, 22990000,
   'iPhone 14 Pro Max - Chip A16 Bionic, Camera 48MP, Dynamic Island',
   '{"ram": "6GB", "storage": "256GB", "screen": "6.7 inch", "battery": "4323 mAh", "chip": "A16 Bionic"}',
   12),

  ('IP14-128', 'iPhone 14 128GB', 'iphone-14-128gb',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   17990000, 16990000,
   'iPhone 14 - Chip A15 Bionic, Camera 12MP',
   '{"ram": "6GB", "storage": "128GB", "screen": "6.1 inch", "battery": "3279 mAh", "chip": "A15 Bionic"}',
   20),

  -- iPhone 13 series (2021-2022)
  ('IP13-128', 'iPhone 13 128GB', 'iphone-13-128gb',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   14990000, 13990000,
   'iPhone 13 - Chip A15 Bionic, Camera 12MP kép',
   '{"ram": "4GB", "storage": "128GB", "screen": "6.1 inch", "battery": "3240 mAh", "chip": "A15 Bionic"}',
   25),

  ('IP13-256', 'iPhone 13 256GB', 'iphone-13-256gb',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   16990000, 15990000,
   'iPhone 13 256GB - Chip A15 Bionic',
   '{"ram": "4GB", "storage": "256GB", "screen": "6.1 inch", "battery": "3240 mAh", "chip": "A15 Bionic"}',
   18);

-- ============================================================
-- PRODUCTS - SMARTPHONES (Samsung)
-- ============================================================
INSERT INTO products (sku, name, slug, brand_id, category_id, price, discount_price, description, specs, stock) VALUES
  -- Galaxy S24 series
  ('S24U-256', 'Samsung Galaxy S24 Ultra 256GB', 'samsung-galaxy-s24-ultra-256gb',
   (SELECT id FROM brands WHERE slug='samsung'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   29990000, 27990000,
   'Galaxy S24 Ultra - Snapdragon 8 Gen 3, Camera 200MP, S Pen tích hợp',
   '{"ram": "12GB", "storage": "256GB", "screen": "6.8 inch Dynamic AMOLED 2X", "battery": "5000 mAh", "chip": "Snapdragon 8 Gen 3"}',
   22),

  ('S24-256', 'Samsung Galaxy S24 256GB', 'samsung-galaxy-s24-256gb',
   (SELECT id FROM brands WHERE slug='samsung'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   20990000, 19490000,
   'Galaxy S24 - Exynos 2400, Camera 50MP, AI ProVisual Engine',
   '{"ram": "8GB", "storage": "256GB", "screen": "6.2 inch", "battery": "4000 mAh", "chip": "Exynos 2400"}',
   28),

  -- Galaxy Z series
  ('ZF5-256', 'Samsung Galaxy Z Fold5 256GB', 'samsung-galaxy-z-fold5-256gb',
   (SELECT id FROM brands WHERE slug='samsung'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   35990000, 32990000,
   'Galaxy Z Fold5 - Màn hình gập, Snapdragon 8 Gen 2, S Pen support',
   '{"ram": "12GB", "storage": "256GB", "screen": "7.6 inch (main) + 6.2 inch (cover)", "battery": "4400 mAh", "chip": "Snapdragon 8 Gen 2"}',
   10),

  -- Galaxy A series (mid-range)
  ('A54-128', 'Samsung Galaxy A54 5G 128GB', 'samsung-galaxy-a54-5g-128gb',
   (SELECT id FROM brands WHERE slug='samsung'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   9990000, 8990000,
   'Galaxy A54 5G - Exynos 1380, Camera 50MP, màn hình 120Hz',
   '{"ram": "8GB", "storage": "128GB", "screen": "6.4 inch Super AMOLED", "battery": "5000 mAh", "chip": "Exynos 1380"}',
   40),

  ('A34-128', 'Samsung Galaxy A34 5G 128GB', 'samsung-galaxy-a34-5g-128gb',
   (SELECT id FROM brands WHERE slug='samsung'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   7490000, 6990000,
   'Galaxy A34 5G - Dimensity 1080, Camera 48MP',
   '{"ram": "8GB", "storage": "128GB", "screen": "6.6 inch Super AMOLED", "battery": "5000 mAh", "chip": "Dimensity 1080"}',
   50);

-- ============================================================
-- PRODUCTS - SMARTPHONES (Xiaomi, Oppo, Vivo)
-- ============================================================
INSERT INTO products (sku, name, slug, brand_id, category_id, price, discount_price, description, specs, stock) VALUES
  -- Xiaomi
  ('X14-256', 'Xiaomi 14 256GB', 'xiaomi-14-256gb',
   (SELECT id FROM brands WHERE slug='xiaomi'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   18990000, 17490000,
   'Xiaomi 14 - Snapdragon 8 Gen 3, Camera Leica 50MP',
   '{"ram": "12GB", "storage": "256GB", "screen": "6.36 inch AMOLED", "battery": "4610 mAh", "chip": "Snapdragon 8 Gen 3"}',
   25),

  ('RN13P-256', 'Xiaomi Redmi Note 13 Pro 256GB', 'xiaomi-redmi-note-13-pro-256gb',
   (SELECT id FROM brands WHERE slug='xiaomi'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   7990000, 6990000,
   'Redmi Note 13 Pro - Snapdragon 7s Gen 2, Camera 200MP',
   '{"ram": "8GB", "storage": "256GB", "screen": "6.67 inch AMOLED", "battery": "5100 mAh", "chip": "Snapdragon 7s Gen 2"}',
   45),

  -- Oppo
  ('OF3-256', 'Oppo Find N3 256GB', 'oppo-find-n3-256gb',
   (SELECT id FROM brands WHERE slug='oppo'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   33990000, 31990000,
   'Find N3 - Màn hình gập, Snapdragon 8 Gen 2, Hasselblad Camera',
   '{"ram": "12GB", "storage": "256GB", "screen": "7.82 inch (main)", "battery": "4805 mAh", "chip": "Snapdragon 8 Gen 2"}',
   8),

  ('RA12-256', 'Oppo Reno 12 256GB', 'oppo-reno-12-256gb',
   (SELECT id FROM brands WHERE slug='oppo'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   10990000, 9990000,
   'Reno 12 - Dimensity 7300, Camera 50MP AI Portrait',
   '{"ram": "12GB", "storage": "256GB", "screen": "6.7 inch AMOLED", "battery": "5000 mAh", "chip": "Dimensity 7300"}',
   30),

  -- Vivo
  ('VX100P-256', 'Vivo X100 Pro 256GB', 'vivo-x100-pro-256gb',
   (SELECT id FROM brands WHERE slug='vivo'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   25990000, 23990000,
   'X100 Pro - Dimensity 9300, Camera Zeiss 50MP',
   '{"ram": "12GB", "storage": "256GB", "screen": "6.78 inch AMOLED", "battery": "5400 mAh", "chip": "Dimensity 9300"}',
   15),

  ('VY36-128', 'Vivo Y36 128GB', 'vivo-y36-128gb',
   (SELECT id FROM brands WHERE slug='vivo'),
   (SELECT id FROM categories WHERE slug='smartphone'),
   5490000, 4990000,
   'Y36 - Snapdragon 680, Camera 50MP, pin 5000mAh',
   '{"ram": "8GB", "storage": "128GB", "screen": "6.64 inch IPS", "battery": "5000 mAh", "chip": "Snapdragon 680"}',
   60);

-- ============================================================
-- PRODUCTS - LAPTOPS (MacBook, Dell, HP, Asus, Lenovo)
-- ============================================================
INSERT INTO products (sku, name, slug, brand_id, category_id, price, discount_price, description, specs, stock) VALUES
  -- MacBook
  ('MBP16-M3MAX', 'MacBook Pro 16" M3 Max 1TB', 'macbook-pro-16-m3-max-1tb',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='laptop'),
   99990000, 94990000,
   'MacBook Pro 16" - Chip M3 Max, 36GB RAM, 1TB SSD, màn hình Liquid Retina XDR',
   '{"processor": "Apple M3 Max 16-core", "ram": "36GB", "storage": "1TB SSD", "screen": "16.2 inch Liquid Retina XDR", "graphics": "M3 Max 40-core GPU"}',
   5),

  ('MBA15-M3', 'MacBook Air 15" M3 512GB', 'macbook-air-15-m3-512gb',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='laptop'),
   39990000, 37990000,
   'MacBook Air 15" - Chip M3, 16GB RAM, 512GB SSD, siêu mỏng nhẹ',
   '{"processor": "Apple M3 8-core", "ram": "16GB", "storage": "512GB SSD", "screen": "15.3 inch Liquid Retina", "graphics": "M3 10-core GPU"}',
   12),

  ('MBA13-M2', 'MacBook Air 13" M2 256GB', 'macbook-air-13-m2-256gb',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='laptop'),
   28990000, 26990000,
   'MacBook Air 13" - Chip M2, 8GB RAM, 256GB SSD',
   '{"processor": "Apple M2 8-core", "ram": "8GB", "storage": "256GB SSD", "screen": "13.6 inch Liquid Retina", "graphics": "M2 10-core GPU"}',
   20),

  -- Dell (Gaming & Business)
  ('DELL-G15', 'Dell G15 Gaming 5530', 'dell-g15-gaming-5530',
   (SELECT id FROM brands WHERE slug='dell'),
   (SELECT id FROM categories WHERE slug='laptop'),
   24990000, 22990000,
   'Dell G15 - Intel Core i7-13650HX, RTX 4060, màn hình 165Hz',
   '{"processor": "Intel Core i7-13650HX", "ram": "16GB DDR5", "storage": "512GB SSD", "screen": "15.6 inch FHD 165Hz", "graphics": "NVIDIA RTX 4060 8GB"}',
   15),

  ('DELL-XPS13', 'Dell XPS 13 Plus 9320', 'dell-xps-13-plus-9320',
   (SELECT id FROM brands WHERE slug='dell'),
   (SELECT id FROM categories WHERE slug='laptop'),
   42990000, 39990000,
   'Dell XPS 13 Plus - Intel Core i7-1360P, màn hình OLED 3.5K',
   '{"processor": "Intel Core i7-1360P", "ram": "32GB LPDDR5", "storage": "1TB SSD", "screen": "13.4 inch OLED 3.5K", "graphics": "Intel Iris Xe"}',
   8),

  -- HP
  ('HP-OMEN16', 'HP Omen 16 Gaming', 'hp-omen-16-gaming',
   (SELECT id FROM brands WHERE slug='hp'),
   (SELECT id FROM categories WHERE slug='laptop'),
   32990000, 29990000,
   'HP Omen 16 - AMD Ryzen 9 7940HS, RTX 4070, màn hình 240Hz',
   '{"processor": "AMD Ryzen 9 7940HS", "ram": "32GB DDR5", "storage": "1TB SSD", "screen": "16.1 inch QHD 240Hz", "graphics": "NVIDIA RTX 4070 8GB"}',
   10),

  ('HP-ENVY14', 'HP Envy 14', 'hp-envy-14',
   (SELECT id FROM brands WHERE slug='hp'),
   (SELECT id FROM categories WHERE slug='laptop'),
   26990000, 24990000,
   'HP Envy 14 - Intel Core i7-1355U, màn hình 2.8K OLED',
   '{"processor": "Intel Core i7-1355U", "ram": "16GB LPDDR5", "storage": "512GB SSD", "screen": "14 inch 2.8K OLED", "graphics": "Intel Iris Xe"}',
   12),

  -- Asus (Gaming & Content Creation)
  ('ASUS-ROG-S17', 'Asus ROG Strix Scar 17', 'asus-rog-strix-scar-17',
   (SELECT id FROM brands WHERE slug='asus'),
   (SELECT id FROM categories WHERE slug='laptop'),
   64990000, 59990000,
   'ROG Strix Scar 17 - Intel Core i9-13980HX, RTX 4090, màn hình 240Hz',
   '{"processor": "Intel Core i9-13980HX", "ram": "32GB DDR5", "storage": "2TB SSD", "screen": "17.3 inch QHD 240Hz", "graphics": "NVIDIA RTX 4090 16GB"}',
   5),

  ('ASUS-ZENBOOK14', 'Asus Zenbook 14 OLED', 'asus-zenbook-14-oled',
   (SELECT id FROM brands WHERE slug='asus'),
   (SELECT id FROM categories WHERE slug='laptop'),
   22990000, 20990000,
   'Zenbook 14 OLED - AMD Ryzen 7 7730U, màn hình 2.8K OLED',
   '{"processor": "AMD Ryzen 7 7730U", "ram": "16GB LPDDR5", "storage": "512GB SSD", "screen": "14 inch 2.8K OLED", "graphics": "AMD Radeon Graphics"}',
   18),

  -- Lenovo
  ('LNV-LEGION7', 'Lenovo Legion 7 Gaming', 'lenovo-legion-7-gaming',
   (SELECT id FROM brands WHERE slug='lenovo'),
   (SELECT id FROM categories WHERE slug='laptop'),
   54990000, 49990000,
   'Legion 7 - Intel Core i9-13900HX, RTX 4080, màn hình 240Hz',
   '{"processor": "Intel Core i9-13900HX", "ram": "32GB DDR5", "storage": "1TB SSD", "screen": "16 inch WQXGA 240Hz", "graphics": "NVIDIA RTX 4080 12GB"}',
   7),

  ('LNV-IDEAPAD5', 'Lenovo IdeaPad 5 Pro', 'lenovo-ideapad-5-pro',
   (SELECT id FROM brands WHERE slug='lenovo'),
   (SELECT id FROM categories WHERE slug='laptop'),
   18990000, 16990000,
   'IdeaPad 5 Pro - AMD Ryzen 7 7735HS, màn hình 2.5K',
   '{"processor": "AMD Ryzen 7 7735HS", "ram": "16GB DDR5", "storage": "512GB SSD", "screen": "14 inch 2.5K", "graphics": "AMD Radeon 680M"}',
   22);

-- ============================================================
-- PRODUCTS - TABLETS
-- ============================================================
INSERT INTO products (sku, name, slug, brand_id, category_id, price, discount_price, description, specs, stock) VALUES
  ('IPADPRO13-M4', 'iPad Pro 13" M4 512GB', 'ipad-pro-13-m4-512gb',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='tablet'),
   39990000, 37990000,
   'iPad Pro 13" - Chip M4, màn hình Tandem OLED, hỗ trợ Apple Pencil Pro',
   '{"processor": "Apple M4", "ram": "16GB", "storage": "512GB", "screen": "13 inch Tandem OLED", "connectivity": "Wi-Fi 6E + 5G"}',
   10),

  ('IPADAIR-M2', 'iPad Air 11" M2 256GB', 'ipad-air-11-m2-256gb',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='tablet'),
   19990000, 18490000,
   'iPad Air 11" - Chip M2, hỗ trợ Magic Keyboard',
   '{"processor": "Apple M2", "ram": "8GB", "storage": "256GB", "screen": "11 inch Liquid Retina", "connectivity": "Wi-Fi 6"}',
   15),

  ('GTAB-S9U', 'Samsung Galaxy Tab S9 Ultra', 'samsung-galaxy-tab-s9-ultra',
   (SELECT id FROM brands WHERE slug='samsung'),
   (SELECT id FROM categories WHERE slug='tablet'),
   28990000, 26990000,
   'Galaxy Tab S9 Ultra - Snapdragon 8 Gen 2, màn hình 14.6 inch, S Pen',
   '{"processor": "Snapdragon 8 Gen 2", "ram": "12GB", "storage": "256GB", "screen": "14.6 inch Dynamic AMOLED 2X", "connectivity": "Wi-Fi 6E + 5G"}',
   8);

-- ============================================================
-- PRODUCTS - ACCESSORIES
-- ============================================================
INSERT INTO products (sku, name, slug, brand_id, category_id, price, discount_price, description, specs, stock) VALUES
  -- AirPods
  ('APP2-USBC', 'AirPods Pro Gen 2 USB-C', 'airpods-pro-gen-2-usbc',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='accessory'),
   6990000, 6490000,
   'AirPods Pro Gen 2 - Active Noise Cancellation, Spatial Audio, USB-C',
   '{"type": "In-ear", "connectivity": "Bluetooth 5.3", "battery": "6 hours (ANC on)", "features": "ANC, Transparency Mode, Adaptive Audio"}',
   50),

  ('APM', 'AirPods Max', 'airpods-max',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='accessory'),
   14990000, 13990000,
   'AirPods Max - Over-ear, Spatial Audio, 20 giờ pin',
   '{"type": "Over-ear", "connectivity": "Bluetooth 5.0", "battery": "20 hours", "features": "ANC, Spatial Audio, Computational Audio"}',
   20),

  -- Chargers
  ('MAGSAFE2', 'MagSafe Charger 15W', 'magsafe-charger-15w',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='accessory'),
   1190000, NULL,
   'MagSafe Charger - Sạc không dây 15W cho iPhone 12 trở lên',
   '{"power": "15W", "type": "Wireless", "compatibility": "iPhone 12+, AirPods"}',
   100),

  -- Keyboards & Mouse
  ('MAGKB', 'Magic Keyboard for iPad Pro', 'magic-keyboard-ipad-pro',
   (SELECT id FROM brands WHERE slug='apple'),
   (SELECT id FROM categories WHERE slug='accessory'),
   9490000, 8990000,
   'Magic Keyboard - Bàn phím có trackpad cho iPad Pro',
   '{"compatibility": "iPad Pro 12.9/11 inch", "features": "Backlit keys, Trackpad, USB-C pass-through"}',
   25),

  ('LOGIMX3', 'Logitech MX Master 3S', 'logitech-mx-master-3s',
   (SELECT id FROM brands WHERE slug='logitech'),
   (SELECT id FROM categories WHERE slug='accessory'),
   2490000, 2190000,
   'MX Master 3S - Chuột không dây cao cấp, 8000 DPI',
   '{"dpi": "8000", "connectivity": "Bluetooth + USB-C", "battery": "70 days", "buttons": "7"}',
   40);

-- ============================================================
-- PROMOTIONS
-- ============================================================
INSERT INTO promotions (code, name, description, discount_type, discount_value, start_date, end_date, is_active, applicable_products) VALUES
  ('FLASH12', 'Flash Sale 12.12', 'Giảm 10% tất cả iPhone và Samsung', 'percentage', 10.00, 
   '2025-12-10 00:00:00', '2025-12-12 23:59:59', TRUE,
   ARRAY(SELECT id FROM products WHERE brand_id IN (SELECT id FROM brands WHERE slug IN ('apple', 'samsung')) AND category_id = (SELECT id FROM categories WHERE slug='smartphone'))),

  ('LAPTOP50', 'Giảm 5 triệu Laptop Gaming', 'Giảm 5 triệu cho laptop gaming', 'fixed_amount', 5000000.00,
   '2025-12-01 00:00:00', '2025-12-31 23:59:59', TRUE,
   ARRAY(SELECT id FROM products WHERE name ILIKE '%gaming%' AND category_id = (SELECT id FROM categories WHERE slug='laptop'))),

  ('COMBO-AIRPODS', 'Mua iPhone Tặng AirPods', 'Mua iPhone từ 20 triệu tặng AirPods Pro', 'bundle', 6990000.00,
   '2025-12-01 00:00:00', '2025-12-25 23:59:59', TRUE,
   ARRAY(SELECT id FROM products WHERE brand_id = (SELECT id FROM brands WHERE slug='apple') AND price >= 20000000));

-- ============================================================
-- VERIFICATION QUERIES
-- ============================================================

-- Count products by category
-- SELECT c.name, COUNT(p.id) as product_count
-- FROM categories c
-- LEFT JOIN products p ON c.id = p.category_id
-- GROUP BY c.name;

-- Count products by brand
-- SELECT b.name, COUNT(p.id) as product_count
-- FROM brands b
-- LEFT JOIN products p ON b.id = p.brand_id
-- GROUP BY b.name
-- ORDER BY product_count DESC;

-- Active promotions
-- SELECT * FROM v_active_promotions;

-- Search example (full-text search)
-- SELECT name, price FROM products WHERE search_vector @@ to_tsquery('simple', 'iphone');
