import React from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Box,
  Chip,
  IconButton,
  Button,
} from '@mui/material';
import { Add, Remove, ShoppingCart, Warning } from '@mui/icons-material';
import { Blanket } from '../types';

interface BlanketCardProps {
  blanket: Blanket;
  showActions?: boolean;
  onAddToCart?: (blanket: Blanket, quantity: number) => void;
}

export const BlanketCard: React.FC<BlanketCardProps> = ({
  blanket,
  showActions = false,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = React.useState(1);
  const isLowStock = blanket.stockQuantity <= blanket.lowStockThreshold;

  const handleQuantityChange = (delta: number) => {
    setQuantity(prev => Math.max(1, Math.min(blanket.stockQuantity, prev + delta)));
  };

  const handleAddToCart = () => {
    if (onAddToCart) {
      onAddToCart(blanket, quantity);
      setQuantity(1);
    }
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardMedia
        component="img"
        height="200"
        image={blanket.imageUrl}
        alt={blanket.name}
        sx={{ objectFit: 'cover' }}
      />
      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
          <Typography variant="h6" component="h3" sx={{ fontWeight: 600 }}>
            {blanket.name}
          </Typography>
          {isLowStock && (
            <Chip
              icon={<Warning />}
              label="Low Stock"
              size="small"
              color="warning"
              variant="outlined"
            />
          )}
        </Box>
        
        <Chip
          label={blanket.material}
          size="small"
          sx={{ mb: 1, alignSelf: 'flex-start' }}
        />
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, flexGrow: 1 }}>
          {blanket.description}
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
            ${blanket.price}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Stock: {blanket.stockQuantity}
          </Typography>
        </Box>

        {showActions && (
          <Box sx={{ mt: 'auto' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <IconButton onClick={() => handleQuantityChange(-1)} disabled={quantity <= 1}>
                <Remove />
              </IconButton>
              <Typography sx={{ mx: 2, minWidth: '40px', textAlign: 'center' }}>
                {quantity}
              </Typography>
              <IconButton 
                onClick={() => handleQuantityChange(1)} 
                disabled={quantity >= blanket.stockQuantity}
              >
                <Add />
              </IconButton>
            </Box>
            <Button
              variant="contained"
              fullWidth
              startIcon={<ShoppingCart />}
              onClick={handleAddToCart}
              disabled={blanket.stockQuantity === 0}
            >
              Add to Order
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};