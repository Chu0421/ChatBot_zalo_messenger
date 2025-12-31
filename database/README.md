# 📦 PostgreSQL Database Setup

Database cho Chat Assistant với 100+ sản phẩm thực tế.

---

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# 1. Pull PostgreSQL image
docker pull postgres:16

# 2. Run container
docker run --name chat-postgres \
  -e POSTGRES_PASSWORD=your_secure_password \
  -e POSTGRES_DB=chat_assistant_db \
  -p 5432:5432 \
  -d postgres:16

# 3. Verify running
docker ps | grep chat-postgres

# 4. Run schema
docker exec -i chat-postgres psql -U postgres -d chat_assistant_db < database/schema.sql

# 5. Seed data
docker exec -i chat-postgres psql -U postgres -d chat_assistant_db < database/seed.sql
```

### Option 2: Local PostgreSQL Installation

**Windows:**

```powershell
# 1. Download installer from https://www.postgresql.org/download/windows/
# 2. Install with default settings
# 3. Remember your password!

# 4. Open PowerShell and run:
$env:PGPASSWORD="your_password"
psql -U postgres -c "CREATE DATABASE chat_assistant_db;"
psql -U postgres -d chat_assistant_db -f database/schema.sql
psql -U postgres -d chat_assistant_db -f database/seed.sql
```

**Mac (Homebrew):**

```bash
# 1. Install PostgreSQL
brew install postgresql@16

# 2. Start service
brew services start postgresql@16

# 3. Create database and run scripts
createdb chat_assistant_db
psql -d chat_assistant_db -f database/schema.sql
psql -d chat_assistant_db -f database/seed.sql
```

**Linux (Ubuntu/Debian):**

```bash
# 1. Install PostgreSQL
sudo apt update
sudo apt install postgresql-16 postgresql-contrib

# 2. Start service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# 3. Create database and run scripts
sudo -u postgres createdb chat_assistant_db
sudo -u postgres psql -d chat_assistant_db -f database/schema.sql
sudo -u postgres psql -d chat_assistant_db -f database/seed.sql
```

---

## 🗄️ Database Structure

### Tables

1. **brands** - Thương hiệu (Apple, Samsung, Xiaomi, ...)
2. **categories** - Danh mục (Smartphone, Laptop, Tablet, Accessory)
3. **products** - Sản phẩm (100+ items)
4. **promotions** - Khuyến mãi

### Features

- ✅ Full-text search với tsvector
- ✅ Auto-update timestamps
- ✅ Indexes cho performance
- ✅ JSONB specs cho flexibility
- ✅ Views cho quick queries

---

## 📊 Seed Data Summary

| Category   | Count | Price Range  |
| ---------- | ----- | ------------ |
| Smartphone | 25+   | 5tr - 40tr   |
| Laptop     | 15+   | 17tr - 100tr |
| Tablet     | 3+    | 18tr - 40tr  |
| Accessory  | 10+   | 1tr - 15tr   |

**Brands:** Apple, Samsung, Xiaomi, Oppo, Vivo, Realme, Dell, HP, Asus, Lenovo

---

## 🔌 Connection String

**Format:**

```
postgresql://username:password@host:port/database
```

**Examples:**

```bash
# Docker (default)
postgresql://postgres:your_password@localhost:5432/chat_assistant_db

# Local installation
postgresql://postgres:your_password@localhost:5432/chat_assistant_db

# Remote server
postgresql://user:password@your-server.com:5432/chat_assistant_db
```

---

## ✅ Verify Installation

```sql
-- Connect to database
psql -U postgres -d chat_assistant_db

-- Check tables
\dt

-- Count products
SELECT
  c.name as category,
  COUNT(p.id) as count,
  MIN(p.price) as min_price,
  MAX(p.price) as max_price
FROM categories c
LEFT JOIN products p ON c.id = p.category_id
GROUP BY c.name;

-- Test full-text search
SELECT name, price FROM products
WHERE search_vector @@ to_tsquery('simple', 'iphone')
LIMIT 5;

-- Active promotions
SELECT * FROM v_active_promotions;
```

**Expected output:**

```
   category   | count | min_price | max_price
--------------+-------+-----------+-----------
 Smartphone   |   25  | 4990000   | 34990000
 Laptop       |   15  | 16990000  | 99990000
 Tablet       |    3  | 18490000  | 39990000
 Accessory    |   10  | 1190000   | 14990000
```

---

## 🔧 Environment Variables

Add to your `.env` file:

```env
# PostgreSQL Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=chat_assistant_db
DB_USER=postgres
DB_PASSWORD=your_secure_password

# Or use connection string
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/chat_assistant_db
```

---

## 📝 Common Queries

### Search products by keyword

```sql
SELECT name, price, stock
FROM v_products_full
WHERE name ILIKE '%iphone%' OR brand_name ILIKE '%apple%'
ORDER BY price DESC;
```

### Products in price range

```sql
SELECT name, price, brand_name
FROM v_products_full
WHERE price BETWEEN 10000000 AND 20000000
AND is_active = TRUE
ORDER BY price;
```

### Low stock alert

```sql
SELECT name, stock, brand_name
FROM v_products_full
WHERE stock < 10
ORDER BY stock;
```

### Products with active promotions

```sql
SELECT p.name, p.price, pr.name as promotion, pr.discount_value
FROM products p
JOIN promotions pr ON p.id = ANY(pr.applicable_products)
WHERE pr.is_active = TRUE
  AND pr.start_date <= NOW()
  AND pr.end_date >= NOW();
```

---

## 🛠️ Maintenance

### Backup database

```bash
# Docker
docker exec chat-postgres pg_dump -U postgres chat_assistant_db > backup.sql

# Local
pg_dump -U postgres chat_assistant_db > backup.sql
```

### Restore database

```bash
# Docker
docker exec -i chat-postgres psql -U postgres -d chat_assistant_db < backup.sql

# Local
psql -U postgres -d chat_assistant_db < backup.sql
```

### Reset database (careful!)

```bash
# Drop and recreate
psql -U postgres -c "DROP DATABASE IF EXISTS chat_assistant_db;"
psql -U postgres -c "CREATE DATABASE chat_assistant_db;"
psql -U postgres -d chat_assistant_db -f database/schema.sql
psql -U postgres -d chat_assistant_db -f database/seed.sql
```

---

## 🔗 Next Steps

1. ✅ Database setup complete
2. ⏳ Install `pg` package in AI service: `npm install pg`
3. ⏳ Create database connection pool
4. ⏳ Create repository layer (CRUD operations)
5. ⏳ Update AI service to query database

See `docs/AI_IMPROVEMENT_PLAN.md` for full implementation guide.

---

## ❓ Troubleshooting

### Connection refused

```bash
# Check if PostgreSQL is running
docker ps  # For Docker
sudo systemctl status postgresql  # For Linux
brew services list  # For Mac

# Check port
netstat -an | grep 5432
```

### Permission denied

```sql
-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE chat_assistant_db TO your_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_user;
```

### Docker container won't start

```bash
# Check logs
docker logs chat-postgres

# Remove and recreate
docker rm -f chat-postgres
# Then run the docker run command again
```

---

**Last updated:** 02/12/2025
