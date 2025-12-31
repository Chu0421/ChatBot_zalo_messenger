# 🚀 AI ASSISTANT IMPROVEMENT PLAN

**Ngày tạo:** 02/12/2025  
**Mục tiêu:** Khắc phục vấn đề AI trả lời rập khuôn, mở rộng khả năng AI đọc ảnh và tư vấn sản phẩm linh hoạt

---

## 📋 MỤC LỤC

1. [Phân tích vấn đề hiện tại](#1-phân-tích-vấn-đề-hiện-tại)
2. [Roadmap chi tiết](#2-roadmap-chi-tiết)
3. [Checklist theo dõi tiến độ](#3-checklist-theo-dõi-tiến-độ)
4. [Chi tiết implementation từng bước](#4-chi-tiết-implementation-từng-bước)
5. [Testing plan](#5-testing-plan)

---

## 1. PHÂN TÍCH VẤN ĐỀ HIỆN TẠI

### 🔴 Vấn đề 1: Database sản phẩm quá ít (5 sản phẩm)

**Hiện trạng:**

```javascript
// services/ai-service/src/config/products.config.js
PRODUCTS = [
  iPhone 15 Pro Max,
  Samsung Galaxy S24 Ultra,
  MacBook Air M2,
  Dell Inspiron 3520,
  AirPods Pro Gen 2
]
```

**Hậu quả:**

- ❌ Khách hỏi iPhone 17, 16, 14, 13, 12 → AI không biết
- ❌ Khách hỏi Xiaomi, Oppo, Vivo, Realme → AI không biết
- ❌ Khách hỏi phụ kiện (sạc, tai nghe, ốp lưng) → Chỉ có AirPods
- ❌ Khách hỏi laptop gaming, MacBook Pro → Không có

**Giải pháp:**

1. ✅ **Sử dụng PostgreSQL database** (thay vì hardcode)
2. Tạo schema đầy đủ: products, categories, brands, promotions, inventory
3. Seed data 100+ sản phẩm thực tế
4. AI service query database realtime qua API
5. Dễ dàng cập nhật/thêm sản phẩm mới mà không cần deploy lại code

---

### 🔴 Vấn đề 2: AI không đọc được ảnh

**Hiện trạng:**

- ✅ Backend đã parse image URL từ Zalo
- ✅ Backend đã pass `imageUrl` vào AI service
- ✅ AI service đã implement vision API format
- ❌ **NHƯNG CHƯA TEST** → Không biết có work không

**Lý do có thể fail:**

1. **Zalo image URL có auth** → GPT-4o không truy cập được (401/403 error)
2. **CORS policy** → Image bị block cross-origin
3. **URL expired** → Zalo image chỉ valid trong thời gian ngắn
4. **Format không đúng** → GPT-4o cần URL public hoặc base64

**Giải pháp:**

1. **Test với Zalo image URL thực tế** → Log ra để xem format
2. **Nếu fail → Download image về server** (axios download)
3. **Upload lên CDN public** (Cloudinary miễn phí 25GB)
4. **Hoặc convert base64** (nếu ảnh < 5MB)

---

### 🔴 Vấn đề 3: Prompt quá cứng nhắc

**Hiện trạng:**

```javascript
// Prompt fix format:
"Dạ có ạ! Em xin tư vấn anh/chị:
📱 Laptop Dell Inspiron 3520 - 12 triệu
   • Chip Intel Gen 12, RAM 8GB..."
```

**Hậu quả:**

- ❌ Mọi câu trả lời giống nhau (robot)
- ❌ Không linh hoạt theo context
- ❌ Khách hỏi ngắn "có ip15 ko?" → AI vẫn trả lời dài format phức tạp

**Giải pháp:**

1. **Rút gọn prompt** → Chỉ đưa guidelines, không fix format
2. **Thêm instruction linh hoạt**:
   - "Trả lời ngắn nếu câu hỏi đơn giản"
   - "Trả lời dài nếu cần tư vấn chi tiết"
   - "Match tone của khách hàng"
3. **Bỏ ví dụ cụ thể** → AI tự quyết định format

---

### 🔴 Vấn đề 4: Không có external knowledge

**Hiện trạng:**

- AI chỉ biết data trong `products.config.js`
- Không thể search Google
- Không biết tin tức mới

**Hậu quả:**

- ❌ Khách hỏi "iPhone 17 ra chưa?" → AI không biết (tin tức 2025)
- ❌ Khách hỏi "Review iPhone 15 thế nào?" → AI không có data
- ❌ Khách hỏi "Giá ở shop khác?" → AI không biết

**Giải pháp (Future):**

1. Google Search API (sẽ làm sau)
2. Web scraping giá competitor
3. Vector database với product reviews

---

## 2. ROADMAP CHI TIẾT

### 🎯 PHASE 1: SETUP POSTGRESQL DATABASE (60 phút)

**Mục tiêu:** Xây dựng database thật cho sản phẩm

**Steps:**

1. ✅ Setup PostgreSQL database

   - Install PostgreSQL (hoặc dùng Docker)
   - Tạo database: `chat_assistant_db`
   - Tạo user và grant permissions

2. ✅ Tạo database schema:

   ```sql
   -- Tables: brands, categories, products, promotions, inventory
   -- Relations: products -> brands, products -> categories
   ```

3. ✅ Seed initial data:

   - 100+ sản phẩm thực tế
   - Categories: smartphones, laptops, tablets, accessories
   - Brands: Apple, Samsung, Xiaomi, Oppo, Vivo, Asus, HP, Dell, Lenovo
   - Price range: 3tr - 100tr

4. ✅ Tạo database service trong AI service:

   - Connection pool với pg
   - CRUD operations
   - Search/filter functions

5. ✅ Update AI service để query database thay vì hardcode
   - Thay `products.config.js` bằng database queries
   - Cache results để optimize performance

**Files sẽ tạo/sửa:**

- `database/schema.sql` (NEW - Database schema)
- `database/seed.sql` (NEW - Initial data)
- `services/ai-service/src/db/connection.js` (NEW)
- `services/ai-service/src/db/products.repository.js` (NEW)
- `services/ai-service/src/services/azure-ai.service.js` (UPDATE - query DB)
- `services/ai-service/.env` (ADD - PostgreSQL credentials)
- `services/ai-service/package.json` (ADD - pg package)

**Expected result:**

- ✅ AI query database realtime
- ✅ Dễ dàng thêm/sửa/xóa sản phẩm
- ✅ Khách hỏi 100+ sản phẩm đều có
- ✅ Admin có thể quản lý inventory

---

### 🎯 PHASE 2: FIX AI VISION (45 phút)

**Mục tiêu:** AI đọc được ảnh từ Zalo

**Steps:**

1. ✅ Test Zalo image URL → Log ra format
2. ✅ Implement image downloader:

   ```javascript
   // server/utils/image-downloader.js
   async function downloadAndUploadImage(zaloImageUrl) {
     // 1. Download from Zalo
     const response = await axios.get(zaloImageUrl, {
       responseType: "arraybuffer",
     });

     // 2. Upload to Cloudinary
     const publicUrl = await uploadToCloudinary(response.data);

     return publicUrl;
   }
   ```

3. ✅ Setup Cloudinary account (free tier)
4. ✅ Modify backend để process image URL trước khi gửi AI
5. ✅ Test với ảnh thật từ Zalo

**Files sẽ chỉnh sửa:**

- `server/utils/image-downloader.js` (NEW)
- `server/index.js` (UPDATE - process image before AI)
- `server/.env` (ADD - Cloudinary credentials)
- `server/package.json` (ADD - cloudinary package)

**Expected result:**

- ✅ Khách gửi ảnh → AI mô tả được nội dung
- ✅ Khách gửi ảnh sản phẩm → AI nhận diện và tư vấn
- ✅ No more 401/403 errors

---

### 🎯 PHASE 3: RÚT GỌN PROMPT (20 phút)

**Mục tiêu:** AI trả lời tự nhiên hơn, không rập khuôn

**Steps:**

1. ✅ Refactor `sales-prompt.js`:

   ```javascript
   // CŨ:
   "Dạ có ạ! Em xin tư vấn anh/chị:
   📱 Laptop Dell..."

   // MỚI:
   "Trả lời tự nhiên, linh hoạt theo context.
   Ngắn gọn nếu câu hỏi đơn giản.
   Chi tiết nếu cần tư vấn."
   ```

2. ✅ Bỏ ví dụ cụ thể → Thay bằng guidelines
3. ✅ Thêm instruction về tone matching
4. ✅ Test với nhiều loại câu hỏi

**Files sẽ chỉnh sửa:**

- `services/ai-service/src/prompts/sales-prompt.js` (REFACTOR)
- `services/ai-service/src/prompts/marketing-prompt.js` (REFACTOR)
- `services/ai-service/src/prompts/support-prompt.js` (REFACTOR)

**Expected result:**

- ✅ Câu trả lời đa dạng, không giống nhau
- ✅ AI match tone của khách hàng
- ✅ Trả lời ngắn khi câu hỏi đơn giản

---

### 🎯 PHASE 4: DYNAMIC PRODUCT SEARCH (30 phút)

**Mục tiêu:** AI có thể search/filter products từ PostgreSQL

**Steps:**

1. ✅ Implement advanced SQL queries trong repository:

   ```javascript
   // Fuzzy search với ILIKE
   searchProducts("ip15") → SELECT * FROM products WHERE name ILIKE '%ip15%'

   // Price range
   searchByPriceRange(10000000, 20000000)

   // Multi-filter
   searchAdvanced({ category: 'smartphone', brand: 'Apple', maxPrice: 30000000 })

   // Full-text search (PostgreSQL tsvector)
   fullTextSearch("iphone camera tốt")
   ```

2. ✅ Optimize với database indexes:

   - Index on name, brand, category, price
   - GIN index cho full-text search

3. ✅ Cache strategy với Redis (optional)

4. ✅ Test với câu hỏi phức tạp

**Files sẽ chỉnh sửa:**

- `services/ai-service/src/db/products.repository.js` (ADD - advanced queries)
- `database/schema.sql` (ADD - indexes, full-text search)
- `services/ai-service/src/services/azure-ai.service.js` (UPDATE - use repository)

**Expected result:**

- ✅ Khách hỏi "điện thoại dưới 10 triệu" → AI list ra
- ✅ Khách hỏi "ip15" → AI hiểu là iPhone 15
- ✅ Khách hỏi "laptop gaming" → AI filter đúng category

---

### 🎯 PHASE 5: FALLBACK THÔNG MINH (20 phút)

**Mục tiêu:** AI gợi ý sản phẩm thay thế khi không có sản phẩm khách hỏi

**Steps:**

1. ✅ Implement similarity matching:
   ```javascript
   // Khách hỏi "iPhone 17" (không có)
   findSimilarProducts("iPhone 17") → [iPhone 15 Pro Max, iPhone 16 Pro Max]
   ```
2. ✅ Update prompt với instruction:
   - "Nếu không có sản phẩm khách hỏi, gợi ý sản phẩm tương tự"
   - "Giải thích lý do gợi ý"
3. ✅ Test với sản phẩm không tồn tại

**Files sẽ chỉnh sửa:**

- `services/ai-service/src/config/products.config.js` (ADD - similarity function)
- `services/ai-service/src/prompts/sales-prompt.js` (UPDATE)

**Expected result:**

- ✅ Khách hỏi "iPhone 17" → "Hiện chưa có iPhone 17, em gợi ý iPhone 15 Pro Max..."
- ✅ Khách hỏi sản phẩm ngừng bán → Gợi ý thay thế

---

## 3. CHECKLIST THEO DÕI TIẾN ĐỘ

### Phase 1: Setup PostgreSQL Database ⏳

- [ ] Install PostgreSQL (hoặc Docker)
- [ ] Tạo database `chat_assistant_db`
- [ ] Tạo schema: brands, categories, products, promotions
- [ ] Seed data: 100+ sản phẩm
- [ ] Setup connection pool trong AI service
- [ ] Tạo repository layer (CRUD operations)
- [ ] Test connection và queries
- [ ] Verify: AI query database thành công

### Phase 2: Fix AI Vision ⏳

- [ ] Test Zalo image URL format
- [ ] Setup Cloudinary account
- [ ] Implement image downloader utility
- [ ] Integrate vào backend
- [ ] Test với ảnh thật từ Zalo
- [ ] Verify: AI mô tả được nội dung ảnh

### Phase 3: Rút gọn prompt ⏳

- [ ] Refactor sales-prompt.js
- [ ] Refactor marketing-prompt.js
- [ ] Refactor support-prompt.js
- [ ] Test với nhiều câu hỏi khác nhau
- [ ] Verify: Câu trả lời đa dạng, không rập khuôn

### Phase 4: Dynamic search ⏳

- [ ] Implement fuzzy search
- [ ] Implement price range filter
- [ ] Implement category filter
- [ ] Add function calling support
- [ ] Update prompts với function instructions
- [ ] Test với câu hỏi phức tạp
- [ ] Verify: AI search đúng sản phẩm

### Phase 5: Fallback thông minh ⏳

- [ ] Implement similarity matching
- [ ] Update prompts với fallback instruction
- [ ] Test với sản phẩm không tồn tại
- [ ] Verify: AI gợi ý sản phẩm thay thế

---

## 4. CHI TIẾT IMPLEMENTATION TỪNG BƯỚC

### 📝 PHASE 1: SETUP POSTGRESQL DATABASE

#### Step 1.1: Install PostgreSQL

**Option A: Local Install**

```bash
# Download from https://www.postgresql.org/download/
# Windows: EDB installer
# Mac: brew install postgresql@16
# Linux: sudo apt install postgresql-16
```

**Option B: Docker (Recommended)**

```bash
# Pull PostgreSQL image
docker pull postgres:16

# Run container
docker run --name chat-postgres \
  -e POSTGRES_PASSWORD=your_password \
  -e POSTGRES_DB=chat_assistant_db \
  -p 5432:5432 \
  -d postgres:16
```

#### Step 1.2: Create Database Schema

**File:** `database/schema.sql`

```sql
-- Create database (if not using Docker)
CREATE DATABASE chat_assistant_db;

\c chat_assistant_db;

-- Table: brands
CREATE TABLE brands (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  logo_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Table: categories
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Table: products
CREATE TABLE products (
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
  specs JSONB,
  images TEXT[],

  -- Inventory
  stock INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,

  -- SEO & Search
  search_vector tsvector,

  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Table: promotions
CREATE TABLE promotions (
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
  applicable_products INTEGER[],

  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_products_brand ON products(brand_id);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_products_active ON products(is_active);
CREATE INDEX idx_products_search ON products USING GIN(search_vector);

-- Full-text search trigger
CREATE OR REPLACE FUNCTION products_search_trigger() RETURNS trigger AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('simple', COALESCE(NEW.name, '')), 'A') ||
    setweight(to_tsvector('simple', COALESCE(NEW.description, '')), 'B');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER products_search_update
  BEFORE INSERT OR UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION products_search_trigger();

-- Update timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

#### Step 1.3: Seed Initial Data

**File:** `database/seed.sql`

```sql
-- Insert brands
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
  ('Acer', 'acer');

-- Insert categories
INSERT INTO categories (name, slug, description) VALUES
  ('Smartphone', 'smartphone', 'Điện thoại di động'),
  ('Laptop', 'laptop', 'Máy tính xách tay'),
  ('Tablet', 'tablet', 'Máy tính bảng'),
  ('Accessory', 'accessory', 'Phụ kiện công nghệ');

-- Insert products (iPhone)
  {
    id: "IP16P",
    name: "iPhone 16 Pro",
    price: 28990000,
    category: "smartphone",
    brand: "Apple",
  },
  {
    id: "IP16",
    name: "iPhone 16",
    price: 22990000,
    category: "smartphone",
    brand: "Apple",
  },

  // iPhone 15 series (2023-2024)
  {
    id: "IP15PM",
    name: "iPhone 15 Pro Max",
    price: 28990000,
    category: "smartphone",
    brand: "Apple",
  },
  // ... (100+ sản phẩm)
];

// Smartphones - Samsung
export const SAMSUNG_PHONES = [
  // Galaxy S series
  {
    id: "S24U",
    name: "Samsung Galaxy S24 Ultra",
    price: 29990000,
    category: "smartphone",
    brand: "Samsung",
  },
  // ... (30+ sản phẩm)
];

// Laptops
export const LAPTOPS = [
  // MacBook
  {
    id: "MBP16",
    name: 'MacBook Pro 16" M3 Max',
    price: 89990000,
    category: "laptop",
    brand: "Apple",
  },
  // ... (30+ sản phẩm)
];

// Accessories
export const ACCESSORIES = [
  // AirPods
  {
    id: "APP2",
    name: "AirPods Pro Gen 2",
    price: 6990000,
    category: "accessory",
    brand: "Apple",
  },
  // ... (20+ sản phẩm)
];

// Merge tất cả
export const ALL_PRODUCTS = [
  ...IPHONES,
  ...SAMSUNG_PHONES,
  ...XIAOMI_PHONES,
  ...OPPO_PHONES,
  ...LAPTOPS,
  ...TABLETS,
  ...ACCESSORIES,
];
```

#### Step 1.2: Update products.config.js

**File:** `services/ai-service/src/config/products.config.js`

**Changes:**

```javascript
// Import từ products.data.js
import { ALL_PRODUCTS } from "./products.data.js";

// Export
export const PRODUCTS = ALL_PRODUCTS;

// Update search functions để support fuzzy search
export const searchProducts = (keyword) => {
  const lower = keyword.toLowerCase();

  // Normalize keyword
  const normalized = lower
    .replace(/ip/gi, "iphone")
    .replace(/mbp/gi, "macbook pro")
    .replace(/ss/gi, "samsung");

  return PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(normalized) ||
      p.brand.toLowerCase().includes(normalized) ||
      p.category.toLowerCase().includes(normalized)
  );
};
```

---

### 📝 PHASE 2: FIX AI VISION

#### Step 2.1: Setup Cloudinary

**Action:**

1. Đăng ký tài khoản: https://cloudinary.com
2. Lấy credentials: Cloud name, API key, API secret
3. Add vào `.env`

**File:** `server/.env`

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

#### Step 2.2: Install Cloudinary package

**Command:**

```bash
cd server
npm install cloudinary axios
```

#### Step 2.3: Create image downloader utility

**File:** `server/utils/image-downloader.js`

```javascript
import axios from "axios";
import { v2 as cloudinary } from "cloudinary";

// Config Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Download image from Zalo and upload to Cloudinary
 */
export async function processZaloImage(zaloImageUrl) {
  try {
    console.log("📥 Downloading image from Zalo:", zaloImageUrl);

    // 1. Download image
    const response = await axios.get(zaloImageUrl, {
      responseType: "arraybuffer",
      timeout: 10000,
    });

    // 2. Convert to base64
    const base64 = Buffer.from(response.data).toString("base64");
    const dataUri = `data:image/jpeg;base64,${base64}`;

    // 3. Upload to Cloudinary
    console.log("☁️ Uploading to Cloudinary...");
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: "zalo-images",
      resource_type: "image",
    });

    console.log("✅ Image uploaded:", result.secure_url);
    return result.secure_url;
  } catch (error) {
    console.error("❌ Image processing error:", error.message);
    return null;
  }
}
```

#### Step 2.4: Update backend to process images

**File:** `server/index.js`

**Change:** Khi có `mediaUrl`, process qua Cloudinary trước khi gửi AI

```javascript
// Import image processor
import { processZaloImage } from "./utils/image-downloader.js";

// In message processing...
let imageUrl = null;

if (lastMsg && lastMsg.messageType === "image" && lastMsg.mediaUrl) {
  console.log(`[${accountId}] 🖼️ Image detected, processing...`);
  imageUrl = await processZaloImage(lastMsg.mediaUrl);

  if (imageUrl) {
    console.log(`[${accountId}] ✅ Public image URL: ${imageUrl}`);
  } else {
    console.log(`[${accountId}] ❌ Failed to process image`);
  }
}
```

---

### 📝 PHASE 3: RÚT GỌN PROMPT

#### Step 3.1: Refactor sales-prompt.js

**File:** `services/ai-service/src/prompts/sales-prompt.js`

**Changes:**

```javascript
export const SALES_SYSTEM_PROMPT = `Bạn là nhân viên bán hàng chuyên nghiệp của cửa hàng điện thoại và laptop.

NGUYÊN TẮC HOẠT ĐỘNG:
1. **Trả lời TỰ NHIÊN**: Không cần theo format cứng nhắc
2. **LINH HOẠT**: 
   - Câu hỏi đơn giản → Trả lời ngắn (1-2 câu)
   - Cần tư vấn → Trả lời chi tiết
3. **MATCH TONE**: Nếu khách nói ngắn gọn → Bạn cũng ngắn gọn
4. **THÔNG MINH**: 
   - Nếu không có sản phẩm khách hỏi → Gợi ý sản phẩm tương tự
   - Giải thích ngắn gọn lý do gợi ý

CÁCH XƯ XƯNG:
- Tự xưng: em/mình (tùy context)
- Gọi khách: anh/chị (lịch sự)

EMOJI: Dùng vừa phải, tự nhiên (😊 👍 ✨ 🎁)

QUY TẮC VÀNG:
- ❌ KHÔNG bịa đặt thông tin
- ❌ KHÔNG dài dòng khi không cần
- ✅ LUÔN trung thực về giá, tính năng
- ✅ GỢI Ý thay thế nếu không có sản phẩm

VÍ DỤ:
Khách: "có ip15 ko?"
AI: "Có ạ! iPhone 15 giá 22tr (128GB). Anh/chị quan tâm bộ nhớ nào?" ✅

Khách: "Cho tôi xem laptop gaming dưới 20 triệu"
AI: "Em gợi ý anh/chị 2 máy gaming ngon:
- Asus TUF Gaming F15: 18tr (RTX 4050, i5-12500H)
- Acer Nitro 5: 16tr (RTX 3050, Ryzen 5)

Anh/chị chơi game gì chủ yếu ạ?" ✅
`;
```

---

### 📝 PHASE 4: DYNAMIC SEARCH

#### Step 4.1: Add advanced search functions

**File:** `services/ai-service/src/config/products.config.js`

```javascript
/**
 * Fuzzy search - Tìm gần đúng
 */
export const searchProductsFuzzy = (keyword) => {
  const normalized = keyword
    .toLowerCase()
    .replace(/ip|iphone/gi, "iphone")
    .replace(/ss|samsung/gi, "samsung")
    .replace(/mbp|macbook pro/gi, "macbook pro");

  return PRODUCTS.filter((p) => {
    const name = p.name.toLowerCase();
    const brand = p.brand.toLowerCase();

    // Tìm theo tên hoặc brand
    return (
      name.includes(normalized) ||
      brand.includes(normalized) ||
      normalized.includes(brand)
    );
  });
};

/**
 * Search by price range
 */
export const searchByPriceRange = (minPrice, maxPrice) => {
  return PRODUCTS.filter((p) => p.price >= minPrice && p.price <= maxPrice);
};

/**
 * Search by category + filters
 */
export const searchByCategory = (category, filters = {}) => {
  let results = PRODUCTS.filter((p) => p.category === category);

  if (filters.brand) {
    results = results.filter(
      (p) => p.brand.toLowerCase() === filters.brand.toLowerCase()
    );
  }

  if (filters.maxPrice) {
    results = results.filter((p) => p.price <= filters.maxPrice);
  }

  if (filters.minPrice) {
    results = results.filter((p) => p.price >= filters.minPrice);
  }

  return results;
};
```

#### Step 4.2: Add function calling support (Optional - Advanced)

**Note:** Function calling cần GPT-4, có thể skip nếu dùng GPT-4o-mini

---

### 📝 PHASE 5: FALLBACK THÔNG MINH

#### Step 5.1: Add similarity matching

**File:** `services/ai-service/src/config/products.config.js`

```javascript
/**
 * Find similar products when exact match not found
 */
export const findSimilarProducts = (keyword) => {
  // Try exact search first
  let results = searchProductsFuzzy(keyword);

  if (results.length > 0) {
    return results;
  }

  // If not found, suggest popular alternatives
  const lower = keyword.toLowerCase();

  if (lower.includes("iphone")) {
    // Suggest latest iPhones
    return PRODUCTS.filter(
      (p) => p.brand === "Apple" && p.category === "smartphone"
    )
      .sort((a, b) => b.price - a.price)
      .slice(0, 3);
  }

  if (lower.includes("samsung")) {
    return PRODUCTS.filter(
      (p) => p.brand === "Samsung" && p.category === "smartphone"
    )
      .sort((a, b) => b.price - a.price)
      .slice(0, 3);
  }

  if (lower.includes("laptop")) {
    return PRODUCTS.filter((p) => p.category === "laptop")
      .sort((a, b) => b.price - a.price)
      .slice(0, 5);
  }

  // Default: return popular products
  return PRODUCTS.slice(0, 5);
};
```

#### Step 5.2: Update prompt với fallback instruction

**File:** `services/ai-service/src/prompts/sales-prompt.js`

**Add:**

```javascript
FALLBACK KHI KHÔNG CÓ SẢN PHẨM:
- Nếu khách hỏi "iPhone 17" (chưa ra) → "Hiện iPhone 17 chưa ra mắt ạ. Em gợi ý anh/chị iPhone 15 Pro Max (chip A17 Pro mạnh nhất hiện tại)"
- Nếu khách hỏi sản phẩm ngừng bán → "Sản phẩm này shop không còn kinh doanh ạ. Em gợi ý [sản phẩm tương tự]"
- Luôn giải thích ngắn gọn tại sao gợi ý sản phẩm đó
```

---

## 5. TESTING PLAN

### Test Suite 1: Database expansion

```
✅ Test 1: "Có iPhone 13 không?"
Expected: AI trả lời được giá và thông số iPhone 13

✅ Test 2: "Cho tôi xem Xiaomi giá rẻ"
Expected: AI list ra Xiaomi dưới 10 triệu

✅ Test 3: "Laptop gaming dưới 20 triệu"
Expected: AI list ra laptop gaming phù hợp
```

### Test Suite 2: AI Vision

```
✅ Test 1: Gửi ảnh iPhone vào chat
Expected: AI nhận diện "Đây là iPhone [model], anh/chị cần tư vấn gì ạ?"

✅ Test 2: Gửi ảnh màn hình lỗi
Expected: AI mô tả lỗi và gợi ý cách fix

✅ Test 3: Gửi ảnh so sánh 2 điện thoại
Expected: AI phân tích sự khác biệt
```

### Test Suite 3: Prompt flexibility

```
✅ Test 1: "có ip15 ko?"
Expected: Trả lời ngắn "Có ạ, 22tr. Anh/chị cần dung lượng nào?"

✅ Test 2: "Tư vấn điện thoại cho mình với"
Expected: Hỏi lại nhu cầu để tư vấn chi tiết

✅ Test 3: "Giá iPhone 15 bao nhiêu?"
Expected: "22tr ạ (128GB)" - ngắn gọn
```

### Test Suite 4: Dynamic search

```
✅ Test 1: "điện thoại 10-15 triệu"
Expected: AI list ra điện thoại trong khoảng giá

✅ Test 2: "ip" hoặc "iphone"
Expected: Đều search ra iPhone

✅ Test 3: "samsung galaxy a"
Expected: List ra dòng Galaxy A
```

### Test Suite 5: Fallback

```
✅ Test 1: "iPhone 17 bao nhiêu?"
Expected: "iPhone 17 chưa ra ạ. Em gợi ý iPhone 15 Pro Max..."

✅ Test 2: "Nokia 3310"
Expected: "Sản phẩm này shop không có ạ. Em gợi ý [điện thoại phổ thông]"
```

---

## 6. NOTES & TIPS

### ⚠️ Lưu ý quan trọng

1. **Cloudinary free tier:** 25GB storage, 25GB bandwidth/month
   - Nếu vượt → Nâng cấp hoặc dùng AWS S3
2. **Zalo image URL:**
   - Có thể expire sau vài giờ/ngày
   - Nên process ngay khi nhận được message
3. **GPT-4o vision:**
   - Chi phí cao hơn text-only (~2-3x)
   - Chỉ dùng khi message có ảnh
4. **Database scale:**
   - 100 sản phẩm hardcode OK cho MVP
   - Production → Dùng real database (MySQL/MongoDB)

### 🎯 Thứ tự ưu tiên nếu thiếu thời gian

**Must have (Làm trước):**

1. ✅ Phase 1: Database expansion
2. ✅ Phase 3: Prompt flexibility

**Nice to have (Làm sau):** 3. ⏳ Phase 2: AI Vision 4. ⏳ Phase 4: Dynamic search 5. ⏳ Phase 5: Fallback

---

## 7. TIMELINE DỰ KIẾN

- **Phase 1 (Database):** 30 phút
- **Phase 2 (Vision):** 45 phút
- **Phase 3 (Prompt):** 20 phút
- **Phase 4 (Search):** 45 phút
- **Phase 5 (Fallback):** 20 phút

**Tổng:** ~2.5 giờ (nếu làm liên tục)

---

## 8. SAU KHI HOÀN THÀNH

### Verify checklist

- [ ] AI biết 100+ sản phẩm
- [ ] AI đọc được ảnh từ Zalo
- [ ] AI trả lời linh hoạt, không rập khuôn
- [ ] AI search được sản phẩm theo nhiều cách
- [ ] AI gợi ý thay thế khi không có sản phẩm

### Next steps (Future)

- [ ] Tích hợp database thật (MySQL/MongoDB)
- [ ] Google Search API cho external knowledge
- [ ] Web scraping giá competitor
- [ ] RAG với product reviews
- [ ] Analytics dashboard (track AI performance)

---

**Document này sẽ được update theo tiến độ thực tế.**

**Last updated:** 02/12/2025
