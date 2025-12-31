-- ============================================
-- SEED DATA FOR CHAT ASSISTANT DATABASE
-- Complete product catalog with Vietnamese data
-- ============================================

-- ============================================
-- 1. INSERT BRANDS
-- ============================================
INSERT INTO brands (name, slug, logo_url, country, description) VALUES
('Apple', 'apple', 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg', 'USA', 'Thiết kế đột phá, công nghệ tiên tiến'),
('Samsung', 'samsung', 'https://upload.wikimedia.org/wikipedia/commons/2/24/Samsung_Logo.svg', 'South Korea', 'Đa dạng sản phẩm, công nghệ hàng đầu'),
('Xiaomi', 'xiaomi', 'https://upload.wikimedia.org/wikipedia/commons/2/29/Xiaomi_logo.svg', 'China', 'Giá cả phải chăng, hiệu năng tốt'),
('OPPO', 'oppo', 'https://upload.wikimedia.org/wikipedia/commons/c/c4/OPPO_Logo_wiki.png', 'China', 'Camera chuyên nghiệp, sạc nhanh'),
('Dell', 'dell', 'https://upload.wikimedia.org/wikipedia/commons/4/48/Dell_Logo.svg', 'USA', 'Laptop doanh nghiệp, hiệu năng cao'),
('HP', 'hp', 'https://upload.wikimedia.org/wikipedia/commons/a/ad/HP_logo_2012.svg', 'USA', 'Đa dạng phân khúc, độ bền cao'),
('Asus', 'asus', 'https://upload.wikimedia.org/wikipedia/commons/2/2e/ASUS_Logo.svg', 'Taiwan', 'Gaming và đồ họa chuyên nghiệp'),
('Logitech', 'logitech', 'https://upload.wikimedia.org/wikipedia/commons/1/1a/Logitech_logo.svg', 'Switzerland', 'Phụ kiện máy tính chất lượng cao'),
('JBL', 'jbl', 'https://upload.wikimedia.org/wikipedia/commons/7/72/JBL_Logo.svg', 'USA', 'Âm thanh chất lượng cao'),
('Anker', 'anker', 'https://d2vcelvjdj7n25.cloudfront.net/image/anker-logo.png', 'China', 'Sạc dự phòng và phụ kiện điện tử'),
('Sony', 'sony', 'https://upload.wikimedia.org/wikipedia/commons/c/ca/Sony_logo.svg', 'Japan', 'Âm thanh và hình ảnh chuyên nghiệp'),
('Huawei', 'huawei', 'https://upload.wikimedia.org/wikipedia/commons/0/04/Huawei_Standard_logo.svg', 'China', 'Công nghệ 5G và AI tiên tiến');

-- ============================================
-- 2. INSERT CATEGORIES
-- ============================================
INSERT INTO categories (name, slug, icon, description, display_order) VALUES
('Điện thoại', 'dien-thoai', '📱', 'Smartphone các hãng: iPhone, Samsung, Xiaomi, OPPO', 1),
('Laptop', 'laptop', '💻', 'Laptop văn phòng, gaming, đồ họa chuyên nghiệp', 2),
('Tablet', 'tablet', '📲', 'Máy tính bảng iPad, Samsung Tab', 3),
('Phụ kiện', 'phu-kien', '🎧', 'Tai nghe, sạc dự phòng, chuột, bàn phím', 4),
('Đồng hồ thông minh', 'dong-ho', '⌚', 'Smartwatch Apple Watch, Samsung Galaxy Watch', 5);

-- ============================================
-- 3. INSERT PRODUCTS - SMARTPHONES
-- ============================================
INSERT INTO products (name, slug, sku, brand_id, category_id, price, discount_price, stock, short_description, full_description, specifications, images, main_image, is_featured, is_new) VALUES

-- iPhone
('iPhone 15 Pro Max 256GB', 'iphone-15-pro-max-256gb', 'IP15PM256', 1, 1, 34990000, 33990000, 25, 
'iPhone 15 Pro Max - Titan mạnh mẽ, camera 5x', 
'iPhone 15 Pro Max với chip A17 Pro mạnh mẽ, camera 48MP với zoom quang học 5x, khung titan bền bỉ, màn hình Super Retina XDR 6.7 inch',
'{"screen": "6.7 inch Super Retina XDR", "chip": "Apple A17 Pro", "ram": "8GB", "storage": "256GB", "camera": "48MP + 12MP + 12MP", "battery": "4422mAh", "os": "iOS 17"}',
'["https://cdn.tgdd.vn/Products/Images/42/305658/iphone-15-pro-max-blue-1.jpg", "https://cdn.tgdd.vn/Products/Images/42/305658/iphone-15-pro-max-blue-2.jpg"]',
'https://cdn.tgdd.vn/Products/Images/42/305658/iphone-15-pro-max-blue-1.jpg',
true, true),

('iPhone 14 128GB', 'iphone-14-128gb', 'IP14-128', 1, 1, 21990000, 19990000, 50, 
'iPhone 14 - Camera kép 12MP, A15 Bionic', 
'iPhone 14 với camera kép 12MP, chip A15 Bionic mạnh mẽ, màn hình 6.1 inch OLED, Face ID, hỗ trợ 5G',
'{"screen": "6.1 inch OLED", "chip": "Apple A15 Bionic", "ram": "6GB", "storage": "128GB", "camera": "12MP + 12MP", "battery": "3279mAh", "os": "iOS 17"}',
'["https://cdn.tgdd.vn/Products/Images/42/240259/iPhone-14-thumb-den-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/42/240259/iPhone-14-thumb-den-1.jpg',
true, false),

('iPhone 13 128GB', 'iphone-13-128gb', 'IP13-128', 1, 1, 17990000, 16490000, 30, 
'iPhone 13 - Hiệu năng ổn định, giá tốt', 
'iPhone 13 với chip A15 Bionic, camera kép 12MP, pin trâu, màn hình 6.1 inch Super Retina XDR',
'{"screen": "6.1 inch Super Retina XDR", "chip": "Apple A15 Bionic", "ram": "4GB", "storage": "128GB", "camera": "12MP + 12MP", "battery": "3240mAh", "os": "iOS 17"}',
'["https://cdn.tgdd.vn/Products/Images/42/223602/iphone-13-xanh-la-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/42/223602/iphone-13-xanh-la-1.jpg',
false, false),

-- Samsung
('Samsung Galaxy S24 Ultra 12GB 256GB', 'samsung-s24-ultra-256gb', 'SS24U256', 2, 1, 31990000, 29990000, 20, 
'Galaxy S24 Ultra - AI Phone, camera 200MP', 
'Samsung Galaxy S24 Ultra với camera 200MP, chip Snapdragon 8 Gen 3, màn hình Dynamic AMOLED 2X 6.8 inch, bút S Pen tích hợp, AI thông minh',
'{"screen": "6.8 inch Dynamic AMOLED 2X", "chip": "Snapdragon 8 Gen 3", "ram": "12GB", "storage": "256GB", "camera": "200MP + 50MP + 12MP + 10MP", "battery": "5000mAh", "os": "Android 14"}',
'["https://cdn.tgdd.vn/Products/Images/42/319881/samsung-galaxy-s24-ultra-xam-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/42/319881/samsung-galaxy-s24-ultra-xam-1.jpg',
true, true),

('Samsung Galaxy Z Fold5 12GB 256GB', 'samsung-z-fold5-256gb', 'SSZF5256', 2, 1, 40990000, 36990000, 10, 
'Galaxy Z Fold5 - Gập độc đáo, đa nhiệm', 
'Samsung Galaxy Z Fold5 màn hình gập 7.6 inch, chip Snapdragon 8 Gen 2, camera 50MP, hỗ trợ S Pen, đa nhiệm mạnh mẽ',
'{"screen": "7.6 inch AMOLED (gập)", "chip": "Snapdragon 8 Gen 2", "ram": "12GB", "storage": "256GB", "camera": "50MP + 12MP + 10MP", "battery": "4400mAh", "os": "Android 13"}',
'["https://cdn.tgdd.vn/Products/Images/42/309816/samsung-galaxy-z-fold5-kem-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/42/309816/samsung-galaxy-z-fold5-kem-1.jpg',
true, true),

('Samsung Galaxy A54 5G 8GB 128GB', 'samsung-a54-5g-128gb', 'SSA54128', 2, 1, 10490000, 9490000, 40, 
'Galaxy A54 - Camera 50MP, sạc nhanh 25W', 
'Samsung Galaxy A54 5G với camera 50MP OIS, chip Exynos 1380, màn hình Super AMOLED 6.4 inch 120Hz, pin 5000mAh',
'{"screen": "6.4 inch Super AMOLED 120Hz", "chip": "Exynos 1380", "ram": "8GB", "storage": "128GB", "camera": "50MP + 12MP + 5MP", "battery": "5000mAh", "os": "Android 13"}',
'["https://cdn.tgdd.vn/Products/Images/42/301570/samsung-galaxy-a54-5g-xanh-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/42/301570/samsung-galaxy-a54-5g-xanh-1.jpg',
false, false),

-- Xiaomi
('Xiaomi 14 Ultra 16GB 512GB', 'xiaomi-14-ultra-512gb', 'XM14U512', 3, 1, 28990000, 27490000, 15, 
'Xiaomi 14 Ultra - Camera Leica đỉnh cao', 
'Xiaomi 14 Ultra với camera Leica 50MP, chip Snapdragon 8 Gen 3, màn hình AMOLED 6.73 inch 120Hz, sạc nhanh 90W',
'{"screen": "6.73 inch AMOLED 120Hz", "chip": "Snapdragon 8 Gen 3", "ram": "16GB", "storage": "512GB", "camera": "50MP Leica + 50MP + 50MP + 50MP", "battery": "5000mAh", "os": "Android 14"}',
'["https://cdn.tgdd.vn/Products/Images/42/321774/xiaomi-14-ultra-den-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/42/321774/xiaomi-14-ultra-den-1.jpg',
true, true),

('Xiaomi Redmi Note 13 Pro 8GB 128GB', 'redmi-note-13-pro-128gb', 'RN13P128', 3, 1, 7490000, 6990000, 60, 
'Redmi Note 13 Pro - Camera 200MP, giá rẻ', 
'Xiaomi Redmi Note 13 Pro với camera 200MP, chip Snapdragon 7s Gen 2, màn hình AMOLED 6.67 inch 120Hz, sạc nhanh 67W',
'{"screen": "6.67 inch AMOLED 120Hz", "chip": "Snapdragon 7s Gen 2", "ram": "8GB", "storage": "128GB", "camera": "200MP + 8MP + 2MP", "battery": "5000mAh", "os": "Android 13"}',
'["https://cdn.tgdd.vn/Products/Images/42/313824/xiaomi-redmi-note-13-pro-tim-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/42/313824/xiaomi-redmi-note-13-pro-tim-1.jpg',
false, false),

-- OPPO
('OPPO Find N3 16GB 512GB', 'oppo-find-n3-512gb', 'OFN3512', 4, 1, 44990000, 41990000, 8, 
'OPPO Find N3 - Gập cao cấp, camera Hasselblad', 
'OPPO Find N3 màn hình gập 7.82 inch, chip Snapdragon 8 Gen 2, camera Hasselblad 48MP, thiết kế siêu mỏng nhẹ',
'{"screen": "7.82 inch AMOLED (gập)", "chip": "Snapdragon 8 Gen 2", "ram": "16GB", "storage": "512GB", "camera": "48MP Hasselblad + 48MP + 64MP", "battery": "4805mAh", "os": "Android 13"}',
'["https://cdn.tgdd.vn/Products/Images/42/314626/oppo-find-n3-vang-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/42/314626/oppo-find-n3-vang-1.jpg',
true, true),

('OPPO Reno11 F 5G 8GB 256GB', 'oppo-reno11-f-256gb', 'OR11F256', 4, 1, 8990000, 8490000, 35, 
'OPPO Reno11 F - Thiết kế mỏng, sạc nhanh', 
'OPPO Reno11 F 5G với camera 64MP, chip MediaTek Dimensity 7050, màn hình AMOLED 6.7 inch, sạc nhanh 67W',
'{"screen": "6.7 inch AMOLED", "chip": "MediaTek Dimensity 7050", "ram": "8GB", "storage": "256GB", "camera": "64MP + 8MP + 2MP", "battery": "5000mAh", "os": "Android 14"}',
'["https://cdn.tgdd.vn/Products/Images/42/320131/oppo-reno11-f-xanh-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/42/320131/oppo-reno11-f-xanh-1.jpg',
false, false);

-- ============================================
-- 4. INSERT PRODUCTS - LAPTOPS
-- ============================================
INSERT INTO products (name, slug, sku, brand_id, category_id, price, discount_price, stock, short_description, full_description, specifications, images, main_image, is_featured) VALUES

('MacBook Air M2 2022 13 inch 8GB 256GB', 'macbook-air-m2-256gb', 'MBAM2256', 1, 2, 28990000, 27490000, 20, 
'MacBook Air M2 - Mỏng nhẹ, hiệu năng đỉnh', 
'MacBook Air M2 2022 với chip Apple M2 8 nhân, màn hình Liquid Retina 13.6 inch, pin 18 giờ, thiết kế siêu mỏng 11.3mm',
'{"screen": "13.6 inch Liquid Retina", "cpu": "Apple M2 8-core", "ram": "8GB", "storage": "256GB SSD", "gpu": "8-core GPU", "weight": "1.24 kg", "os": "macOS"}',
'["https://cdn.tgdd.vn/Products/Images/44/289441/macbook-air-m2-2022-xam-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/44/289441/macbook-air-m2-2022-xam-1.jpg',
true),

('MacBook Pro 14 inch M3 Pro 18GB 512GB', 'macbook-pro-14-m3-pro-512gb', 'MBP14M3P', 1, 2, 54990000, 52990000, 10, 
'MacBook Pro M3 Pro - Chuyên nghiệp tối đa', 
'MacBook Pro 14 inch M3 Pro với chip M3 Pro 12 nhân, GPU 18 nhân, màn hình Liquid Retina XDR, pin 17 giờ, cổng Thunderbolt 4',
'{"screen": "14.2 inch Liquid Retina XDR", "cpu": "Apple M3 Pro 12-core", "ram": "18GB", "storage": "512GB SSD", "gpu": "18-core GPU", "weight": "1.55 kg", "os": "macOS"}',
'["https://cdn.tgdd.vn/Products/Images/44/314630/macbook-pro-14-inch-m3-pro-2023-xam-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/44/314630/macbook-pro-14-inch-m3-pro-2023-xam-1.jpg',
true),

('Dell XPS 13 9340 i7 16GB 512GB', 'dell-xps-13-i7-512gb', 'DXPS13I7', 5, 2, 35990000, 33990000, 15, 
'Dell XPS 13 - Ultrabook cao cấp Windows', 
'Dell XPS 13 9340 với Intel Core i7-1355U, RAM 16GB, màn hình FHD+ 13.4 inch, thiết kế viền mỏng, bàn phím backlit',
'{"screen": "13.4 inch FHD+", "cpu": "Intel Core i7-1355U", "ram": "16GB", "storage": "512GB SSD", "gpu": "Intel Iris Xe", "weight": "1.19 kg", "os": "Windows 11"}',
'["https://cdn.tgdd.vn/Products/Images/44/323614/dell-xps-13-9340-ultra-7-155h-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/44/323614/dell-xps-13-9340-ultra-7-155h-1.jpg',
false),

('Asus ROG Zephyrus G14 Ryzen 9 RTX 4060', 'asus-rog-g14-ryzen9-rtx4060', 'ASROGG14', 7, 2, 45990000, 43990000, 12, 
'Asus ROG G14 - Gaming compact, mạnh mẽ', 
'Asus ROG Zephyrus G14 với AMD Ryzen 9 7940HS, RTX 4060 8GB, màn hình QHD+ 165Hz, RGB AniMe Matrix, pin 76Wh',
'{"screen": "14 inch QHD+ 165Hz", "cpu": "AMD Ryzen 9 7940HS", "ram": "16GB", "storage": "1TB SSD", "gpu": "RTX 4060 8GB", "weight": "1.65 kg", "os": "Windows 11"}',
'["https://cdn.tgdd.vn/Products/Images/44/313157/asus-rog-zephyrus-g14-r9-7940hs-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/44/313157/asus-rog-zephyrus-g14-r9-7940hs-1.jpg',
true),

('HP Pavilion 15 i5 16GB 512GB', 'hp-pavilion-15-i5-512gb', 'HPP15I5', 6, 2, 16990000, 15490000, 30, 
'HP Pavilion 15 - Văn phòng đa năng, giá tốt', 
'HP Pavilion 15 với Intel Core i5-1335U, RAM 16GB, màn hình FHD 15.6 inch, pin 41Wh, thiết kế thanh lịch',
'{"screen": "15.6 inch FHD", "cpu": "Intel Core i5-1335U", "ram": "16GB", "storage": "512GB SSD", "gpu": "Intel Iris Xe", "weight": "1.75 kg", "os": "Windows 11"}',
'["https://cdn.tgdd.vn/Products/Images/44/317582/hp-pavilion-15-eg2081tu-i5-7c0w5pa-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/44/317582/hp-pavilion-15-eg2081tu-i5-7c0w5pa-1.jpg',
false);

-- ============================================
-- 5. INSERT PRODUCTS - TABLETS
-- ============================================
INSERT INTO products (name, slug, sku, brand_id, category_id, price, discount_price, stock, short_description, full_description, specifications, images, main_image, is_featured) VALUES

('iPad Pro M2 11 inch WiFi 128GB', 'ipad-pro-m2-11-128gb', 'IPM2-11-128', 1, 3, 23990000, 22490000, 18, 
'iPad Pro M2 - Chip M2 mạnh mẽ, Apple Pencil', 
'iPad Pro M2 11 inch với chip Apple M2, màn hình Liquid Retina 11 inch, hỗ trợ Apple Pencil 2, Magic Keyboard, Face ID',
'{"screen": "11 inch Liquid Retina", "chip": "Apple M2", "ram": "8GB", "storage": "128GB", "camera": "12MP + 10MP", "battery": "28.65Wh", "os": "iPadOS 17"}',
'["https://cdn.tgdd.vn/Products/Images/522/305879/ipad-pro-m2-11-inch-wifi-128gb-xam-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/522/305879/ipad-pro-m2-11-inch-wifi-128gb-xam-1.jpg',
true),

('iPad Air 5 M1 10.9 inch WiFi 64GB', 'ipad-air-5-m1-64gb', 'IPA5M164', 1, 3, 16990000, 15490000, 25, 
'iPad Air 5 - Chip M1, thiết kế mỏng nhẹ', 
'iPad Air 5 với chip Apple M1, màn hình Liquid Retina 10.9 inch, Touch ID, hỗ trợ Apple Pencil 2 và Magic Keyboard',
'{"screen": "10.9 inch Liquid Retina", "chip": "Apple M1", "ram": "8GB", "storage": "64GB", "camera": "12MP + 12MP", "battery": "28.6Wh", "os": "iPadOS 17"}',
'["https://cdn.tgdd.vn/Products/Images/522/274443/ipad-air-5-xanh-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/522/274443/ipad-air-5-xanh-1.jpg',
false),

('iPad Gen 10 10.9 inch WiFi 64GB', 'ipad-gen-10-64gb', 'IPG10-64', 1, 3, 11990000, 10990000, 40, 
'iPad Gen 10 - Màn hình lớn, giá tốt nhất', 
'iPad Gen 10 với chip A14 Bionic, màn hình Liquid Retina 10.9 inch, USB-C, camera 12MP, Touch ID',
'{"screen": "10.9 inch Liquid Retina", "chip": "Apple A14 Bionic", "ram": "4GB", "storage": "64GB", "camera": "12MP + 12MP", "battery": "28.6Wh", "os": "iPadOS 17"}',
'["https://cdn.tgdd.vn/Products/Images/522/289885/ipad-gen-10-xanh-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/522/289885/ipad-gen-10-xanh-1.jpg',
false),

('Samsung Galaxy Tab S9 Ultra 12GB 256GB', 'samsung-tab-s9-ultra-256gb', 'SGTS9U256', 2, 3, 27990000, 25990000, 10, 
'Galaxy Tab S9 Ultra - Màn hình 14.6 inch khổng lồ', 
'Samsung Galaxy Tab S9 Ultra với màn hình Dynamic AMOLED 2X 14.6 inch, chip Snapdragon 8 Gen 2, S Pen tích hợp, chống nước IP68',
'{"screen": "14.6 inch Dynamic AMOLED 2X", "chip": "Snapdragon 8 Gen 2", "ram": "12GB", "storage": "256GB", "camera": "13MP + 8MP", "battery": "11200mAh", "os": "Android 13"}',
'["https://cdn.tgdd.vn/Products/Images/522/309816/samsung-galaxy-tab-s9-ultra-den-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/522/309816/samsung-galaxy-tab-s9-ultra-den-1.jpg',
true),

('Samsung Galaxy Tab A9+ WiFi 64GB', 'samsung-tab-a9-plus-64gb', 'SGTA9P64', 2, 3, 5490000, 4990000, 50, 
'Galaxy Tab A9+ - Giải trí gia đình, giá rẻ', 
'Samsung Galaxy Tab A9+ với màn hình 11 inch, chip Snapdragon 695, loa kép Dolby Atmos, pin 7040mAh',
'{"screen": "11 inch TFT", "chip": "Snapdragon 695", "ram": "4GB", "storage": "64GB", "camera": "8MP + 5MP", "battery": "7040mAh", "os": "Android 13"}',
'["https://cdn.tgdd.vn/Products/Images/522/312176/samsung-galaxy-tab-a9-plus-xam-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/522/312176/samsung-galaxy-tab-a9-plus-xam-1.jpg',
false),

('Xiaomi Pad 6 8GB 128GB', 'xiaomi-pad-6-128gb', 'XMP6128', 3, 3, 7990000, 7490000, 30, 
'Xiaomi Pad 6 - Màn hình 144Hz, hiệu năng tốt', 
'Xiaomi Pad 6 với màn hình 11 inch 144Hz, chip Snapdragon 870, loa 4 kênh Dolby Atmos, pin 8840mAh',
'{"screen": "11 inch LCD 144Hz", "chip": "Snapdragon 870", "ram": "8GB", "storage": "128GB", "camera": "13MP + 8MP", "battery": "8840mAh", "os": "Android 13"}',
'["https://cdn.tgdd.vn/Products/Images/522/308734/xiaomi-pad-6-xam-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/522/308734/xiaomi-pad-6-xam-1.jpg',
false);

-- ============================================
-- 6. INSERT PRODUCTS - ACCESSORIES
-- ============================================
INSERT INTO products (name, slug, sku, brand_id, category_id, price, discount_price, stock, short_description, full_description, specifications, images, main_image, is_bestseller) VALUES

('AirPods Pro 2 USB-C', 'airpods-pro-2-usbc', 'APP2USBC', 1, 4, 6490000, 5990000, 100, 
'AirPods Pro 2 - Chống ồn chủ động đỉnh cao', 
'AirPods Pro 2 với chip H2, chống ồn chủ động, âm thanh Adaptive, cổng sạc USB-C, pin 30 giờ với case',
'{"type": "In-ear", "connection": "Bluetooth 5.3", "noise_cancelling": "Có (ANC)", "battery": "6h (30h với case)", "water_resistance": "IPX4", "chip": "Apple H2"}',
'["https://cdn.tgdd.vn/Products/Images/54/325603/tai-nghe-bluetooth-airpods-pro-2-usb-c-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/54/325603/tai-nghe-bluetooth-airpods-pro-2-usb-c-1.jpg',
true),

('Samsung Galaxy Buds2 Pro', 'samsung-buds2-pro', 'SGB2PRO', 2, 4, 4490000, 3990000, 80, 
'Galaxy Buds2 Pro - Chống ồn thông minh', 
'Samsung Galaxy Buds2 Pro với Hi-Fi 24bit, chống ồn ANC thông minh, 360 Audio, pin 29 giờ, chống nước IPX7',
'{"type": "In-ear", "connection": "Bluetooth 5.3", "noise_cancelling": "Có (ANC)", "battery": "5h (29h với case)", "water_resistance": "IPX7", "audio": "Hi-Fi 24bit"}',
'["https://cdn.tgdd.vn/Products/Images/54/289781/samsung-galaxy-buds2-pro-den-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/54/289781/samsung-galaxy-buds2-pro-den-1.jpg',
true),

('Sony WH-1000XM5', 'sony-wh-1000xm5', 'SONYWH5', 11, 4, 8990000, 7990000, 40, 
'Sony WH-1000XM5 - Chống ồn tốt nhất', 
'Sony WH-1000XM5 với 8 micro chống ồn, LDAC Hi-Res, pin 30 giờ, sạc nhanh 3 phút = 3 giờ nghe',
'{"type": "Over-ear", "connection": "Bluetooth 5.2", "noise_cancelling": "Có (ANC cao cấp)", "battery": "30h", "codec": "LDAC, AAC, SBC", "weight": "250g"}',
'["https://cdn.tgdd.vn/Products/Images/54/288781/sony-wh-1000xm5-bac-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/54/288781/sony-wh-1000xm5-bac-1.jpg',
true),

('JBL Flip 6 Bluetooth Speaker', 'jbl-flip-6', 'JBLF6', 9, 4, 3290000, 2990000, 60, 
'JBL Flip 6 - Loa Bluetooth bass mạnh', 
'JBL Flip 6 với công suất 30W, chống nước IP67, PartyBoost kết nối nhiều loa, pin 12 giờ',
'{"type": "Bluetooth Speaker", "power": "30W", "battery": "12h", "water_resistance": "IP67", "connection": "Bluetooth 5.1", "weight": "550g"}',
'["https://cdn.tgdd.vn/Products/Images/2162/278068/loa-bluetooth-jbl-flip-6-xanh-den-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/2162/278068/loa-bluetooth-jbl-flip-6-xanh-den-1.jpg',
true),

('Anker PowerCore 20000mAh 22.5W', 'anker-powercore-20000', 'ANK20K', 10, 4, 990000, 890000, 150, 
'Anker 20000mAh - Sạc nhanh 22.5W', 
'Sạc dự phòng Anker PowerCore 20000mAh với sạc nhanh 22.5W, 2 cổng USB, 1 cổng USB-C, công nghệ PowerIQ',
'{"capacity": "20000mAh", "power": "22.5W", "ports": "2x USB-A, 1x USB-C", "input": "USB-C 18W", "weight": "343g", "technology": "PowerIQ 3.0"}',
'["https://cdn.tgdd.vn/Products/Images/57/238768/sac-du-phong-polymer-20000mah-type-c-22-5w-anker-powercore-a1287-den-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/57/238768/sac-du-phong-polymer-20000mah-type-c-22-5w-anker-powercore-a1287-den-1.jpg',
true),

('Logitech MX Master 3S', 'logitech-mx-master-3s', 'LOGMX3S', 8, 4, 2490000, 2290000, 50, 
'Logitech MX Master 3S - Chuột văn phòng cao cấp', 
'Logitech MX Master 3S với cảm biến 8000 DPI, cuộn ngang, kết nối 3 thiết bị, pin 70 ngày, sạc USB-C',
'{"type": "Wireless Mouse", "sensor": "8000 DPI", "connection": "Bluetooth + USB Receiver", "battery": "70 days", "buttons": "7 buttons", "weight": "141g"}',
'["https://cdn.tgdd.vn/Products/Images/86/289608/logitech-mx-master-3s-xam-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/86/289608/logitech-mx-master-3s-xam-1.jpg',
false),

('Logitech G502 X Lightspeed', 'logitech-g502-x', 'LOGG502X', 8, 4, 3290000, 2990000, 35, 
'Logitech G502 X - Chuột gaming cao cấp', 
'Logitech G502 X Lightspeed với cảm biến HERO 25K, switch quang học, RGB LIGHTSYNC, pin 120 giờ',
'{"type": "Gaming Mouse", "sensor": "HERO 25K DPI", "connection": "Wireless Lightspeed", "battery": "120h", "buttons": "13 buttons", "weight": "102g"}',
'["https://cdn.tgdd.vn/Products/Images/86/293147/chuot-khong-day-gaming-logitech-g502-x-lightspeed-den-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/86/293147/chuot-khong-day-gaming-logitech-g502-x-lightspeed-den-1.jpg',
false),

('Apple Magic Keyboard cho iPad Pro', 'apple-magic-keyboard-ipad', 'AMKIPAD', 1, 4, 8690000, 7990000, 25, 
'Magic Keyboard - Bàn phím iPad Pro cao cấp', 
'Apple Magic Keyboard với trackpad, phím cơ học, cổng USB-C sạc, thiết kế floating cantilevered, tương thích iPad Pro',
'{"type": "Keyboard", "connection": "Smart Connector", "backlight": "Có", "trackpad": "Có", "port": "USB-C", "compatible": "iPad Pro 11/12.9 inch"}',
'["https://cdn.tgdd.vn/Products/Images/522/227935/ban-phim-apple-magic-keyboard-cho-ipad-pro-11-inch-2020-den-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/522/227935/ban-phim-apple-magic-keyboard-cho-ipad-pro-11-inch-2020-den-1.jpg',
false),

('Anker 735 GaNPrime 65W 3 Ports', 'anker-735-65w', 'ANK735', 10, 4, 1290000, 1190000, 80, 
'Anker 65W GaN - Sạc 3 thiết bị cùng lúc', 
'Củ sạc Anker 735 GaN Prime 65W với 2 cổng USB-C và 1 USB-A, công nghệ GaN nhỏ gọn, ActiveShield 2.0',
'{"power": "65W", "ports": "2x USB-C, 1x USB-A", "technology": "GaN Prime", "protection": "ActiveShield 2.0", "size": "34 x 32 x 38mm", "weight": "112g"}',
'["https://cdn.tgdd.vn/Products/Images/58/302650/anker-735-ganprime-65w-den-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/58/302650/anker-735-ganprime-65w-den-1.jpg',
true),

('Apple Pencil 2', 'apple-pencil-2', 'APCL2', 1, 4, 3490000, 3290000, 60, 
'Apple Pencil 2 - Bút cảm ứng chính hãng', 
'Apple Pencil thế hệ 2 với sạc không dây, nhấn đúp đổi công cụ, độ nhạy áp lực, độ trễ thấp, tương thích iPad Pro/Air',
'{"type": "Stylus Pen", "pressure": "Có", "tilt": "Có", "charging": "Wireless", "battery": "12h", "compatible": "iPad Pro, iPad Air"}',
'["https://cdn.tgdd.vn/Products/Images/522/313735/but-cam-ung-apple-pencil-2-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/522/313735/but-cam-ung-apple-pencil-2-1.jpg',
false),

('Asus ROG Chakram X Gaming Mouse', 'asus-rog-chakram-x', 'ASROGCX', 7, 4, 3990000, 3690000, 20, 
'Asus ROG Chakram X - Chuột gaming RGB đỉnh cao', 
'Asus ROG Chakram X với joystick 4 hướng, cảm biến 36000 DPI, RGB Aura Sync, pin 119 giờ, sạc không dây Qi',
'{"type": "Gaming Mouse", "sensor": "36000 DPI", "connection": "Wireless + Wired", "battery": "119h", "buttons": "9 + joystick", "weight": "121g"}',
'["https://cdn.tgdd.vn/Products/Images/86/289345/chuot-gaming-asus-rog-chakram-x-1.jpg"]',
'https://cdn.tgdd.vn/Products/Images/86/289345/chuot-gaming-asus-rog-chakram-x-1.jpg',
false);

-- ============================================
-- 7. INSERT PROMOTIONS
-- ============================================
INSERT INTO promotions (name, code, description, discount_type, discount_value, min_purchase_amount, start_date, end_date, is_active) VALUES

('Flash Sale Cuối Tuần', 'FLASHSALE', 'Giảm 10% cho đơn hàng từ 10 triệu', 'percentage', 10, 10000000, '2025-12-01', '2025-12-31', true),

('Giảm Giá Mùa Đông', 'WINTER2025', 'Giảm 1 triệu cho đơn hàng từ 20 triệu', 'fixed', 1000000, 20000000, '2025-12-01', '2026-01-31', true),

('Combo Laptop + Phụ Kiện', 'COMBO50', 'Mua laptop tặng phụ kiện giảm 50%', 'percentage', 50, 15000000, '2025-12-01', '2025-12-25', true),

('Tri Ân Khách Hàng VIP', 'VIP500K', 'Giảm 500K cho khách VIP', 'fixed', 500000, 5000000, '2025-12-01', '2026-12-31', true),

('Mua 2 Tặng 1', 'BUY2GET1', 'Mua 2 sản phẩm phụ kiện tặng 1', 'bundle', 0, 0, '2025-12-09', '2025-12-15', true);

-- ============================================
-- 8. LINK PRODUCTS TO PROMOTIONS
-- ============================================
INSERT INTO product_promotions (product_id, promotion_id) VALUES
-- Flash Sale applies to flagship phones
(1, 1), (4, 1), (7, 1), (9, 1),
-- Winter discount for laptops
(12, 2), (13, 2), (14, 2), (15, 2), (16, 2),
-- Combo laptop + accessories
(12, 3), (13, 3), (14, 3), (22, 3), (23, 3), (24, 3),
-- VIP discount for premium products
(1, 4), (5, 4), (7, 4), (12, 4), (13, 4), (18, 4),
-- Buy 2 Get 1 for accessories
(22, 5), (23, 5), (24, 5), (25, 5), (26, 5), (27, 5), (28, 5), (29, 5), (30, 5), (31, 5), (32, 5);

-- ============================================
-- 9. INSERT SAMPLE CUSTOMERS
-- ============================================
INSERT INTO customers (zalo_user_id, phone_number, full_name, display_name, total_orders, total_spent, loyalty_points) VALUES
('zalo_001', '0901234567', 'Nguyễn Văn An', 'An Nguyễn', 5, 150000000, 1500),
('zalo_002', '0912345678', 'Trần Thị Bình', 'Bình Trần', 3, 80000000, 800),
('zalo_003', '0923456789', 'Lê Văn Cường', 'Cường Lê', 8, 200000000, 2000),
('zalo_004', '0934567890', 'Phạm Thị Dung', 'Dung Phạm', 2, 45000000, 450);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Count products by category
SELECT c.name, COUNT(p.id) as product_count
FROM categories c
LEFT JOIN products p ON c.id = p.category_id
GROUP BY c.name
ORDER BY product_count DESC;

-- Products with active promotions
SELECT 
    p.name, 
    p.price,
    pr.name as promotion_name,
    pr.discount_type,
    pr.discount_value
FROM products p
JOIN product_promotions pp ON p.id = pp.product_id
JOIN promotions pr ON pp.promotion_id = pr.id
WHERE pr.is_active = true
ORDER BY p.name;

-- Top 10 most expensive products
SELECT name, brand_id, price, discount_price 
FROM products 
ORDER BY price DESC 
LIMIT 10;

-- Stock summary
SELECT 
    CASE 
        WHEN stock = 0 THEN 'Hết hàng'
        WHEN stock < 10 THEN 'Sắp hết'
        WHEN stock < 30 THEN 'Còn ít'
        ELSE 'Còn nhiều'
    END as stock_status,
    COUNT(*) as product_count
FROM products
GROUP BY stock_status
ORDER BY stock_status;
