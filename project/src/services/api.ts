import axios from 'axios';
import { 
  Blanket, 
  DistributorInventoryItem, 
  DistributorOrder, 
  CustomerOrder, 
  SellerInventoryItem,
  StockUpdateRequest,
  CapacityRequest,
  ProductionResponse,
  InventoryUpdateRequest
} from '../types';
import { config } from '../config/environment';

// API Base URLs - Updated to match backend routes
const MANUFACTURER_API_BASE = `${config.manufacturerApiUrl}/api/Manufacturer`;
const DISTRIBUTOR_API_BASE = `${config.distributorApiUrl}/api/Distributor`;
const SELLER_API_BASE = `${config.sellerApiUrl}/api/Seller`;

// Manufacturer API Service - Updated to match backend endpoints
export const manufacturerApi = {
  // GET /api/Manufacturer/blankets → list all blankets
  getBlankets: async (): Promise<Blanket[]> => {
    const response = await axios.get(`${MANUFACTURER_API_BASE}/blankets`);
    return response.data;
  },

  // GET /api/Manufacturer/blankets/{id} → get specific blanket
  getBlanket: async (id: number): Promise<Blanket> => {
    const response = await axios.get(`${MANUFACTURER_API_BASE}/blankets/${id}`);
    return response.data;
  },

  // POST /api/Manufacturer/blankets → add new blanket
  createBlanket: async (blanket: Omit<Blanket, 'id'>): Promise<Blanket> => {
    const response = await axios.post(`${MANUFACTURER_API_BASE}/blankets`, blanket);
    return response.data;
  },

  // PUT /api/Manufacturer/blankets/{id} → update blanket
  updateBlanket: async (id: number, blanket: Blanket): Promise<void> => {
    await axios.put(`${MANUFACTURER_API_BASE}/blankets/${id}`, blanket);
  },

  // DELETE /api/Manufacturer/blankets/{id} → remove blanket
  deleteBlanket: async (id: number): Promise<void> => {
    await axios.delete(`${MANUFACTURER_API_BASE}/blankets/${id}`);
  },

  // GET /api/Manufacturer/stock/{blanketId} → check blanket stock
  getStock: async (blanketId: number): Promise<number> => {
    const response = await axios.get(`${MANUFACTURER_API_BASE}/stock/${blanketId}`);
    return response.data;
  },

  // PUT /api/Manufacturer/stock → update stock level
  updateStock: async (stockUpdate: StockUpdateRequest): Promise<void> => {
    await axios.put(`${MANUFACTURER_API_BASE}/stock`, stockUpdate);
  },

  // POST /api/Manufacturer/production-capacity → check production capacity
  checkProductionCapacity: async (capacityRequest: CapacityRequest): Promise<ProductionResponse> => {
    const response = await axios.post(`${MANUFACTURER_API_BASE}/production-capacity`, capacityRequest);
    return response.data;
  }
};

// Distributor API Service - Updated to match backend endpoints
export const distributorApi = {
  // GET /api/Distributor/inventory → get all inventory
  getAllInventory: async (): Promise<DistributorInventoryItem[]> => {
    const response = await axios.get(`${DISTRIBUTOR_API_BASE}/inventory`);
    return response.data;
  },

  // GET /api/Distributor/inventory/{model} → get inventory by model
  getInventory: async (model: string): Promise<DistributorInventoryItem | null> => {
    try {
      const response = await axios.get(`${DISTRIBUTOR_API_BASE}/inventory/${model}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  // PUT /api/Distributor/inventory → update inventory
  updateInventory: async (inventoryUpdate: InventoryUpdateRequest): Promise<void> => {
    await axios.put(`${DISTRIBUTOR_API_BASE}/inventory`, inventoryUpdate);
  },

  // POST /api/Distributor/order → place new order
  placeOrder: async (order: { model: string; quantity: number }): Promise<DistributorOrder> => {
    const response = await axios.post(`${DISTRIBUTOR_API_BASE}/order`, order);
    return response.data;
  },

  // GET /api/Distributor/orders → get all orders
  getAllOrders: async (): Promise<DistributorOrder[]> => {
    const response = await axios.get(`${DISTRIBUTOR_API_BASE}/orders`);
    return response.data;
  },

  // GET /api/Distributor/orders/pending → view pending orders
  getPendingOrders: async (): Promise<DistributorOrder[]> => {
    const response = await axios.get(`${DISTRIBUTOR_API_BASE}/orders/pending`);
    return response.data;
  }
};

// Seller API Service - Updated to match backend endpoints
export const sellerApi = {
  // GET /api/Seller/inventory → get all inventory
  getAllInventory: async (): Promise<SellerInventoryItem[]> => {
    const response = await axios.get(`${SELLER_API_BASE}/inventory`);
    return response.data;
  },

  // GET /api/Seller/inventory/{model} → check inventory by model
  getInventory: async (model: string): Promise<SellerInventoryItem | null> => {
    try {
      const response = await axios.get(`${SELLER_API_BASE}/inventory/${model}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  // PUT /api/Seller/inventory → update seller inventory
  updateInventory: async (inventoryUpdate: InventoryUpdateRequest): Promise<void> => {
    await axios.put(`${SELLER_API_BASE}/inventory`, inventoryUpdate);
  },

  // PUT /api/Seller/order-status/{orderId} → update order status
  updateOrderStatus: async (orderId: string, status: string): Promise<void> => {
    await axios.put(`${SELLER_API_BASE}/order-status/${orderId}`, { status });
  },

  // POST /api/Seller/order → place customer order
  placeOrder: async (order: Omit<CustomerOrder, 'id'>): Promise<CustomerOrder> => {
    const response = await axios.post(`${SELLER_API_BASE}/order`, order);
    return response.data;
  },

  // GET /api/Seller/orders → get all orders
  getAllOrders: async (): Promise<CustomerOrder[]> => {
    const response = await axios.get(`${SELLER_API_BASE}/orders`);
    return response.data;
  },

  // GET /api/Seller/orders/{customerId} → get orders by customer
  getCustomerOrders: async (customerId: string): Promise<CustomerOrder[]> => {
    const response = await axios.get(`${SELLER_API_BASE}/orders/${customerId}`);
    return response.data;
  }
}; 