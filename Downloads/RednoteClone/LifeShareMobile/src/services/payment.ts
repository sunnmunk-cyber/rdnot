import { api } from '../config/api';

export interface PaymentMethod {
  id: string;
  type: 'card' | 'upi' | 'wallet' | 'cod';
  last4?: string;
  brand?: string;
  expiryMonth?: number;
  expiryYear?: number;
  upiId?: string;
  walletName?: string;
  isDefault: boolean;
}

export interface ShippingAddress {
  id?: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
  variant?: string;
}

export interface CreateOrderRequest {
  items: OrderItem[];
  shippingAddressId: string;
  paymentMethodId?: string;
  paymentType: 'card' | 'upi' | 'wallet' | 'cod';
  couponCode?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  createdAt: string;
  estimatedDelivery?: string;
}

class PaymentService {
  // Shipping Addresses
  async getAddresses(): Promise<ShippingAddress[]> {
    try {
      const response = await api.get('/addresses');
      return response.data;
    } catch (error) {
      return [];
    }
  }

  async addAddress(address: Omit<ShippingAddress, 'id'>): Promise<ShippingAddress | null> {
    try {
      const response = await api.post('/addresses', address);
      return response.data;
    } catch (error) {
      console.error('Failed to add address:', error);
      return null;
    }
  }

  async updateAddress(id: string, address: Partial<ShippingAddress>): Promise<boolean> {
    try {
      await api.patch(`/addresses/${id}`, address);
      return true;
    } catch (error) {
      return false;
    }
  }

  async deleteAddress(id: string): Promise<boolean> {
    try {
      await api.delete(`/addresses/${id}`);
      return true;
    } catch (error) {
      return false;
    }
  }

  async setDefaultAddress(id: string): Promise<boolean> {
    try {
      await api.post(`/addresses/${id}/default`);
      return true;
    } catch (error) {
      return false;
    }
  }

  // Payment Methods
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    try {
      const response = await api.get('/payment-methods');
      return response.data;
    } catch (error) {
      return [];
    }
  }

  async addPaymentMethod(method: Partial<PaymentMethod>): Promise<PaymentMethod | null> {
    try {
      const response = await api.post('/payment-methods', method);
      return response.data;
    } catch (error) {
      return null;
    }
  }

  async deletePaymentMethod(id: string): Promise<boolean> {
    try {
      await api.delete(`/payment-methods/${id}`);
      return true;
    } catch (error) {
      return false;
    }
  }

  // Coupons
  async validateCoupon(code: string, subtotal: number): Promise<{ valid: boolean; discount: number; message?: string }> {
    try {
      const response = await api.post('/coupons/validate', { code, subtotal });
      return response.data;
    } catch (error: any) {
      return { valid: false, discount: 0, message: error.response?.data?.error || 'Invalid coupon' };
    }
  }

  // Orders
  async createOrder(request: CreateOrderRequest): Promise<{ success: boolean; order?: Order; razorpayConfig?: any; error?: string }> {
    try {
      const response = await api.post('/checkout', request);
      
      // If payment is required (Razorpay)
      if (response.data.status === 'pending_payment') {
        return { success: true, razorpayConfig: response.data };
      }

      return { success: true, order: response.data };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.error || 'Failed to create order' };
    }
  }

  async verifyPayment(data: any): Promise<{ success: boolean; order?: Order; error?: string }> {
    try {
      const response = await api.post('/payments/verify', data);
      return { success: true, order: response.data.order };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.error || 'Payment verification failed' };
    }
  }

  async getOrders(): Promise<Order[]> {
    try {
      const response = await api.get('/orders');
      return response.data;
    } catch (error) {
      return [];
    }
  }

  async getOrder(id: string): Promise<Order | null> {
    try {
      const response = await api.get(`/orders/${id}`);
      return response.data;
    } catch (error) {
      return null;
    }
  }

  async cancelOrder(id: string): Promise<boolean> {
    try {
      await api.post(`/orders/${id}/cancel`);
      return true;
    } catch (error) {
      return false;
    }
  }

  // Calculate totals
  calculateTotals(items: { price: number; quantity: number }[], discount: number = 0) {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal > 499 ? 0 : 49;
    const total = Math.max(0, subtotal + shipping - discount);
    return { subtotal, shipping, discount, total };
  }
}

export const paymentService = new PaymentService();
export default paymentService;
