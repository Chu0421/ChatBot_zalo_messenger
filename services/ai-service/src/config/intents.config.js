/**
 * Intent Classification Configuration
 */

export const INTENTS = {
  // Greeting & Small Talk
  GREETING: 'greeting',
  GOODBYE: 'goodbye',
  THANKS: 'thanks',
  
  // Product Inquiry (Sales)
  PRODUCT_INQUIRY: 'product_inquiry',
  PRICE_INQUIRY: 'price_inquiry',
  COMPARE_PRODUCTS: 'compare_products',
  AVAILABILITY_CHECK: 'availability_check',
  
  // Order & Purchase (Sales)
  PLACE_ORDER: 'place_order',
  NEGOTIATION: 'negotiation',
  BULK_ORDER: 'bulk_order',
  
  // Marketing
  PROMOTION_INQUIRY: 'promotion_inquiry',
  NEW_PRODUCT_INQUIRY: 'new_product_inquiry',
  
  // Customer Support
  ORDER_STATUS: 'order_status',
  SHIPPING_INFO: 'shipping_info',
  COMPLAINT: 'complaint',
  RETURN_REQUEST: 'return_request',
  WARRANTY_INQUIRY: 'warranty_inquiry',
  TECHNICAL_SUPPORT: 'technical_support',
  
  // Escalation
  SPEAK_TO_HUMAN: 'speak_to_human',
  SPEAK_TO_MANAGER: 'speak_to_manager',
  
  // Default
  UNKNOWN: 'unknown'
};

/**
 * Keywords for intent classification (Vietnamese)
 */
export const INTENT_KEYWORDS = {
  [INTENTS.GREETING]: [
    'xin chào', 'chào', 'hello', 'hi', 'hey',
    'chào bạn', 'chào shop', 'alo', 'good morning'
  ],
  
  [INTENTS.GOODBYE]: [
    'tạm biệt', 'bye', 'goodbye', 'hẹn gặp lại',
    'cảm ơn nhé', 'thank you', 'thanks'
  ],
  
  [INTENTS.PRODUCT_INQUIRY]: [
    'có sản phẩm', 'có hàng', 'có bán',
    'sản phẩm nào', 'loại nào', 'mẫu nào',
    'tư vấn', 'giới thiệu', 'recommend',
    'tìm', 'cần', 'muốn mua'
  ],
  
  [INTENTS.PRICE_INQUIRY]: [
    'giá', 'bao nhiêu', 'bao nhiêu tiền',
    'giá bao nhiêu', 'giá thế nào', 'price',
    'giá cả', 'chi phí', 'cost'
  ],
  
  [INTENTS.COMPARE_PRODUCTS]: [
    'so sánh', 'khác nhau', 'khác gì',
    'nên chọn', 'tốt hơn', 'better',
    'giữa', 'và', 'hay'
  ],
  
  [INTENTS.AVAILABILITY_CHECK]: [
    'còn hàng', 'còn không', 'hết hàng',
    'available', 'in stock', 'còn',
    'có sẵn', 'còn mẫu'
  ],
  
  [INTENTS.PLACE_ORDER]: [
    'đặt hàng', 'mua', 'order',
    'đặt mua', 'lấy', 'giao hàng',
    'mua ngay', 'đặt ngay'
  ],
  
  [INTENTS.NEGOTIATION]: [
    'giảm giá', 'giảm được không', 'discount',
    'rẻ hơn', 'bớt', 'thương lượng',
    'deal', 'có giảm không'
  ],
  
  [INTENTS.PROMOTION_INQUIRY]: [
    'khuyến mãi', 'ưu đãi', 'giảm giá',
    'sale', 'promotion', 'voucher',
    'mã giảm giá', 'flash sale'
  ],
  
  [INTENTS.ORDER_STATUS]: [
    'đơn hàng', 'order', 'kiểm tra đơn',
    'đến đâu rồi', 'khi nào nhận',
    'tra cứu', 'tracking'
  ],
  
  [INTENTS.SHIPPING_INFO]: [
    'ship', 'giao hàng', 'vận chuyển',
    'delivery', 'shipping', 'phí ship',
    'giao nhanh', 'giao miễn phí'
  ],
  
  [INTENTS.COMPLAINT]: [
    'khiếu nại', 'phàn nàn', 'complaint',
    'không hài lòng', 'tệ', 'kém',
    'lừa đảo', 'gian lận', 'bực mình',
    'thất vọng', 'tệ quá'
  ],
  
  [INTENTS.RETURN_REQUEST]: [
    'đổi', 'trả', 'return', 'exchange',
    'đổi hàng', 'trả hàng', 'hoàn tiền',
    'refund', 'không muốn'
  ],
  
  [INTENTS.WARRANTY_INQUIRY]: [
    'bảo hành', 'warranty', 'lỗi',
    'hỏng', 'không hoạt động', 'broken',
    'sửa chữa', 'repair'
  ],
  
  [INTENTS.SPEAK_TO_HUMAN]: [
    'nói chuyện', 'nhân viên', 'người',
    'human', 'real person', 'thật',
    'tư vấn viên', 'sale'
  ],
  
  [INTENTS.SPEAK_TO_MANAGER]: [
    'sếp', 'quản lý', 'manager',
    'giám đốc', 'chủ shop', 'boss'
  ]
};

/**
 * AI Mode Configuration
 */
export const AI_MODES = {
  AUTO: 'auto',           // AI tự động trả lời
  SUGGEST: 'suggest',     // AI gợi ý, human xác nhận
  MANUAL: 'manual'        // Human trả lời, AI không can thiệp
};

/**
 * Rules for AI mode decision
 */
export const MODE_RULES = {
  // Intents that AI can auto-reply
  [AI_MODES.AUTO]: [
    INTENTS.GREETING,
    INTENTS.GOODBYE,
    INTENTS.THANKS,
    INTENTS.PRODUCT_INQUIRY,
    INTENTS.PRICE_INQUIRY,
    INTENTS.AVAILABILITY_CHECK,
    INTENTS.PROMOTION_INQUIRY,
    INTENTS.SHIPPING_INFO,
    INTENTS.WARRANTY_INQUIRY
  ],
  
  // Intents that need human confirmation
  [AI_MODES.SUGGEST]: [
    INTENTS.COMPARE_PRODUCTS,
    INTENTS.NEGOTIATION,
    INTENTS.BULK_ORDER,
    INTENTS.PLACE_ORDER,
    INTENTS.ORDER_STATUS,
    INTENTS.RETURN_REQUEST,
    INTENTS.TECHNICAL_SUPPORT
  ],
  
  // Intents that require human only
  [AI_MODES.MANUAL]: [
    INTENTS.COMPLAINT,
    INTENTS.SPEAK_TO_HUMAN,
    INTENTS.SPEAK_TO_MANAGER
  ]
};

/**
 * Role assignment based on intent
 */
export const INTENT_TO_ROLE = {
  // Sales role
  [INTENTS.PRODUCT_INQUIRY]: 'sales',
  [INTENTS.PRICE_INQUIRY]: 'sales',
  [INTENTS.COMPARE_PRODUCTS]: 'sales',
  [INTENTS.AVAILABILITY_CHECK]: 'sales',
  [INTENTS.PLACE_ORDER]: 'sales',
  [INTENTS.NEGOTIATION]: 'sales',
  [INTENTS.BULK_ORDER]: 'sales',
  
  // Marketing role
  [INTENTS.PROMOTION_INQUIRY]: 'marketing',
  [INTENTS.NEW_PRODUCT_INQUIRY]: 'marketing',
  
  // Support role
  [INTENTS.ORDER_STATUS]: 'support',
  [INTENTS.SHIPPING_INFO]: 'support',
  [INTENTS.COMPLAINT]: 'support',
  [INTENTS.RETURN_REQUEST]: 'support',
  [INTENTS.WARRANTY_INQUIRY]: 'support',
  [INTENTS.TECHNICAL_SUPPORT]: 'support',
  
  // Default to sales
  [INTENTS.GREETING]: 'sales',
  [INTENTS.GOODBYE]: 'sales',
  [INTENTS.UNKNOWN]: 'sales'
};
