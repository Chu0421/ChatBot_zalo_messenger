# Phase 2: AI Vision - Implementation Guide

## ✅ Completed

### 1. Dependencies Installed

```bash
npm install cloudinary
```

### 2. Environment Variables

Add to `.env`:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 3. Files Created/Updated

#### `src/utils/image-processor.js` ✅

- `uploadImageFromUrl(imageUrl, folder)` - Download from URL and upload to Cloudinary
- `isCloudinaryConfigured()` - Check if credentials are set
- `getImageInfo(publicId)` - Get image metadata
- `deleteImage(publicId)` - Delete from Cloudinary
- **Fallback**: If Cloudinary fails, uses original URL (GPT-4o can read some URLs)

#### `src/services/azure-ai.service.js` ✅

- Already supports Vision API with `image_url` content type
- `buildMessages()` checks for `context.imageUrl`
- Sends to GPT-4o with multimodal content array:
  ```javascript
  content: [
    { type: "text", text: userMessage },
    { type: "image_url", image_url: { url: imageUrl } },
  ];
  ```

#### `src/controllers/chat.controller.js` ✅

- Updated `sendMessage()` to process images
- Checks `context.imageUrl` from request body
- Uploads to Cloudinary if configured
- Fallback to original URL if Cloudinary not setup

## 🎯 How to Use

### Request Format

```javascript
POST /api/v1/chat/send
{
  "message": "Cái này giá bao nhiêu?",
  "context": {
    "imageUrl": "https://zalo-image-url/product.jpg"
  }
}
```

### AI Response

GPT-4o will:

1. Analyze the image (product, brand, condition)
2. Answer the question based on what it sees
3. Suggest similar products from database

## 🧪 Testing Plan

### Without Cloudinary (Quick Test)

1. Send request with `imageUrl` pointing to any public image
2. GPT-4o will try to read directly from URL
3. Works with: imgur, direct URLs, some Zalo URLs

### With Cloudinary (Production)

1. Register at https://cloudinary.com (free tier: 25GB storage, 25GB bandwidth)
2. Get credentials from Dashboard
3. Add to `.env` file
4. Restart service
5. Images uploaded to Cloudinary (faster, more reliable)

## 📝 Next Steps

### Phase 3: Prompt Improvements ✅ DONE

- Make responses more natural, less robotic

### Phase 4: Database Integration (Next)

- Replace hardcoded products with PostgreSQL queries
- Real-time product search
- Integration with `products.repository.js`

### Phase 5: Fallback & Suggestions

- When product not found → suggest alternatives
- Smart recommendations based on price, category

## 🐛 Troubleshooting

### Issue: "Image not found"

- Cloudinary: Check credentials in `.env`
- Direct URL: Some URLs require authentication/headers

### Issue: "AI can't recognize product"

- Image quality too low
- Product not in database (Phase 4 will fix)
- Wrong angle or lighting

### Issue: "Slow response"

- Cloudinary upload takes 1-2 seconds
- GPT-4o Vision takes 3-5 seconds
- Total: ~5-7 seconds (acceptable for image analysis)

## 🔗 Cloudinary Setup (Optional but Recommended)

1. Go to https://cloudinary.com/users/register_free
2. Create free account
3. Dashboard → Account Details:
   - Cloud name: `demo` (example)
   - API Key: `123456789012345`
   - API Secret: `AbCdEfGhIjKlMnOpQrStUvWxYz`
4. Copy to `.env` file
5. Restart AI service

**Free tier limits:**

- 25 GB storage
- 25 GB bandwidth/month
- 1000 transformations/month
- More than enough for MVP!
