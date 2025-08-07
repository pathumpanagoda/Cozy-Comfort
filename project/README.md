# Cozy Comfort Blanket Supply Chain Management System

A comprehensive React-based web application for managing the complete blanket supply chain, connecting manufacturers, distributors, and sellers through a modern, intuitive interface.

## 🏗️ Architecture

The system consists of three main services, each with their own API endpoints:

### 🧵 Manufacturer Service (Port 5140)
- **GET** `/api/Manufacturer/blankets` - List all blankets
- **POST** `/api/Manufacturer/blankets` - Add new blanket
- **PUT** `/api/Manufacturer/blankets/{id}` - Update blanket
- **DELETE** `/api/Manufacturer/blankets/{id}` - Remove blanket
- **GET** `/api/Manufacturer/stock/{blanketId}` - Check blanket stock
- **PUT** `/api/Manufacturer/stock` - Update stock level
- **POST** `/api/Manufacturer/production-capacity` - Update production capacity

### 🚚 Distributor Service (Port 5106)
- **GET** `/api/Distributor/inventory/{model}` - Get blanket inventory by model
- **PUT** `/api/Distributor/inventory` - Update inventory
- **POST** `/api/Distributor/order` - Place new order to manufacturer
- **GET** `/api/Distributor/orders/pending` - View pending seller orders

### 🧍 Seller Service (Port 5088)
- **GET** `/api/Seller/inventory/{model}` - Check if blanket is available at seller
- **PUT** `/api/Seller/inventory` - Update seller stock
- **POST** `/api/Seller/order` - Place order to distributor
- **GET** `/api/Seller/orders/{customerId}` - View past orders by customer

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Backend services running on their respective ports

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

## 🎯 Features

### Manufacturer Dashboard
- **Blanket Management**: Create, read, update, and delete blanket products
- **Stock Management**: Monitor and update stock quantities in real-time
- **Production Capacity**: Set and adjust production capacity for each blanket model
- **Inventory Overview**: Visual dashboard with stock status indicators
- **Real-time Updates**: Instant feedback on all operations

### Distributor Dashboard
- **Inventory Tracking**: Monitor blanket inventory across all models
- **Order Management**: Place orders to manufacturers and track pending orders
- **Stock Updates**: Update inventory levels as blankets are received
- **Order Status**: Track order fulfillment status (Pending, Fulfilled, AwaitingManufacturer)

### Seller Dashboard
- **Inventory Management**: Check and update seller inventory
- **Customer Orders**: Place orders to distributors on behalf of customers
- **Order History**: View past orders by customer ID
- **Stock Alerts**: Visual indicators for low stock items

## 🛠️ Technology Stack

- **Frontend**: React 18 with TypeScript
- **UI Framework**: Material-UI (MUI) v5
- **Routing**: React Router DOM v7
- **HTTP Client**: Axios
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + MUI Theme
- **Icons**: Material Icons + Lucide React

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── HomePage.tsx    # Landing page with role selection
│   ├── Layout.tsx      # Main layout with navigation
│   └── ...
├── contexts/           # React contexts
│   └── AuthContext.tsx # Authentication state management
├── features/           # Feature-specific components
│   ├── manufacturer/   # Manufacturer dashboard
│   ├── distributor/    # Distributor dashboard
│   └── seller/         # Seller dashboard
├── services/           # API service layer
│   └── api.ts         # HTTP client and API endpoints
├── types/             # TypeScript type definitions
│   └── index.ts       # Shared types and interfaces
├── theme/             # MUI theme configuration
│   └── index.ts       # Custom theme setup
└── utils/             # Utility functions
    └── mockData.ts    # Mock data for development
```

## 🔐 Authentication

The system uses a simple role-based authentication system:
- **Manufacturer**: Access to manufacturer dashboard
- **Distributor**: Access to distributor dashboard  
- **Seller**: Access to seller dashboard

Authentication state is persisted in localStorage for development purposes.

## 🎨 UI/UX Features

- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Modern Interface**: Clean, intuitive Material Design
- **Real-time Feedback**: Snackbar notifications for all operations
- **Loading States**: Proper loading indicators during API calls
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Status Indicators**: Color-coded chips for order and stock status

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_MANUFACTURER_API_URL=http://localhost:5140
VITE_DISTRIBUTOR_API_URL=http://localhost:5106
VITE_SELLER_API_URL=http://localhost:5088
```

## 🚀 Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Deploy the `dist` folder** to your web server

3. **Configure environment variables** for production API endpoints

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions, please contact the development team or create an issue in the repository. 