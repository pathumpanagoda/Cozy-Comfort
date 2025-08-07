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
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  CircularProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Refresh as RefreshIcon,
  Inventory as InventoryIcon,
  ShoppingCart as ShoppingCartIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  LocalShipping as LocalShippingIcon,
  Warning as WarningIcon,
  PendingActions as PendingActionsIcon,
  CheckCircle as CheckCircleIcon,
  Visibility as VisibilityIcon,
  Factory as FactoryIcon
} from '@mui/icons-material';
import { distributorApi, manufacturerApi, sellerApi } from '../../services/api';
import { DistributorInventoryItem, DistributorOrder, Blanket, InventoryUpdateRequest } from '../../types';

interface OrderFormData {
  model: string;
  quantity: number;
}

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

const DistributorDashboard: React.FC = () => {
  const [inventory, setInventory] = useState<DistributorInventoryItem[]>([]);
  const [pendingOrders, setPendingOrders] = useState<DistributorOrder[]>([]);
  const [allOrders, setAllOrders] = useState<DistributorOrder[]>([]);
  const [availableBlankets, setAvailableBlankets] = useState<Blanket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openOrderDialog, setOpenOrderDialog] = useState(false);
  const [openInventoryDialog, setOpenInventoryDialog] = useState(false);
  const [openInventoryCheckDialog, setOpenInventoryCheckDialog] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [orderFormData, setOrderFormData] = useState<OrderFormData>({
    model: '',
    quantity: 0
  });
  const [inventoryFormData, setInventoryFormData] = useState<InventoryUpdateRequest>({
    model: '',
    quantity: 0
  });
  const [selectedOrder, setSelectedOrder] = useState<DistributorOrder | null>(null);
  const [checkingInventory, setCheckingInventory] = useState(false);
  const [inventoryCheckResult, setInventoryCheckResult] = useState<{
    hasStock: boolean;
    availableStock: number;
    canManufacture: boolean;
    daysRequired: number;
  } | null>(null);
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
      
      // Fetch all inventory items
      const inventoryData = await distributorApi.getAllInventory();
      setInventory(inventoryData || []);
      
      // Fetch pending orders
      const pendingOrdersData = await distributorApi.getPendingOrders();
      setPendingOrders(pendingOrdersData);
      
      // Fetch all orders
      const allOrdersData = await sellerApi.getAllOrders();
      setAllOrders(allOrdersData as DistributorOrder[]);
      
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

  const handlePlaceOrder = async () => {
    try {
      const order = await distributorApi.placeOrder(orderFormData);
      
      // Update order status to AwaitingDistributor for processing
      await sellerApi.updateOrderStatus(order.id.toString(), 'AwaitingDistributor');
      
      setSnackbar({ open: true, message: 'Order placed successfully and status updated to AwaitingDistributor', severity: 'success' });
      setOpenOrderDialog(false);
      setOrderFormData({ model: '', quantity: 0 });
      fetchData();
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to place order', severity: 'error' });
      console.error('Error placing order:', err);
    }
  };

  const handleUpdateInventory = async () => {
    try {
      await distributorApi.updateInventory(inventoryFormData);
      setSnackbar({ open: true, message: 'Inventory updated successfully', severity: 'success' });
      setOpenInventoryDialog(false);
      setInventoryFormData({ model: '', quantity: 0 });
      fetchData();
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to update inventory', severity: 'error' });
      console.error('Error updating inventory:', err);
    }
  };

  const handleCheckInventory = async (order: DistributorOrder) => {
    setSelectedOrder(order);
    setOpenInventoryCheckDialog(true);
    setInventoryCheckResult(null);
  };

  const handleInventoryCheck = async () => {
    if (!selectedOrder) return;

    try {
      setCheckingInventory(true);
      
      // Check distributor inventory
      const distributorInventory = await distributorApi.getInventory(selectedOrder.model);
      const hasStock = distributorInventory ? distributorInventory.stockQuantity >= selectedOrder.quantity : false;
      const availableStock = distributorInventory?.stockQuantity || 0;
      
      let canManufacture = false;
      let daysRequired = 0;
      
      if (!hasStock) {
        // Check manufacturer production capacity
        const blanket = availableBlankets.find(b => b.model === selectedOrder.model);
        if (blanket) {
          const capacityResponse = await manufacturerApi.checkProductionCapacity({
            blanketId: blanket.id,
            quantity: selectedOrder.quantity
          });
          canManufacture = capacityResponse.canProduce;
          daysRequired = capacityResponse.daysRequired;
        }
      }
      
      setInventoryCheckResult({
        hasStock,
        availableStock,
        canManufacture,
        daysRequired
      });
      
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to check inventory', severity: 'error' });
      console.error('Error checking inventory:', err);
    } finally {
      setCheckingInventory(false);
    }
  };

  const handleConfirmFulfillment = async () => {
    if (!selectedOrder || !inventoryCheckResult) return;

    try {
      if (inventoryCheckResult.hasStock) {
        // Update distributor inventory
        await distributorApi.updateInventory({
          model: selectedOrder.model,
          quantity: -(selectedOrder.quantity) // Deduct from inventory
        });
        
        // Update order status to Fulfilled
        await sellerApi.updateOrderStatus(selectedOrder.id.toString(), 'Fulfilled');
        
        setSnackbar({ 
          open: true, 
          message: `Order ${selectedOrder.id} fulfilled successfully`, 
          severity: 'success' 
        });
      } else if (inventoryCheckResult.canManufacture) {
        // Update order status to AwaitingManufacturer with ETA information
        const statusWithEta = `AwaitingManufacturer ETA ${inventoryCheckResult.daysRequired} days`;
        await sellerApi.updateOrderStatus(selectedOrder.id.toString(), statusWithEta);
        
        setSnackbar({ 
          open: true, 
          message: `Order ${selectedOrder.id} status updated to AwaitingManufacturer (ETA ${inventoryCheckResult.daysRequired} days)`, 
          severity: 'info' 
        });
      }
      
      setOpenInventoryCheckDialog(false);
      setSelectedOrder(null);
      setInventoryCheckResult(null);
      fetchData();
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to fulfill order', severity: 'error' });
      console.error('Error fulfilling order:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'warning';
      case 'Fulfilled': return 'success';
      case 'AwaitingDistributor': return 'warning';
      case 'AwaitingManufacturer': return 'info';
      default: return 'default';
    }
  };

  const getStockStatus = (quantity: number) => {
    if (quantity === 0) return { label: 'Out of Stock', color: 'error' as const };
    if (quantity < 10) return { label: 'Low Stock', color: 'warning' as const };
    return { label: 'In Stock', color: 'success' as const };
  };

  const getBlanketDetails = (model: string) => {
    return availableBlankets.find(blanket => blanket.model === model);
  };

  const pendingOrdersCount = pendingOrders.length;
  const fulfilledOrdersCount = allOrders.filter(order => order.status === 'Fulfilled').length;
  const lowStockItems = inventory.filter(item => item.stockQuantity < 10);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Loading distributor data...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h3" sx={{ mb: 1, fontWeight: 600 }}>
            Distributor Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage orders and inventory distribution
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={fetchData}
        >
          Refresh Data
        </Button>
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
                  <PendingActionsIcon />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {pendingOrdersCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Pending Orders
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
                    backgroundColor: 'success.main',
                    color: 'success.contrastText',
                  }}
                >
                  <CheckCircleIcon />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {fulfilledOrdersCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Fulfilled Orders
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
                    backgroundColor: 'error.light',
                    color: 'error.contrastText',
                  }}
                >
                  <LocalShippingIcon />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {lowStockItems.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Low Stock Items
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
                  <InventoryIcon />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {inventory.length}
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

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            <strong>{lowStockItems.length} items</strong> are running low on stock:
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {lowStockItems.map(item => (
              <Chip
                key={item.id}
                label={`${item.model} (${item.stockQuantity})`}
                size="small"
                color="warning"
                variant="outlined"
              />
            ))}
          </Box>
        </Alert>
      )}

      {/* Tabs */}
      <Card>
        <CardContent>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
              <Tab label="ORDER MANAGEMENT" />
              <Tab label="INVENTORY OVERVIEW" />
            </Tabs>
          </Box>

          {/* Order Management Tab */}
          <TabPanel value={tabValue} index={0}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Order ID</TableCell>
                    <TableCell>Model</TableCell>
                    <TableCell>Quantity</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {allOrders.filter(order => 
                    order.status === 'AwaitingDistributor' || 
                    order.status === 'AwaitingManufacturer'
                  ).length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        <Box sx={{ py: 4 }}>
                          <Typography variant="body1" color="text.secondary">
                            No pending orders to process
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Orders with status "AwaitingDistributor" or "AwaitingManufacturer" will appear here
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    allOrders.filter(order => 
                      order.status === 'AwaitingDistributor' || 
                      order.status === 'AwaitingManufacturer'
                    ).map((order) => (
                      <TableRow key={order.id}>
                        <TableCell>{order.id}</TableCell>
                        <TableCell>{order.model}</TableCell>
                        <TableCell>{order.quantity}</TableCell>
                        <TableCell>
                          <Chip
                            label={order.status}
                            color={getStatusColor(order.status) as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          {order.status === 'AwaitingDistributor' && (
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<CheckIcon />}
                              onClick={() => handleCheckInventory(order)}
                            >
                              Check Inventory
                            </Button>
                          )}
                          {order.status === 'AwaitingManufacturer' && (
                            <Typography variant="body2" color="text.secondary">
                              🏭 Awaiting Manufacturer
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

          {/* Inventory Overview Tab */}
          <TabPanel value={tabValue} index={1}>
            <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
              {/* <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setOpenOrderDialog(true)}
              >
                Place Order to Manufacturer
              </Button> */}
              <Button
                variant="outlined"
                startIcon={<InventoryIcon />}
                onClick={() => setOpenInventoryDialog(true)}
              >
                Update Inventory
              </Button>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {inventory.map(item => {
                const stockStatus = getStockStatus(item.stockQuantity);
                const blanketDetails = getBlanketDetails(item.model);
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
                            setOpenInventoryDialog(true);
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
        </CardContent>
      </Card>

      {/* Place Order Dialog */}
      <Dialog open={openOrderDialog} onClose={() => setOpenOrderDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Place Order to Manufacturer</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Model</InputLabel>
                  <Select
                    value={orderFormData.model}
                    label="Model"
                    onChange={(e) => setOrderFormData({ ...orderFormData, model: e.target.value })}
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
                  type="number"
                  label="Quantity"
                  value={orderFormData.quantity}
                  onChange={(e) => setOrderFormData({ ...orderFormData, quantity: parseInt(e.target.value) || 0 })}
                />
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
      <Dialog open={openInventoryDialog} onClose={() => setOpenInventoryDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Update Inventory</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth required>
                  <InputLabel>Model</InputLabel>
                  <Select
                    value={inventoryFormData.model}
                    label="Model *"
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
                  type="number"
                  label="New Stock Quantity *"
                  value={inventoryFormData.quantity}
                  onChange={(e) => setInventoryFormData({ ...inventoryFormData, quantity: parseInt(e.target.value) || 0 })}
                  inputProps={{ min: 0 }}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenInventoryDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleUpdateInventory} 
            variant="contained"
            disabled={!inventoryFormData.model || inventoryFormData.quantity < 0}
          >
            Update Inventory
          </Button>
        </DialogActions>
      </Dialog>

      {/* Inventory Check Dialog */}
      <Dialog open={openInventoryCheckDialog} onClose={() => setOpenInventoryCheckDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Check Inventory for Order</DialogTitle>
        <DialogContent>
          {selectedOrder && (
            <Box sx={{ pt: 2 }}>
              <Typography variant="body1" sx={{ mb: 2 }}>
                Order #{selectedOrder.id}: {selectedOrder.model} (Qty: {selectedOrder.quantity})
              </Typography>
              
              {!inventoryCheckResult && (
                <Button
                  variant="contained"
                  onClick={handleInventoryCheck}
                  disabled={checkingInventory}
                  startIcon={checkingInventory ? <CircularProgress size={20} /> : <InventoryIcon />}
                  fullWidth
                  sx={{ mb: 2 }}
                >
                  {checkingInventory ? 'Checking...' : 'Check Inventory'}
                </Button>
              )}
              
              {inventoryCheckResult && (
                <Box sx={{ mt: 2 }}>
                  <Alert severity={inventoryCheckResult.hasStock ? 'success' : 'warning'} sx={{ mb: 2 }}>
                    <Typography variant="h6">
                      {inventoryCheckResult.hasStock ? '✅ Sufficient Stock Available' : '⚠️ Insufficient Stock'}
                    </Typography>
                    <Typography>
                      {inventoryCheckResult.hasStock 
                        ? `Available: ${inventoryCheckResult.availableStock} units`
                        : `Available: ${inventoryCheckResult.availableStock} units (Need: ${selectedOrder.quantity})`
                      }
                    </Typography>
                  </Alert>
                  
                  {!inventoryCheckResult.hasStock && inventoryCheckResult.canManufacture && (
                    <Alert severity="info" sx={{ mb: 2 }}>
                      <Typography variant="h6">
                        🏭 Manufacturer Can Produce
                      </Typography>
                      <Typography>
                        Production time: {inventoryCheckResult.daysRequired} days
                      </Typography>
                    </Alert>
                  )}
                  
                  {!inventoryCheckResult.hasStock && !inventoryCheckResult.canManufacture && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                      <Typography variant="h6">
                        ❌ Cannot Fulfill Order
                      </Typography>
                      <Typography>
                        Neither distributor nor manufacturer can fulfill this order
                      </Typography>
                    </Alert>
                  )}
                  
                  {(inventoryCheckResult.hasStock || inventoryCheckResult.canManufacture) && (
                    <Button
                      variant="contained"
                      color="success"
                      onClick={handleConfirmFulfillment}
                      startIcon={<CheckCircleIcon />}
                      fullWidth
                    >
                      {inventoryCheckResult.hasStock ? 'Confirm Fulfillment' : 'Update Order Status'}
                    </Button>
                  )}
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenInventoryCheckDialog(false)}>Close</Button>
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

export default DistributorDashboard;