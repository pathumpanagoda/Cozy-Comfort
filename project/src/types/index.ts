export type UserRole = 'manufacturer' | 'distributor' | 'seller';

export type Material = 'Wool' | 'Cashmere' | 'Cotton' | 'Fleece' | 'Silk';

// Manufacturer Service Types - Updated to match backend
export interface Blanket {
  id: number;
  model: string;
  material: string;
  stockQuantity: number;
  productionCapacity: number;
  price: number;
  description: string;
}

export interface StockUpdateRequest {
  blanketId: number;
  quantity: number;
}

export interface CapacityRequest {
  blanketId: number;
  quantity: number;
}

export interface ProductionResponse {
  canProduce: boolean;
  daysRequired: number;
}

// Distributor Service Types - Updated to match backend
export interface DistributorInventoryItem {
  id: number;
  model: string;
  stockQuantity: number;
}

export interface DistributorOrder {
  id: number;
  model: string;
  quantity: number;
  status: "Pending" | "Fulfilled" | "AwaitingManufacturer" | "AwaitingDistributor" | "AwaitingManufacturer";
}

export interface InventoryUpdateRequest {
  model: string;
  quantity: number;
}

// Seller Service Types - Updated to match backend
export interface CustomerOrder {
  id: number;
  customerId: string;
  model: string;
  quantity: number;
  status: "Pending" | "Fulfilled" | "Backordered" | "AwaitingManufacturer" | "AwaitingDistributor";
  orderDate: string;
  estimatedDelivery?: string;
}

export interface SellerInventoryItem {
  id: number;
  model: string;
  stockQuantity: number;
}

// Legacy types for backward compatibility
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  company: string;
}

export interface Order {
  id: string;
  blanketId: string;
  blanketName: string;
  sellerId: string;
  sellerName: string;
  distributorId: string;
  quantity: number;
  status: string;
  orderDate: string;
  estimatedDelivery?: string;
  totalPrice: number;
  notes?: string;
}

export interface InventoryItem {
  id: string;
  blanketId: string;
  blanketName: string;
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  lastRestocked: string;
  material: Material;
}