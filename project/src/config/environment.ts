// Environment configuration for API endpoints
export const config = {
  // API Base URLs - Updated to match backend structure
  manufacturerApiUrl: import.meta.env.VITE_MANUFACTURER_API_URL || 'http://localhost:5140',
  distributorApiUrl: import.meta.env.VITE_DISTRIBUTOR_API_URL || 'http://localhost:5106',
  sellerApiUrl: import.meta.env.VITE_SELLER_API_URL || 'http://localhost:5088',
  
  // API Endpoints - Updated to match backend controller routes
  manufacturer: {
    blankets: '/api/Manufacturer/blankets',
    stock: '/api/Manufacturer/stock',
    productionCapacity: '/api/Manufacturer/production-capacity',
  },
  distributor: {
    inventory: '/api/Distributor/inventory',
    order: '/api/Distributor/order',
    orders: '/api/Distributor/orders',
    pendingOrders: '/api/Distributor/orders/pending',
  },
  seller: {
    inventory: '/api/Seller/inventory',
    order: '/api/Seller/order',
    orders: '/api/Seller/orders',
  },
  
  // App configuration
  appName: 'Cozy Comfort Blankets',
  appVersion: '1.0.0',
  
  // Development settings
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
}; 