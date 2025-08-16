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
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Alert,
  Snackbar,
  Fab,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  InputAdornment,
  Skeleton
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Inventory as InventoryIcon,
  Factory as FactoryIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import { manufacturerApi, sellerApi } from '../../services/api';
import { Blanket, CapacityRequest, ProductionResponse } from '../../types';

interface BlanketFormData {
  model: string;
  material: string;
  stockQuantity: number;
  productionCapacity: number;
  price: number;
  description: string;
}

interface FormErrors {
  model?: string;
  material?: string;
  stockQuantity?: string;
  productionCapacity?: string;
  price?: string;
  description?: string;
}

interface CapacityCheckData {
  blanketId: number;
  quantity: number;
}

// Add ManufacturerOrder type for local use
interface ManufacturerOrder {
  id: number;
  customerId: string;
  model: string;
  quantity: number;
  status: string;
  orderDate: string;
  estimatedDelivery?: string;
}

const ManufacturerDashboard: React.FC = () => {
  const [blankets, setBlankets] = useState<Blanket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openCapacityDialog, setOpenCapacityDialog] = useState(false);
  const [editingBlanket, setEditingBlanket] = useState<Blanket | null>(null);
  const [capacityResult, setCapacityResult] = useState<ProductionResponse | null>(null);
  const [formData, setFormData] = useState<BlanketFormData>({
    model: '',
    material: '',
    stockQuantity: 0,
    productionCapacity: 0,
    price: 0,
    description: ''
  });
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [capacityCheckData, setCapacityCheckData] = useState<CapacityCheckData>({
    blanketId: 0,
    quantity: 0
  });
  // UI/UX enhancements state
  const [productSearch, setProductSearch] = useState('');
  const [productMaterial, setProductMaterial] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'model' | 'stockQuantity' | 'productionCapacity' | 'price'>('model');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  });
  const [allOrders, setAllOrders] = useState<ManufacturerOrder[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<ManufacturerOrder | null>(null);
  const [openOrderDialog, setOpenOrderDialog] = useState(false);
  const [orderCapacityResult, setOrderCapacityResult] = useState<ProductionResponse | null>(null);
  const [tabValue, setTabValue] = useState(0);

  const TabPanel = (props: { children?: React.ReactNode; index: number; value: number }) => {
    const { children, value, index, ...other } = props;
    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`manufacturer-tabpanel-${index}`}
        aria-labelledby={`manufacturer-tab-${index}`}
        {...other}
      >
        {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
      </div>
    );
  };

  // Utils
  const formatCurrency = (n: number) => `Rs ${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const handleSort = (key: 'model' | 'stockQuantity' | 'productionCapacity' | 'price') => {
    if (sortBy === key) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDirection('asc');
    }
  };

  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    // Model validation
    if (!formData.model.trim()) {
      errors.model = 'Model is required';
    } else if (formData.model.trim().length < 2) {
      errors.model = 'Model must be at least 2 characters';
    }

    // Material validation
    if (!formData.material.trim()) {
      errors.material = 'Material is required';
    } else if (formData.material.trim().length < 2) {
      errors.material = 'Material must be at least 2 characters';
    }

    // Stock quantity validation
    if (formData.stockQuantity < 0) {
      errors.stockQuantity = 'Stock quantity cannot be negative';
    } else if (!Number.isInteger(formData.stockQuantity)) {
      errors.stockQuantity = 'Stock quantity must be a whole number';
    }

    // Production capacity validation
    if (formData.productionCapacity < 0) {
      errors.productionCapacity = 'Production capacity cannot be negative';
    } else if (!Number.isInteger(formData.productionCapacity)) {
      errors.productionCapacity = 'Production capacity must be a whole number';
    }

    // Price validation
    if (formData.price <= 0) {
      errors.price = 'Price must be greater than 0';
    } else if (formData.price > 999999) {
      errors.price = 'Price cannot exceed 999,999';
    }

    // Description validation
    if (!formData.description.trim()) {
      errors.description = 'Description is required';
    } else if (formData.description.trim().length < 10) {
      errors.description = 'Description must be at least 10 characters';
    } else if (formData.description.trim().length > 500) {
      errors.description = 'Description cannot exceed 500 characters';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const fetchBlankets = async () => {
    try {
      setLoading(true);
      const data = await manufacturerApi.getBlankets();
      setBlankets(data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch blankets');
      console.error('Error fetching blankets:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const ordersData = await sellerApi.getAllOrders();
      setAllOrders(ordersData as ManufacturerOrder[]);
    } catch (err) {
      setError('Failed to fetch orders');
      console.error('Error fetching orders:', err);
    }
  };

  useEffect(() => {
    fetchBlankets();
    fetchOrders();
  }, []);

  const handleOpenDialog = (blanket?: Blanket) => {
    if (blanket) {
      setEditingBlanket(blanket);
      setFormData({
        model: blanket.model,
        material: blanket.material,
        stockQuantity: blanket.stockQuantity,
        productionCapacity: blanket.productionCapacity,
        price: blanket.price,
        description: blanket.description
      });
    } else {
      setEditingBlanket(null);
      setFormData({
        model: '',
        material: '',
        stockQuantity: 0,
        productionCapacity: 0,
        price: 0,
        description: ''
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingBlanket(null);
    setFormErrors({});
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }
    
    try {
      if (editingBlanket) {
        const updatedBlanket: Blanket = {
          ...editingBlanket,
          ...formData
        };
        await manufacturerApi.updateBlanket(editingBlanket.id, updatedBlanket);
        setSnackbar({ open: true, message: 'Blanket updated successfully', severity: 'success' });
      } else {
        await manufacturerApi.createBlanket(formData);
        setSnackbar({ open: true, message: 'Blanket created successfully', severity: 'success' });
      }
      handleCloseDialog();
      fetchBlankets();
    } catch (err) {
      setSnackbar({ open: true, message: 'Operation failed', severity: 'error' });
      console.error('Error saving blanket:', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this blanket?')) {
      try {
        await manufacturerApi.deleteBlanket(id);
        setSnackbar({ open: true, message: 'Blanket deleted successfully', severity: 'success' });
        fetchBlankets();
      } catch (err) {
        setSnackbar({ open: true, message: 'Failed to delete blanket', severity: 'error' });
        console.error('Error deleting blanket:', err);
      }
    }
  };

  const handleUpdateStock = async (blanketId: number, newQuantity: number) => {
    try {
      await manufacturerApi.updateStock({ blanketId, quantity: newQuantity });
      setSnackbar({ open: true, message: 'Stock updated successfully', severity: 'success' });
      fetchBlankets();
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to update stock', severity: 'error' });
      console.error('Error updating stock:', err);
    }
  };

  const handleCheckCapacity = async () => {
    try {
      const result = await manufacturerApi.checkProductionCapacity(capacityCheckData);
      setCapacityResult(result);
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to check production capacity', severity: 'error' });
      console.error('Error checking production capacity:', err);
    }
  };

  const handleOpenOrderDialog = async (order: ManufacturerOrder) => {
    setSelectedOrder(order);
    setOpenOrderDialog(true);
    setOrderCapacityResult(null);
    const blanket = blankets.find(b => b.model === order.model);
    if (blanket) {
      const result = await manufacturerApi.checkProductionCapacity({
        blanketId: blanket.id,
        quantity: order.quantity
      });
      setOrderCapacityResult(result);
    }
  };

  const getStockStatus = (quantity: number) => {
    if (quantity === 0) return { label: 'Out of Stock', color: 'error' as const };
    if (quantity < 10) return { label: 'Low Stock', color: 'warning' as const };
    return { label: 'In Stock', color: 'success' as const };
  };

  const getCapacityStatus = (capacity: number) => {
    if (capacity === 0) return { label: 'No Production', color: 'error' as const };
    if (capacity < 5) return { label: 'Low Capacity', color: 'warning' as const };
    return { label: 'Good Capacity', color: 'success' as const };
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Skeleton variant="text" width={240} height={40} />
          <Box display="flex" gap={2}>
            <Skeleton variant="rectangular" width={220} height={36} />
            <Skeleton variant="rectangular" width={140} height={36} />
            <Skeleton variant="rectangular" width={140} height={36} />
          </Box>
        </Box>
        <Grid container spacing={3} sx={{ mb: 3 }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Grid item xs={12} md={3} key={i}>
              <Card>
                <CardContent>
                  <Skeleton variant="text" width={120} />
                  <Skeleton variant="text" width={80} height={40} />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
        <Card>
          <CardContent>
            <Skeleton variant="rectangular" height={42} sx={{ mb: 2 }} />
            <Skeleton variant="rectangular" height={320} />
          </CardContent>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Action buttons and summary cards always visible */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Manufacturer Dashboard
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<FactoryIcon />}
            onClick={() => setOpenCapacityDialog(true)}
            sx={{ mr: 2 }}
          >
            Check Production Capacity
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchBlankets}
            sx={{ mr: 2 }}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            Add Blanket
          </Button>
        </Box>
      </Box>
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Summary Cards */}
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Blankets
              </Typography>
              <Typography variant="h4">
                {blankets.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Stock
              </Typography>
              <Typography variant="h4">
                {blankets.reduce((sum, blanket) => sum + blanket.stockQuantity, 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Production Capacity
              </Typography>
              <Typography variant="h4">
                {blankets.reduce((sum, blanket) => sum + blanket.productionCapacity, 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Value
              </Typography>
              <Typography variant="h4">
                {formatCurrency(blankets.reduce((sum, blanket) => sum + (blanket.price * blanket.stockQuantity), 0))}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      {/* Tabs for tables only */}
      <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)} sx={{ mb: 2 }}>
        <Tab label="PRODUCT MANAGEMENT" />
        <Tab label="ORDER MANAGEMENT" />
      </Tabs>
      <TabPanel value={tabValue} index={0}>
        {/* Product controls */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
          <TextField
            size="small"
            label="Search products"
            value={productSearch}
            onChange={(e) => setProductSearch(e.target.value)}
            sx={{ minWidth: 220 }}
          />
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Material</InputLabel>
            <Select
              value={productMaterial}
              label="Material"
              onChange={(e) => setProductMaterial(e.target.value)}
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
        {/* Product Table only */}
        <Paper sx={{ width: '100%', overflow: 'auto' }}>
          <TableContainer sx={{ maxHeight: 520 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell onClick={() => handleSort('model')} sx={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>Model {sortBy==='model' ? (sortDirection==='asc' ? '▲' : '▼') : ''}</TableCell>
                  <TableCell>Material</TableCell>
                  <TableCell onClick={() => handleSort('stockQuantity')} sx={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>Stock {sortBy==='stockQuantity' ? (sortDirection==='asc' ? '▲' : '▼') : ''}</TableCell>
                  <TableCell onClick={() => handleSort('productionCapacity')} sx={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>Production Capacity {sortBy==='productionCapacity' ? (sortDirection==='asc' ? '▲' : '▼') : ''}</TableCell>
                  <TableCell onClick={() => handleSort('price')} sx={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>Price {sortBy==='price' ? (sortDirection==='asc' ? '▲' : '▼') : ''}</TableCell>
                  <TableCell>Stock Status</TableCell>
                  <TableCell>Capacity Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {blankets
                  .filter(b =>
                    (!productSearch || b.model.toLowerCase().includes(productSearch.toLowerCase()) || b.description.toLowerCase().includes(productSearch.toLowerCase())) &&
                    (productMaterial === 'All' || b.material === productMaterial)
                  )
                  .sort((a, b) => {
                    const dir = sortDirection === 'asc' ? 1 : -1;
                    switch (sortBy) {
                      case 'stockQuantity': return (a.stockQuantity - b.stockQuantity) * dir;
                      case 'productionCapacity': return (a.productionCapacity - b.productionCapacity) * dir;
                      case 'price': return (a.price - b.price) * dir;
                      default: return a.model.localeCompare(b.model) * dir;
                    }
                  })
                  .map((blanket) => {
                  const stockStatus = getStockStatus(blanket.stockQuantity);
                  const capacityStatus = getCapacityStatus(blanket.productionCapacity);
                  return (
                    <TableRow key={blanket.id} hover>
                      <TableCell>
                        <Typography variant="subtitle2">{blanket.model}</Typography>
                        <Typography variant="caption" color="textSecondary">
                          {blanket.description}
                        </Typography>
                      </TableCell>
                      <TableCell>{blanket.material}</TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography>{blanket.stockQuantity}</Typography>
                          <Tooltip title="Update Stock">
                            <IconButton
                              size="small"
                              onClick={() => {
                                const newQuantity = prompt('Enter new stock quantity:', blanket.stockQuantity.toString());
                                if (newQuantity !== null) {
                                  handleUpdateStock(blanket.id, parseInt(newQuantity));
                                }
                              }}
                            >
                              <InventoryIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography>{blanket.productionCapacity}</Typography>
                          <Tooltip title="Production Capacity">
                            <IconButton
                              size="small"
                              onClick={() => {
                                setCapacityCheckData({ blanketId: blanket.id, quantity: 10 });
                                setOpenCapacityDialog(true);
                              }}
                            >
                              <FactoryIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                      <TableCell>{formatCurrency(blanket.price)}</TableCell>
                      <TableCell>
                        <Chip
                          label={stockStatus.label}
                          color={stockStatus.color}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={capacityStatus.label}
                          color={capacityStatus.color}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => handleOpenDialog(blanket)}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(blanket.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </TabPanel>
      <TabPanel value={tabValue} index={1}>
        {/* Order Management Table only */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" sx={{ mb: 2 }}>Order Management</Typography>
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
                {allOrders.filter(order => order.status === "AwaitingManufacturer" || order.status === "InProduction").map(order => (
                  <TableRow key={order.id}>
                    <TableCell>{order.id}</TableCell>
                    <TableCell>{order.customerId}</TableCell>
                    <TableCell>{order.model}</TableCell>
                    <TableCell>{order.quantity}</TableCell>
                    <TableCell>
                      <Chip label={order.status} color="info" size="small" />
                    </TableCell>
                    <TableCell>{new Date(order.orderDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      {order.status === "AwaitingManufacturer" && (
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<FactoryIcon />}
                          onClick={() => handleOpenOrderDialog(order)}
                        >
                          Check Capacity
                        </Button>
                      )}
                      {order.status === "InProduction" && (
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          onClick={async () => {
                            await sellerApi.updateOrderStatus(order.id.toString(), "Fulfilled");
                            setSnackbar({ open: true, message: `Order ${order.id} marked as Fulfilled`, severity: 'success' });
                            fetchOrders();
                          }}
                        >
                          Complete Production
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </TabPanel>
      {/* Dialogs and Snackbar remain outside the tabs */}
      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingBlanket ? 'Edit Blanket' : 'Add New Blanket'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Model"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  error={!!formErrors.model}
                  helperText={formErrors.model}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Material"
                  value={formData.material}
                  onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                  error={!!formErrors.material}
                  helperText={formErrors.material}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  required
                  type="number"
                  label="Stock Quantity"
                  value={formData.stockQuantity}
                  onChange={(e) => setFormData({ ...formData, stockQuantity: parseInt(e.target.value) || 0 })}
                  error={!!formErrors.stockQuantity}
                  helperText={formErrors.stockQuantity}
                  inputProps={{ min: 0, step: 1 }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  required
                  type="number"
                  label="Production Capacity"
                  value={formData.productionCapacity}
                  onChange={(e) => setFormData({ ...formData, productionCapacity: parseInt(e.target.value) || 0 })}
                  error={!!formErrors.productionCapacity}
                  helperText={formErrors.productionCapacity}
                  inputProps={{ min: 0, step: 1 }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  required
                  type="number"
                  label="Price"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  error={!!formErrors.price}
                  helperText={formErrors.price}
                  inputProps={{ min: 0.01, step: 0.01, max: 999999 }}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">Rs</InputAdornment>
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  multiline
                  rows={3}
                  label="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  error={!!formErrors.description}
                  helperText={formErrors.description || 'Minimum 10 characters, maximum 500 characters'}
                  inputProps={{ maxLength: 500 }}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingBlanket ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Production Capacity Check Dialog */}
      <Dialog open={openCapacityDialog} onClose={() => setOpenCapacityDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Check Production Capacity</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Blanket</InputLabel>
                  <Select
                    value={capacityCheckData.blanketId}
                    label="Blanket"
                    required
                    onChange={(e) => setCapacityCheckData({ ...capacityCheckData, blanketId: e.target.value as number })}
                  >
                    {blankets.map((blanket) => (
                      <MenuItem key={blanket.id} value={blanket.id}>
                        {blanket.model} - {blanket.material}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="number"
                  label="Requested Quantity"
                  value={capacityCheckData.quantity}
                  onChange={(e) => setCapacityCheckData({ ...capacityCheckData, quantity: parseInt(e.target.value) || 0 })}
                />
              </Grid>
              {capacityResult && (
                <Grid item xs={12}>
                  <Alert severity={capacityResult.canProduce ? 'success' : 'warning'}>
                    <Typography variant="h6">
                      {capacityResult.canProduce ? 'Can Produce' : 'Cannot Produce'}
                    </Typography>
                    <Typography>
                      {capacityResult.canProduce 
                        ? `Can fulfill order. ${capacityResult.daysRequired > 0 ? `Requires ${capacityResult.daysRequired} days to produce additional units.` : 'Available immediately.'}`
                        : 'Insufficient production capacity for this order.'
                      }
                    </Typography>
                  </Alert>
                </Grid>
              )}
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCapacityDialog(false)}>Close</Button>
          <Button onClick={handleCheckCapacity} variant="contained">
            Check Capacity
          </Button>
        </DialogActions>
      </Dialog>

      {/* Order Status Update Dialog */}
      <Dialog open={openOrderDialog} onClose={() => setOpenOrderDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Check Production Capacity</DialogTitle>
        <DialogContent>
          {selectedOrder && (
            <Box sx={{ pt: 2 }}>
              <Typography variant="body1" sx={{ mb: 2 }}>
                Order #{selectedOrder.id}: {selectedOrder.model} (Qty: {selectedOrder.quantity})
              </Typography>
              {orderCapacityResult && (
                <Alert severity={orderCapacityResult.canProduce ? 'success' : 'warning'} sx={{ mb: 2 }}>
                  <Typography variant="h6">
                    {orderCapacityResult.canProduce ? 'Can Produce' : 'Cannot Produce'}
                  </Typography>
                  <Typography>
                    {orderCapacityResult.canProduce
                      ? `Production time: ${orderCapacityResult.daysRequired} days`
                      : 'Insufficient production capacity for this order.'}
                  </Typography>
                </Alert>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenOrderDialog(false)}>Close</Button>
          {orderCapacityResult?.canProduce && selectedOrder && (
            <Button
              onClick={async () => {
                // Update status to InProduction with ETA
                const statusWithEta = `InProduction ETA ${orderCapacityResult.daysRequired} days`;
                await sellerApi.updateOrderStatus(
                  selectedOrder.id.toString(),
                  statusWithEta
                );
                setSnackbar({ open: true, message: `Order ${selectedOrder.id} marked as InProduction (ETA ${orderCapacityResult.daysRequired} days)`, severity: 'success' });
                setOpenOrderDialog(false);
                fetchOrders();
              }}
              variant="contained"
              color="success"
            >
              Update Status to InProduction
            </Button>
          )}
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

export default ManufacturerDashboard;