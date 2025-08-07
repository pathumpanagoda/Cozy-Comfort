import React from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { Factory, LocalShipping, Store } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { config } from '../config/environment';

const blanketImages = [
  new URL('../images/1.jpg', import.meta.url).href,
  new URL('../images/2.jpg', import.meta.url).href,
  new URL('../images/3.webp', import.meta.url).href,
  new URL('../images/4.jpg', import.meta.url).href,
  new URL('../images/5.png', import.meta.url).href,
  new URL('../images/6.jpg', import.meta.url).href,
  new URL('../images/7.jpeg', import.meta.url).href,
];
const homeBgImage = blanketImages[Math.floor(Math.random() * blanketImages.length)];

const roleCards = [
  {
    role: 'manufacturer' as const,
    title: 'Manufacturer',
    description: 'Manage blanket inventory and production capacity',
    icon: Factory,
    buttonText: 'Enter Manufacturer Dashboard',
  },
  {
    role: 'distributor' as const,
    title: 'Distributor',
    description: 'Review and approve orders from sellers',
    icon: LocalShipping,
    buttonText: 'Enter Distributor Dashboard',
  },
  {
    role: 'seller' as const,
    title: 'Seller',
    description: 'Browse blankets and place orders',
    icon: Store,
    buttonText: 'Enter Seller Dashboard',
  },
];

export const HomePage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleRoleSelect = async (role: 'manufacturer' | 'distributor' | 'seller') => {
    try {
      await login(role);
      navigate(`/${role}-dashboard`);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundImage: 'linear-gradient(135deg, #FFF3E0 0%, #E8F5E8 100%)',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `url(${homeBgImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.5,
          zIndex: 0,
        },
      }}
    >
      {/* Hero Section */}
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1, py: 8 }}>
        <Box sx={{ textAlign: 'center', mb: 2 }}>
          <Typography
            variant="h1"
            sx={{
              mb: 3,
              fontWeight: 700,
              color: 'text.primary',
              fontSize: { xs: '2.5rem', md: '3.5rem' },
            }}
          >
            Welcome to Cozy Comfort
          </Typography>
          <Typography
            variant="h5"
            sx={{
              color: 'text.secondary',
              maxWidth: '600px',
              mx: 'auto',
              lineHeight: 1.6,
              fontSize: { xs: '1.1rem', md: '1.25rem' },
            }}
          >
            blanket ordering system
          </Typography>
        </Box>

        {/* Role Selection */}
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h3" sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}>
            Choose Your Role
          </Typography>
        </Box>

        <Grid container spacing={4} justifyContent="center">
          {roleCards.map((card) => {
            const IconComponent = card.icon;
            return (
              <Grid item xs={12} md={4} key={card.role}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    textAlign: 'center',
                    p: 3,
                    cursor: 'pointer',
                    transition: 'all 0.3s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                    },
                  }}
                  onClick={() => handleRoleSelect(card.role)}
                >
                  <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        backgroundColor: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mx: 'auto',
                        mb: 3,
                      }}
                    >
                      <IconComponent sx={{ fontSize: 40, color: 'white' }} />
                    </Box>
                    
                    <Typography variant="h4" sx={{ mb: 2, fontWeight: 600 }}>
                      {card.title}
                    </Typography>
                    
                    <Typography
                      variant="body1"
                      sx={{ color: 'text.secondary', mb: 4, flexGrow: 1 }}
                    >
                      {card.description}
                    </Typography>
                    
                    <Button
                      variant="contained"
                      size="large"
                      fullWidth
                      sx={{
                        mt: 'auto',
                        py: 1.5,
                        fontSize: '1rem',
                        fontWeight: 600,
                      }}
                    >
                      {card.buttonText}
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Container>
    </Box>
  );
};