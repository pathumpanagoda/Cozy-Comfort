import React from 'react';
import { Chip } from '@mui/material';
import { OrderStatus } from '../types';

interface StatusBadgeProps {
  status: OrderStatus;
  size?: 'small' | 'medium';
}

const statusConfig = {
  Pending: { color: '#FFA726', bgcolor: '#FFF3E0' },
  Approved: { color: '#66BB6A', bgcolor: '#E8F5E8' },
  Rejected: { color: '#F44336', bgcolor: '#FFEBEE' },
  Fulfilled: { color: '#42A5F5', bgcolor: '#E3F2FD' },
  Shipped: { color: '#9C27B0', bgcolor: '#F3E5F5' },
} as const;

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'small' }) => {
  const config = statusConfig[status];
  
  return (
    <Chip
      label={status}
      size={size}
      sx={{
        backgroundColor: config.bgcolor,
        color: config.color,
        fontWeight: 500,
        border: `1px solid ${config.color}`,
      }}
    />
  );
};