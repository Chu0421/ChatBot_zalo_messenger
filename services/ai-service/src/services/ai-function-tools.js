/**
 * AI Function Tools - Function calling definitions for GPT-4o
 * These functions allow AI to search and query products database
 */

export const productSearchTools = [
  {
    type: "function",
    function: {
      name: "search_products",
      description: "Tìm kiếm sản phẩm theo tên, brand, hoặc từ khóa. Hỗ trợ fuzzy search (vd: 'ip15' sẽ tìm 'iPhone 15')",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Từ khóa tìm kiếm (tên sản phẩm, brand, model). Ví dụ: 'iPhone', 'Samsung', 'laptop gaming'"
          },
          limit: {
            type: "number",
            description: "Số lượng kết quả tối đa (mặc định: 10)",
            default: 10
          }
        },
        required: ["query"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "search_by_price_range",
      description: "Tìm sản phẩm theo khoảng giá (VND)",
      parameters: {
        type: "object",
        properties: {
          min_price: {
            type: "number",
            description: "Giá tối thiểu (VND). Ví dụ: 10000000 = 10 triệu"
          },
          max_price: {
            type: "number",
            description: "Giá tối đa (VND). Ví dụ: 20000000 = 20 triệu"
          },
          limit: {
            type: "number",
            description: "Số lượng kết quả tối đa",
            default: 10
          }
        },
        required: ["min_price", "max_price"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_products_by_category",
      description: "Lấy sản phẩm theo danh mục",
      parameters: {
        type: "object",
        properties: {
          category: {
            type: "string",
            description: "Tên danh mục: 'Điện thoại', 'Laptop', 'Tablet', 'Phụ kiện', 'Đồng hồ thông minh'",
            enum: ["Điện thoại", "Laptop", "Tablet", "Phụ kiện", "Đồng hồ thông minh"]
          },
          brand: {
            type: "string",
            description: "Lọc theo thương hiệu (optional): Apple, Samsung, Xiaomi, OPPO, Dell, HP, Asus, etc."
          },
          max_price: {
            type: "number",
            description: "Giá tối đa (VND, optional)"
          },
          limit: {
            type: "number",
            description: "Số lượng kết quả",
            default: 20
          }
        },
        required: ["category"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_similar_products",
      description: "Tìm sản phẩm tương tự (cùng category, giá gần nhau). Dùng khi khách hỏi sản phẩm không có để gợi ý thay thế",
      parameters: {
        type: "object",
        properties: {
          product_name: {
            type: "string",
            description: "Tên sản phẩm để tìm similar. Ví dụ: 'iPhone 15 Pro Max'"
          },
          limit: {
            type: "number",
            description: "Số lượng gợi ý",
            default: 5
          }
        },
        required: ["product_name"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_promotions",
      description: "Lấy danh sách khuyến mãi đang áp dụng",
      parameters: {
        type: "object",
        properties: {},
        required: []
      }
    }
  },
  {
    type: "function",
    function: {
      name: "compare_products",
      description: "So sánh 2 hoặc nhiều sản phẩm (specs, giá, ưu nhược điểm)",
      parameters: {
        type: "object",
        properties: {
          product_names: {
            type: "array",
            items: {
              type: "string"
            },
            description: "Danh sách tên sản phẩm cần so sánh. Ví dụ: ['iPhone 15 Pro Max', 'Samsung Galaxy S24 Ultra']"
          }
        },
        required: ["product_names"]
      }
    }
  }
];

/**
 * Execute function call based on tool name
 * @param {string} toolName - Function name from AI
 * @param {Object} args - Function arguments
 * @param {Object} productsService - Products service instance
 * @returns {Promise<Object>} - Function result
 */
export async function executeFunctionCall(toolName, args, productsService) {
  console.log(`🔧 Executing function: ${toolName}`, args);
  
  try {
    switch (toolName) {
      case 'search_products':
        return await productsService.searchProducts(args.query, args.limit || 10);
        
      case 'search_by_price_range':
        return await productsService.searchByPriceRange(
          args.min_price,
          args.max_price,
          args.limit || 10
        );
        
      case 'get_products_by_category':
        const filters = {};
        if (args.brand) filters.brand = args.brand;
        if (args.max_price) filters.maxPrice = args.max_price;
        
        return await productsService.getProductsByCategory(
          args.category,
          filters,
          args.limit || 20
        );
        
      case 'get_similar_products':
        // First search for the product to get ID
        const searchResults = await productsService.searchProducts(args.product_name, 1);
        if (searchResults.length === 0) {
          return { error: 'Product not found', suggestion: 'Try different keywords' };
        }
        
        const productId = searchResults[0].id;
        return await productsService.getSimilarProducts(productId, args.limit || 5);
        
      case 'get_promotions':
        return await productsService.getActivePromotions();
        
      case 'compare_products':
        const compareResults = [];
        for (const name of args.product_names) {
          const products = await productsService.searchProducts(name, 1);
          if (products.length > 0) {
            compareResults.push(products[0]);
          }
        }
        return compareResults;
        
      default:
        return { error: `Unknown function: ${toolName}` };
    }
  } catch (error) {
    console.error(`❌ Function execution failed:`, error);
    return { error: error.message };
  }
}

/**
 * Format function result for AI consumption
 * @param {Object} result - Function execution result
 * @returns {string} - Formatted string for AI
 */
export function formatFunctionResult(result) {
  if (result.error) {
    return JSON.stringify({ error: result.error, suggestion: result.suggestion });
  }
  
  if (Array.isArray(result)) {
    // Format product list
    return JSON.stringify(result.map(p => ({
      id: p.id,
      name: p.name,
      price: p.price,
      discount_price: p.discount_price,
      brand: p.brand_name,
      category: p.category_name,
      stock: p.stock,
      short_description: p.short_description,
      specifications: p.specifications
    })));
  }
  
  return JSON.stringify(result);
}
