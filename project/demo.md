# Demo Guide - Cozy Comfort Blanket Supply Chain

## 🚀 Quick Start Demo

This guide will help you test the complete supply chain flow from manufacturer to seller.

### Prerequisites
1. Ensure all three backend services are running:
   - Manufacturer Service: `http://localhost:5140`
   - Distributor Service: `http://localhost:5106` 
   - Seller Service: `http://localhost:5088`

2. Start the frontend application:
   ```bash
   npm run dev
   ```

### Demo Flow

#### 1. 🧵 Manufacturer Dashboard
1. Navigate to the home page
2. Click "Enter Manufacturer Dashboard"
3. **Create a new blanket:**
   - Click "Add Blanket"
   - Fill in details: Model "Classic", Material "Wool", Stock 100, Price 50
   - Click "Create"
4. **Update stock:**
   - Click the inventory icon next to stock quantity
   - Enter new quantity (e.g., 150)
5. **Update production capacity:**
   - Click the factory icon next to production capacity
   - Enter new capacity (e.g., 75)

#### 2. 🚚 Distributor Dashboard
1. Go back to home page
2. Click "Enter Distributor Dashboard"
3. **Place order to manufacturer:**
   - Click "Place Order"
   - Enter Model "Classic", Quantity 50
   - Click "Place Order"
4. **Update inventory:**
   - Click "Update Inventory"
   - Enter Model "Classic", Quantity 200
   - Click "Update Inventory"
5. **View pending orders:**
   - Check the "Pending Orders" table

#### 3. 🧍 Seller Dashboard
1. Go back to home page
2. Click "Enter Seller Dashboard"
3. **Place customer order:**
   - Click "Place Order"
   - Enter Customer ID "CUST001", Model "Classic", Quantity 10
   - Click "Place Order"
4. **Update seller inventory:**
   - Click "Update Inventory"
   - Enter Model "Classic", Quantity 25
   - Click "Update Inventory"
5. **View customer orders:**
   - Enter Customer ID "CUST001" in the search field
   - Click "View Orders"

### Expected Results

#### Manufacturer Dashboard
- ✅ Blanket created with specified details
- ✅ Stock quantity updated
- ✅ Production capacity updated
- ✅ Visual status indicators (In Stock, Low Stock, Out of Stock)

#### Distributor Dashboard
- ✅ Order placed to manufacturer
- ✅ Inventory updated
- ✅ Pending orders visible in table
- ✅ Status tracking (Pending, Fulfilled, AwaitingManufacturer)

#### Seller Dashboard
- ✅ Customer order placed to distributor
- ✅ Seller inventory updated
- ✅ Customer order history visible
- ✅ Stock status indicators

### Troubleshooting

#### Common Issues

1. **API Connection Errors**
   - Ensure all backend services are running
   - Check that ports 5140, 5106, and 5088 are available
   - Verify API endpoints in browser developer tools

2. **CORS Errors**
   - Backend services should allow requests from `http://localhost:5173`
   - Check backend CORS configuration

3. **Data Not Loading**
   - Check browser console for errors
   - Verify API responses in Network tab
   - Ensure backend services have sample data

#### Testing API Endpoints

You can test the APIs directly using curl or Postman:

```bash
# Test Manufacturer API
curl http://localhost:5140/api/Manufacturer/blankets

# Test Distributor API
curl http://localhost:5106/api/Distributor/inventory/Classic

# Test Seller API
curl http://localhost:5088/api/Seller/inventory/Classic
```

### Demo Data

The system works with the following sample data structure:

```json
// Manufacturer Blanket
{
  "id": 1,
  "model": "Classic",
  "material": "Wool",
  "stockQuantity": 100,
  "productionCapacity": 50,
  "price": 50,
  "description": "Classic wool blanket"
}

// Distributor Inventory
{
  "id": 1,
  "model": "Classic",
  "stockQuantity": 200
}

// Customer Order
{
  "id": 1,
  "customerId": "CUST001",
  "model": "Classic",
  "quantity": 10,
  "status": "Pending",
  "orderDate": "2024-01-15"
}
```

### Next Steps

After completing the demo:
1. Explore additional features in each dashboard
2. Test error scenarios (network failures, invalid data)
3. Try different blanket models and materials
4. Test the responsive design on different screen sizes 