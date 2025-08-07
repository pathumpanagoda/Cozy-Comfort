import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Alert,
  Snackbar,
  IconButton,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CardMedia,
  CardActions
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  ShoppingCart as ShoppingCartIcon,
  History as HistoryIcon,
  Search as SearchIcon,
  Person as PersonIcon,
  LocalShipping as LocalShippingIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { sellerApi, manufacturerApi } from '../../services/api';
import { SellerInventoryItem, CustomerOrder, Blanket } from '../../types';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

interface CartItem {
  blanket: Blanket;
  quantity: number;
}

const blanketImages = [
  new URL('../../images/1.jpg', import.meta.url).href,
  new URL('../../images/2.jpg', import.meta.url).href,
  new URL('../../images/3.webp', import.meta.url).href,
  new URL('../../images/4.jpg', import.meta.url).href,
  new URL('../../images/5.png', import.meta.url).href,
  new URL('../../images/6.jpg', import.meta.url).href,
  new URL('../../images/7.jpeg', import.meta.url).href,
];

const SellerDashboard: React.FC = () => {
  const [availableBlankets, setAvailableBlankets] = useState<Blanket[]>([]);
  const [customerOrders, setCustomerOrders] = useState<CustomerOrder[]>([]);
  const [sellerInventory, setSellerInventory] = useState<SellerInventoryItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMaterial, setFilterMaterial] = useState<string>('All');
  const [openOrderDialog, setOpenOrderDialog] = useState(false);
  const [openInventoryUpdateDialog, setOpenInventoryUpdateDialog] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [inventoryFormData, setInventoryFormData] = useState<{ model: string; quantity: number }>({
    model: '',
    quantity: 0
  });
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'warning' | 'info' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch available blankets from manufacturer
      const blanketsData = await manufacturerApi.getBlankets();
      setAvailableBlankets(blanketsData);
      
      // Fetch seller inventory
      const inventoryData = await sellerApi.getAllInventory();
      setSellerInventory(inventoryData);
      
      // Fetch customer orders
      const ordersData = await sellerApi.getAllOrders();
      setCustomerOrders(ordersData);
      
      setError(null);
    } catch (err) {
      setError('Failed to fetch data');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddToCart = (blanket: Blanket, quantity: number = 1) => {
    setCart(prev => {
      const existingItem = prev.find(item => item.blanket.id === blanket.id);
      if (existingItem) {
        return prev.map(item =>
          item.blanket.id === blanket.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { blanket, quantity }];
    });
    setSnackbar({ open: true, message: `${blanket.model} added to cart`, severity: 'success' });
  };

  const handleRemoveFromCart = (blanketId: number) => {
    setCart(prev => prev.filter(item => item.blanket.id !== blanketId));
    setSnackbar({ open: true, message: 'Item removed from cart', severity: 'success' });
  };

  const handleUpdateCartQuantity = (blanketId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveFromCart(blanketId);
      return;
    }
    setCart(prev => prev.map(item =>
      item.blanket.id === blanketId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const checkSellerInventory = (model: string, quantity: number): boolean => {
    const inventoryItem = sellerInventory.find(item => item.model === model);
    return inventoryItem ? inventoryItem.stockQuantity >= quantity : false;
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      setSnackbar({ open: true, message: 'Cart is empty', severity: 'error' });
      return;
    }

    if (!selectedCustomerId.trim()) {
      setSnackbar({ open: true, message: 'Please enter a customer ID', severity: 'error' });
      return;
    }

    try {
      // Check inventory for each item before placing order
      const ordersToPlace = [];
      const insufficientItems = [];

      for (const item of cart) {
        if (checkSellerInventory(item.blanket.model, item.quantity)) {
                     ordersToPlace.push({
             customerId: selectedCustomerId,
             model: item.blanket.model,
             quantity: item.quantity,
             status: 'Fulfilled' as const,
             orderDate: new Date().toISOString()
           });
         } else {
           insufficientItems.push(item);
           ordersToPlace.push({
             customerId: selectedCustomerId,
             model: item.blanket.model,
             quantity: item.quantity,
             status: 'Pending' as const,
             orderDate: new Date().toISOString()
           });
        }
      }

      // Place all orders
      const orderPromises = ordersToPlace.map(order => sellerApi.placeOrder(order));
      await Promise.all(orderPromises);
      
      if (insufficientItems.length > 0) {
        setSnackbar({ 
          open: true, 
          message: `Orders placed. ${insufficientItems.length} items need distributor check.`, 
          severity: 'warning' 
        });
      } else {
        setSnackbar({ open: true, message: 'All orders fulfilled successfully', severity: 'success' });
      }
      
      setCart([]);
      setOpenOrderDialog(false);
      fetchData();
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to place orders', severity: 'error' });
      console.error('Error placing orders:', err);
    }
  };

  const handleCheckInventory = async (order: CustomerOrder) => {
    try {
      // Check seller inventory for this model
      const sellerInventory = await sellerApi.getInventory(order.model);
      const sellerHasStock = sellerInventory ? sellerInventory.stockQuantity >= order.quantity : false;
      if (sellerHasStock) {
        // Deduct inventory and fulfill
        await sellerApi.updateInventory({
          model: order.model,
          quantity: -(order.quantity)
        });
        await sellerApi.updateOrderStatus(order.id.toString(), 'Fulfilled');
        setSnackbar({ open: true, message: `Order ${order.id} fulfilled from seller inventory.`, severity: 'success' });
      } else {
        // Not enough stock, set to AwaitingDistributor
        await sellerApi.updateOrderStatus(order.id.toString(), 'AwaitingDistributor');
        setSnackbar({ open: true, message: `Order ${order.id} set to AwaitingDistributor (insufficient seller stock).`, severity: 'info' });
      }
      fetchData();
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to process order', severity: 'error' });
      console.error('Error processing order:', err);
    }
  };

  const handleUpdateInventory = async () => {
    try {
      await sellerApi.updateInventory(inventoryFormData);
      setSnackbar({ open: true, message: 'Inventory updated successfully', severity: 'success' });
      setOpenInventoryUpdateDialog(false);
      setInventoryFormData({ model: '', quantity: 0 });
      fetchData();
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to update inventory', severity: 'error' });
      console.error('Error updating inventory:', err);
    }
  };

  const handleViewCustomerOrders = async (customerId: string) => {
    if (!customerId.trim()) {
      setSnackbar({ open: true, message: 'Please enter a customer ID', severity: 'error' });
      return;
    }

    try {
      const orders = await sellerApi.getCustomerOrders(customerId);
      setCustomerOrders(orders);
      setSelectedCustomerId(customerId);
      setSnackbar({ open: true, message: `Found ${orders.length} orders for customer ${customerId}`, severity: 'success' });
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to fetch customer orders', severity: 'error' });
      console.error('Error fetching customer orders:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'warning';
      case 'Fulfilled': return 'success';
      case 'Backordered': return 'error';
      case 'AwaitingManufacturer': return 'info';
      case 'AwaitingDistributor': return 'warning';
      default: return 'default';
    }
  };

  const getStockStatus = (quantity: number) => {
    if (quantity === 0) return { label: 'Out of Stock', color: 'error' as const };
    if (quantity < 10) return { label: 'Low Stock', color: 'warning' as const };
    return { label: 'In Stock', color: 'success' as const };
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const filteredBlankets = availableBlankets.filter(blanket => {
    const matchesSearch = blanket.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         blanket.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMaterial = filterMaterial === 'All' || blanket.material === filterMaterial;
    return matchesSearch && matchesMaterial;
  });

  const cartTotal = cart.reduce((sum, item) => sum + (item.blanket.price * item.quantity), 0);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Loading seller data...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ mb: 1, fontWeight: 600 }}>
          Seller Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Browse products and manage your orders
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    backgroundColor: 'warning.light',
                    color: 'warning.contrastText',
                  }}
                >
                  <ShoppingCartIcon />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {cart.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Items in Cart
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText',
                  }}
                >
                  <HistoryIcon />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {customerOrders.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Orders
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    backgroundColor: 'success.light',
                    color: 'success.contrastText',
                  }}
                >
                  <SearchIcon />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {availableBlankets.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Available Products
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    backgroundColor: 'info.light',
                    color: 'info.contrastText',
                  }}
                >
                  <LocalShippingIcon />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {sellerInventory.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Inventory Items
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Card>
        <CardContent>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
              <Tab label="PRODUCT CATALOG" />
              <Tab label="ORDER MANAGEMENT" />
              <Tab label="INVENTORY MANAGEMENT" />
              <Tab label="ORDER HISTORY" />
              <Tab label={`SHOPPING CART (${cart.length})`} />
            </Tabs>
          </Box>

          {/* Product Catalog Tab */}
          <TabPanel value={tabValue} index={0}>
            {/* Search and Filter */}
            <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
              <TextField
                label="Search products"
                variant="outlined"
                size="small"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ minWidth: 200 }}
              />
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Material</InputLabel>
                <Select
                  value={filterMaterial}
                  label="Material"
                  onChange={(e) => setFilterMaterial(e.target.value)}
                >
                  <MenuItem value="All">All</MenuItem>
                  <MenuItem value="Wool">Wool</MenuItem>
                  <MenuItem value="Cashmere">Cashmere</MenuItem>
                  <MenuItem value="Cotton">Cotton</MenuItem>
                  <MenuItem value="Fleece">Fleece</MenuItem>
                  <MenuItem value="Silk">Silk</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Product Grid */}
            <Grid container spacing={3}>
              {filteredBlankets.map((blanket) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={blanket.id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <CardMedia
                      component="img"
                      height="140"
                      image={blanketImages[typeof blanket.id === 'number' ? blanket.id % blanketImages.length : Math.floor(Math.random() * blanketImages.length)]}
                      alt={blanket.model}
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                        {blanket.model}
                      </Typography>
                      <Chip label={blanket.material} size="small" sx={{ mb: 1 }} />
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {blanket.description}
                      </Typography>
                      <Typography variant="h6" color="primary" sx={{ fontWeight: 600 }}>
                        Rs {blanket.price}
                      </Typography>
                    </CardContent>
                    <CardActions>
                      <Button
                        size="small"
                        variant="contained"
                        fullWidth
                        onClick={() => handleAddToCart(blanket)}
                      >
                        Add to Cart
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </TabPanel>

          {/* Order Management Tab */}
          <TabPanel value={tabValue} index={1}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Manage Orders
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                View and manage all customer orders
              </Typography>
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Order ID</TableCell>
                    <TableCell>Customer ID</TableCell>
                    <TableCell>Model</TableCell>
                    <TableCell>Quantity</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Order Date</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {customerOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        <Box sx={{ py: 4 }}>
                          <Typography variant="body1" color="text.secondary">
                            No orders found
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Orders will appear here once customers place them
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    customerOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell>{order.id}</TableCell>
                        <TableCell>{order.customerId}</TableCell>
                        <TableCell>{order.model}</TableCell>
                        <TableCell>{order.quantity}</TableCell>
                        <TableCell>
                          <Chip
                            label={order.status}
                            color={getStatusColor(order.status) as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{formatDate(order.orderDate)}</TableCell>
                        <TableCell>
                          {order.status === 'Pending' && (
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<RefreshIcon />}
                              onClick={() => handleCheckInventory(order)}
                            >
                              Check Inventory
                            </Button>
                          )}
                          {order.status !== 'Pending' && (
                            <Typography variant="body2" color="text.secondary">
                              {order.status === 'Fulfilled' ? '✅ Completed' : 
                               order.status === 'AwaitingManufacturer' ? '🏭 In Production' :
                               order.status === 'AwaitingDistributor' ? '🚚 With Distributor' :
                               order.status === 'Backordered' ? '⏳ Backordered' : 'Processed'}
                            </Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </TabPanel>

          {/* Inventory Management Tab */}
          <TabPanel value={tabValue} index={2}>
            <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setOpenInventoryUpdateDialog(true)}
              >
                Update Inventory
              </Button>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {sellerInventory.map(item => {
                const stockStatus = getStockStatus(item.stockQuantity);
                const blanketDetails = availableBlankets.find(b => b.model === item.model);
                return (
                  <Card key={item.id} variant="outlined">
                    <CardContent sx={{ py: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          {item.model}
                        </Typography>
                        <Chip label={blanketDetails?.material || 'N/A'} size="small" />
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                          Available: {item.stockQuantity}
                        </Typography>
                        <Chip 
                          label={stockStatus.label} 
                          color={stockStatus.color} 
                          size="small" 
                        />
                      </Box>
                      {item.stockQuantity < 10 && (
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<RefreshIcon />}
                          onClick={() => {
                            setInventoryFormData({ model: item.model, quantity: 20 });
                            setOpenInventoryUpdateDialog(true);
                          }}
                          fullWidth
                          sx={{ mt: 1 }}
                        >
                          Request Restock
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </Box>
          </TabPanel>

          {/* Order History Tab */}
          <TabPanel value={tabValue} index={3}>
            <Box sx={{ mb: 3 }}>
              <Box display="flex" alignItems="center" gap={2}>
                <TextField
                  label="Customer ID"
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  placeholder="Enter customer ID to view orders"
                  sx={{ minWidth: 300 }}
                />
                <Button
                  variant="contained"
                  startIcon={<PersonIcon />}
                  onClick={() => handleViewCustomerOrders(selectedCustomerId)}
                  disabled={!selectedCustomerId.trim()}
                >
                  View Orders
                </Button>
              </Box>
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Order ID</TableCell>
                    <TableCell>Customer ID</TableCell>
                    <TableCell>Model</TableCell>
                    <TableCell>Quantity</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Order Date</TableCell>
                    <TableCell>Estimated Delivery</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {customerOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>{order.id}</TableCell>
                      <TableCell>{order.customerId}</TableCell>
                      <TableCell>{order.model}</TableCell>
                      <TableCell>{order.quantity}</TableCell>
                      <TableCell>
                        <Chip
                          label={order.status}
                          color={getStatusColor(order.status) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{formatDate(order.orderDate)}</TableCell>
                      <TableCell>
                        {order.estimatedDelivery ? formatDate(order.estimatedDelivery) : 'N/A'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </TabPanel>

          {/* Shopping Cart Tab */}
          <TabPanel value={tabValue} index={4}>
            {cart.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <ShoppingCartIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  Your cart is empty
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Add some products to get started
                </Typography>
              </Box>
            ) : (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6">Cart Items</Typography>
                  <Button
                    variant="contained"
                    onClick={() => setOpenOrderDialog(true)}
                    disabled={cart.length === 0}
                  >
                    Place Order
                  </Button>
                </Box>

                <Grid container spacing={2}>
                  {cart.map(item => (
                    <Grid item xs={12} key={item.blanket.id}>
                      <Card variant="outlined">
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                              <img
                                src={blanketImages[typeof item.blanket.id === 'number' ? item.blanket.id % blanketImages.length : 0]}
                                alt={item.blanket.model}
                                style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 8 }}
                              />
                              <Box>
                                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                  {item.blanket.model}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  Quantity: {item.quantity} × Rs {item.blanket.price}
                                </Typography>
                              </Box>
                            </Box>
                            <Box sx={{ textAlign: 'right' }}>
                              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                Rs {(item.blanket.price * item.quantity).toFixed(2)}
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                <IconButton
                                  size="small"
                                  onClick={() => handleUpdateCartQuantity(item.blanket.id, item.quantity - 1)}
                                >
                                  <RemoveIcon />
                                </IconButton>
                                <Typography>{item.quantity}</Typography>
                                <IconButton
                                  size="small"
                                  onClick={() => handleUpdateCartQuantity(item.blanket.id, item.quantity + 1)}
                                >
                                  <AddIcon />
                                </IconButton>
                                <Button
                                  size="small"
                                  color="error"
                                  onClick={() => handleRemoveFromCart(item.blanket.id)}
                                >
                                  Remove
                                </Button>
                              </Box>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>

                <Box sx={{ mt: 3, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
                  <Typography variant="h5" sx={{ textAlign: 'right', fontWeight: 600 }}>
                    Total: Rs {cartTotal.toFixed(2)}
                  </Typography>
                </Box>
              </Box>
            )}
          </TabPanel>
        </CardContent>
      </Card>

      {/* Place Order Dialog */}
      <Dialog open={openOrderDialog} onClose={() => setOpenOrderDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Place Order</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Customer ID"
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  placeholder="Enter customer ID"
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  Order Summary:
                </Typography>
                {cart.map(item => (
                  <Box key={item.blanket.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
                    <Typography>{item.blanket.model} × {item.quantity}</Typography>
                    <Typography>Rs {(item.blanket.price * item.quantity).toFixed(2)}</Typography>
                  </Box>
                ))}
                <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 1, mt: 1 }}>
                  <Typography variant="h6">Total: Rs {cartTotal.toFixed(2)}</Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenOrderDialog(false)}>Cancel</Button>
          <Button onClick={handlePlaceOrder} variant="contained">
            Place Order
          </Button>
        </DialogActions>
      </Dialog>

      {/* Update Inventory Dialog */}
      <Dialog open={openInventoryUpdateDialog} onClose={() => setOpenInventoryUpdateDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Update Seller Inventory</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth required>
                  <InputLabel>Model</InputLabel>
                  <Select
                    value={inventoryFormData.model}
                    label="Model"
                    required
                    onChange={(e) => setInventoryFormData({ ...inventoryFormData, model: e.target.value })}
                  >
                    {availableBlankets.map((blanket) => (
                      <MenuItem key={blanket.id} value={blanket.model}>
                        {blanket.model} - {blanket.material} (Rs {blanket.price})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  type="number"
                  label="New Stock Quantity"
                  value={inventoryFormData.quantity}
                  onChange={(e) => setInventoryFormData({ ...inventoryFormData, quantity: parseInt(e.target.value) || 0 })}
                  inputProps={{ min: 0 }}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenInventoryUpdateDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleUpdateInventory} 
            variant="contained"
            disabled={!inventoryFormData.model || inventoryFormData.quantity < 0}
          >
            Update Inventory
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SellerDashboard;