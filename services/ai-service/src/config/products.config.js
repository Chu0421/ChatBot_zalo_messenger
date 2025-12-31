/**
 * Products Database (Mock data - Replace with real database)
 */

export const PRODUCTS = [
  {
    id: 'P001',
    name: 'iPhone 15 Pro Max',
    category: 'smartphone',
    price: 28000000,
    discountPrice: 25000000,
    stock: 15,
    description: 'iPhone 15 Pro Max 256GB - Chip A17 Pro, Camera 48MP, Titanium',
    specs: {
      ram: '8GB',
      storage: '256GB',
      screen: '6.7 inch',
      battery: '4422 mAh'
    },
    images: ['url1', 'url2']
  },
  {
    id: 'P002',
    name: 'Samsung Galaxy S24 Ultra',
    category: 'smartphone',
    price: 26000000,
    stock: 20,
    description: 'Samsung S24 Ultra - Snapdragon 8 Gen 3, S Pen, Camera 200MP',
    specs: {
      ram: '12GB',
      storage: '256GB',
      screen: '6.8 inch',
      battery: '5000 mAh'
    }
  },
  {
    id: 'P003',
    name: 'MacBook Air M2',
    category: 'laptop',
    price: 28000000,
    stock: 10,
    description: 'MacBook Air M2 2024 - Chip M2, 8GB RAM, 256GB SSD',
    specs: {
      processor: 'Apple M2',
      ram: '8GB',
      storage: '256GB SSD',
      screen: '13.6 inch Retina'
    }
  },
  {
    id: 'P004',
    name: 'Dell Inspiron 3520',
    category: 'laptop',
    price: 12000000,
    stock: 25,
    description: 'Laptop Dell Inspiron - Intel Core i5 Gen 12, RAM 8GB',
    specs: {
      processor: 'Intel Core i5-1235U',
      ram: '8GB',
      storage: '256GB SSD',
      screen: '15.6 inch FHD'
    }
  },
  {
    id: 'P005',
    name: 'AirPods Pro Gen 2',
    category: 'accessory',
    price: 5500000,
    stock: 50,
    description: 'AirPods Pro Gen 2 - Chống ồn, Spatial Audio, USB-C',
    specs: {
      battery: '6 giờ',
      charging: 'USB-C',
      features: 'Active Noise Cancellation'
    }
  }
];

/**
 * Promotions Database
 */
export const PROMOTIONS = [
  {
    id: 'PROMO001',
    name: 'Flash Sale 11.11',
    type: 'percentage',
    value: 10,
    startDate: '2025-11-11',
    endDate: '2025-11-11',
    applicableProducts: ['P001', 'P002'],
    description: 'Giảm 10% cho iPhone và Samsung'
  },
  {
    id: 'PROMO002',
    name: 'Mua Laptop Tặng Chuột',
    type: 'gift',
    startDate: '2025-11-01',
    endDate: '2025-11-30',
    applicableProducts: ['P003', 'P004'],
    description: 'Mua laptop bất kỳ tặng chuột không dây cao cấp'
  },
  {
    id: 'PROMO003',
    name: 'Combo iPhone + AirPods',
    type: 'bundle',
    value: 1000000,
    applicableProducts: ['P001', 'P005'],
    description: 'Mua iPhone kèm AirPods giảm ngay 1 triệu'
  }
];

/**
 * FAQs Database
 */
export const FAQS = [
  {
    id: 'FAQ001',
    question: 'Chính sách đổi trả như thế nào?',
    answer: 'Đổi trả trong 7 ngày nếu sản phẩm lỗi hoặc không đúng mô tả. Sản phẩm phải còn nguyên seal, chưa qua sử dụng. Miễn phí ship đổi trả.',
    category: 'policy'
  },
  {
    id: 'FAQ002',
    question: 'Bảo hành bao lâu?',
    answer: 'Bảo hành chính hãng 12 tháng cho tất cả sản phẩm điện tử. Laptop và điện thoại có thể mở rộng bảo hành lên 24-36 tháng.',
    category: 'warranty'
  },
  {
    id: 'FAQ003',
    question: 'Giao hàng mất bao lâu?',
    answer: 'Nội thành HCM/HN: 2-4 giờ (giao nhanh). Tỉnh thành khác: 2-3 ngày. Miễn phí ship đơn từ 500k.',
    category: 'shipping'
  },
  {
    id: 'FAQ004',
    question: 'Thanh toán thế nào?',
    answer: 'Hỗ trợ: COD (Ship COD), Chuyển khoản, Ví điện tử (Momo, ZaloPay), Thẻ tín dụng, Trả góp 0%.',
    category: 'payment'
  },
  {
    id: 'FAQ005',
    question: 'Có hỗ trợ trả góp không?',
    answer: 'Có ạ! Trả góp 0% qua thẻ tín dụng (6-12 tháng) hoặc qua công ty tài chính (phê duyệt trong 15 phút).',
    category: 'payment'
  }
];

/**
 * Company Policies
 */
export const POLICIES = {
  return: {
    timeframe: '7 ngày',
    conditions: [
      'Sản phẩm còn nguyên seal',
      'Chưa qua sử dụng',
      'Đầy đủ phụ kiện, hộp',
      'Không lỗi do người dùng'
    ],
    process: [
      'Liên hệ hotline hoặc inbox',
      'Gửi hình ảnh sản phẩm',
      'Đóng gói và gửi về (shop lo ship)',
      'Kiểm tra trong 1-2 ngày',
      'Đổi sản phẩm mới hoặc hoàn tiền 100%'
    ]
  },
  
  warranty: {
    standard: '12 tháng',
    extended: 'Có thể mua thêm 12-24 tháng',
    coverage: [
      'Lỗi nhà sản xuất',
      'Hỏng hóc trong quá trình sử dụng bình thường'
    ],
    exclusions: [
      'Rơi vỡ, vào nước',
      'Tự ý sửa chữa',
      'Sử dụng sai cách'
    ]
  },
  
  shipping: {
    inner_city: '2-4 giờ (giao nhanh)',
    provinces: '2-3 ngày',
    free_shipping_threshold: 500000,
    fee: {
      inner_city: 30000,
      provinces: 50000
    }
  },
  
  payment: {
    methods: ['COD', 'Chuyển khoản', 'Momo', 'ZaloPay', 'Thẻ tín dụng'],
    installment: {
      available: true,
      duration: [6, 12, 18, 24],
      interest_rate: '0%',
      min_amount: 3000000
    }
  }
};

/**
 * Get product by ID
 */
export const getProductById = (id) => {
  return PRODUCTS.find(p => p.id === id);
};

/**
 * Search products by keyword
 */
export const searchProducts = (keyword) => {
  const lower = keyword.toLowerCase();
  return PRODUCTS.filter(p => 
    p.name.toLowerCase().includes(lower) ||
    p.description.toLowerCase().includes(lower) ||
    p.category.toLowerCase().includes(lower)
  );
};

/**
 * Get products by category
 */
export const getProductsByCategory = (category) => {
  return PRODUCTS.filter(p => p.category === category);
};

/**
 * Get active promotions
 */
export const getActivePromotions = () => {
  const now = new Date();
  return PROMOTIONS.filter(promo => {
    const start = new Date(promo.startDate);
    const end = new Date(promo.endDate);
    return now >= start && now <= end;
  });
};
