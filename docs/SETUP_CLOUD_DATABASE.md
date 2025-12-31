# 🌐 HƯỚNG DẪN SETUP CLOUD DATABASE

## 🎯 Mục đích

Tạo PostgreSQL database trên cloud (Supabase) để thay thế Docker local

## ⏱️ Thời gian: 10-15 phút

---

## 📋 OPTION 1: SUPABASE (KHUYÊN DÙNG)

### Bước 1: Tạo tài khoản Supabase

1. Truy cập: https://supabase.com
2. Click **"Start your project"**
3. Đăng nhập bằng GitHub (hoặc email)

### Bước 2: Tạo Project mới

1. Click **"New Project"**
2. Điền thông tin:

   - **Name**: `chat-assistant-db`
   - **Database Password**: Tạo mật khẩu mạnh (lưu lại!)
   - **Region**: `Southeast Asia (Singapore)` - gần VN nhất
   - **Pricing Plan**: **Free** (500MB database, đủ dùng)

3. Click **"Create new project"**
4. Đợi 2-3 phút để Supabase khởi tạo database

### Bước 3: Lấy Connection String

1. Trong project, vào **Settings** > **Database**
2. Tìm mục **Connection string** > **URI**
3. Chọn mode: **Transaction** (cho Node.js pg driver)
4. Copy chuỗi kết nối, dạng:
   ```
   postgresql://postgres.xxxxx:PASSWORD@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres
   ```
5. Thay `[YOUR-PASSWORD]` bằng password bạn đã tạo

### Bước 4: Import Schema

1. Trong Supabase, vào **SQL Editor**
2. Click **"New query"**
3. Mở file `database/complete-schema.sql` trong VS Code
4. Copy toàn bộ nội dung (Ctrl+A, Ctrl+C)
5. Paste vào SQL Editor của Supabase
6. Click **"Run"** (hoặc Ctrl+Enter)
7. Đợi ~10 giây, thấy thông báo success

### Bước 5: Import Seed Data

1. Tạo query mới trong SQL Editor
2. Mở file `database/complete-seed.sql`
3. Copy toàn bộ nội dung
4. Paste vào SQL Editor
5. Click **"Run"**
6. Đợi ~15 giây để import 41 products + data

### Bước 6: Verify Data

Chạy query này để kiểm tra:

```sql
SELECT
    (SELECT COUNT(*) FROM brands) as brands,
    (SELECT COUNT(*) FROM categories) as categories,
    (SELECT COUNT(*) FROM products) as products,
    (SELECT COUNT(*) FROM promotions) as promotions;
```

Kết quả mong đợi:

- brands: 12
- categories: 5
- products: 41
- promotions: 5

### Bước 7: Cập nhật Connection String

Mở file `.env` trong thư mục `services/ai-service`:

```env
# OLD (Docker local)
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/chat_assistant_db

# NEW (Supabase cloud)
DATABASE_URL=postgresql://postgres.xxxxx:YOUR_PASSWORD@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres
```

### Bước 8: Test Connection

```powershell
cd services/ai-service
node test-db.js
```

Kết quả mong đợi:

```
🔌 Testing database connection...
✅ Connected successfully!
Database: postgres
User: postgres
Host: aws-0-ap-southeast-1.pooler.supabase.com
```

### Bước 9: Test Products Service

```powershell
node test-products-service.js
```

Kết quả mong đợi:

```
✅ Found 41 products (database)
✅ Found 5 promotions
✅ All tests passed!
```

---

## 📋 OPTION 2: NEON (ALTERNATIVE)

### Ưu điểm Neon:

- Serverless PostgreSQL (tự động scale)
- Free tier: 0.5GB storage, 100h compute/month
- Startup nhanh hơn Supabase

### Setup Neon:

1. Truy cập: https://neon.tech
2. Sign up với GitHub
3. Create new project: `chat-assistant-db`
4. Chọn region: **AWS Asia Pacific (Singapore)**
5. Copy connection string (dạng pooler)
6. Làm tương tự bước 4-9 của Supabase

---

## 📋 OPTION 3: RAILWAY (FULL STACK)

### Ưu điểm Railway:

- Deploy cả backend + database cùng chỗ
- Free tier: 500h/month, $5 credit
- Tự động CI/CD

### Setup Railway:

1. Truy cập: https://railway.app
2. Sign in với GitHub
3. **New Project** > **Provision PostgreSQL**
4. Copy `DATABASE_URL` từ Variables tab
5. Import schema và seed data (dùng TablePlus hoặc pgAdmin)

---

## ✅ CHECKLIST

### Schema đã import:

- [ ] 12 brands
- [ ] 5 categories
- [ ] 41 products
- [ ] 5 promotions
- [ ] 8+ indexes
- [ ] Triggers (auto update timestamps)
- [ ] Views (v_active_products, v_products_with_promotions)

### Seed data đã import:

- [ ] 11 smartphones (iPhone, Samsung, Xiaomi, OPPO)
- [ ] 5 laptops (MacBook, Dell, Asus, HP)
- [ ] 6 tablets (iPad, Galaxy Tab, Xiaomi Pad)
- [ ] 11 accessories (tai nghe, chuột, sạc, loa)
- [ ] 4 sample customers
- [ ] Product-Promotion links

### Connection test:

- [ ] `node test-db.js` - PASS
- [ ] `node test-products-service.js` - PASS (41 products)
- [ ] AI service starts without errors
- [ ] Products query returns real data (not mock)

---

## 🔧 TROUBLESHOOTING

### Lỗi: "password authentication failed"

**Nguyên nhân**: Password trong connection string sai

**Giải pháp**:

1. Vào Supabase **Settings** > **Database**
2. Click **"Reset database password"**
3. Copy password mới
4. Update lại `.env` file

### Lỗi: "too many connections"

**Nguyên nhân**: Free tier Supabase limit 60 connections

**Giải pháp**:

1. Dùng connection string mode **Transaction** (port 6543)
2. Trong code, set pool size nhỏ hơn:
   ```javascript
   const pool = new Pool({
     connectionString: process.env.DATABASE_URL,
     max: 10, // thay vì 20
   });
   ```

### Lỗi: "relation does not exist"

**Nguyên nhân**: Schema chưa import

**Giải pháp**:

1. Vào SQL Editor
2. Run lại file `complete-schema.sql`

### Lỗi: "no data returned"

**Nguyên nhân**: Seed data chưa import

**Giải pháp**:

1. Vào SQL Editor
2. Run lại file `complete-seed.sql`

---

## 🎁 LỢI ÍCH KHI DÙNG CLOUD DATABASE

### 1. Không phụ thuộc Docker

- Không cần Docker Desktop chạy
- Không bị lỗi Windows networking
- Truy cập từ bất kỳ đâu

### 2. Sẵn sàng Production

- Database đã ở cloud, deploy backend dễ dàng
- Không cần migrate data
- SSL/TLS tự động

### 3. Collaboration

- Team có thể truy cập cùng 1 database
- Không cần share Docker container

### 4. Backup tự động

- Supabase backup mỗi ngày
- Point-in-time recovery
- Không lo mất data

### 5. Performance

- Connection pooling built-in
- Read replicas (nếu cần scale)
- CDN edge locations

---

## 📊 THỐNG KÊ DATABASE

### Products breakdown:

```sql
SELECT
    c.name as category,
    b.name as brand,
    COUNT(p.id) as products,
    SUM(p.stock) as total_stock,
    AVG(p.price)::numeric(10,0) as avg_price
FROM products p
JOIN categories c ON p.category_id = c.id
JOIN brands b ON p.brand_id = b.id
GROUP BY c.name, b.name
ORDER BY products DESC;
```

### Price range:

```sql
SELECT
    c.name as category,
    MIN(p.price)::numeric(10,0) as min_price,
    MAX(p.price)::numeric(10,0) as max_price,
    AVG(p.price)::numeric(10,0) as avg_price
FROM products p
JOIN categories c ON p.category_id = c.id
GROUP BY c.name;
```

### Promotions active:

```sql
SELECT
    pr.name,
    pr.discount_type,
    pr.discount_value,
    COUNT(pp.product_id) as products_count,
    pr.start_date::date,
    pr.end_date::date
FROM promotions pr
LEFT JOIN product_promotions pp ON pr.id = pp.promotion_id
WHERE pr.is_active = true
GROUP BY pr.id;
```

---

## 🚀 NEXT STEPS

Sau khi setup xong cloud database:

1. ✅ Test AI Service với 41 products
2. ✅ Test search products by name/category
3. ✅ Test promotions apply correctly
4. 🎯 Deploy AI Service lên Railway/Render
5. 🎯 Deploy Zalo Backend lên Railway/Render
6. 🎯 Deploy Frontend lên Vercel
7. 🎯 Point all services to cloud database

---

## 💡 TIPS

### Free tier limits:

- **Supabase**: 500MB storage, 2GB bandwidth/month, 500K reads
- **Neon**: 0.5GB storage, 100h compute/month
- **Railway**: $5 credit/month (~500h PostgreSQL)

### Khi nào nên upgrade:

- Database > 500MB (nhiều hơn 100K products)
- Traffic > 10K requests/day
- Cần backup tự động hàng giờ
- Cần monitoring chi tiết

### Cost estimate (nếu upgrade):

- Supabase Pro: $25/month (8GB, unlimited API calls)
- Neon Scale: $19/month (10GB, 300h compute)
- Railway Pro: $20/month credit (pay as you go)

---

✅ **Setup xong rồi thì về file `.env` và update `DATABASE_URL`!**
