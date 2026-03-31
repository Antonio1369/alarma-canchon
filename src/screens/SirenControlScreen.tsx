import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import {
  Container,
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
  AppBar,
  Toolbar,
  IconButton,
} from '@mui/material';
import {
  Logout as LogoutIcon,
  PowerSettingsNew as PowerIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/apiService';

export default function SirenControlScreen() {
  const [status, setStatus] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [updating, setUpdating] = useState<boolean>(false);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  // Cargar estado de la sirena
  const loadStatus = useCallback(async () => {
    try {
      const data = await apiService.getSirenStatus();
      setStatus(data.status);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar estado:', error);
      if (!updating) {
        enqueueSnackbar(
          error instanceof Error ? error.message : 'Error al cargar el estado',
          { variant: 'error' }
        );
      }
      setLoading(false);
    }
  }, [enqueueSnackbar, updating]);

  // Polling cada 5 segundos
  useEffect(() => {
    loadStatus();

    const interval = setInterval(() => {
      loadStatus();
    }, 5000);

    return () => clearInterval(interval);
  }, [loadStatus]);

  // Toggle sirena
  const toggleSiren = async () => {
    setUpdating(true);
    try {
      const newStatus = !status;
      const data = await apiService.setSirenStatus(newStatus);
      setStatus(data.status);
      enqueueSnackbar(
        `Sirena ${data.status ? 'encendida' : 'apagada'} correctamente`,
        { variant: 'success' }
      );
    } catch (error) {
      enqueueSnackbar(
        error instanceof Error ? error.message : 'Error al actualizar la sirena',
        { variant: 'error' }
      );
    } finally {
      setUpdating(false);
    }
  };

  // Logout
  const handleLogout = () => {
    logout();
    navigate('/login');
    enqueueSnackbar('Sesión cerrada', { variant: 'info' });
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Control de Sirena
          </Typography>
          <IconButton color="inherit" onClick={handleLogout}>
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md">
        <Box
          sx={{
            minHeight: 'calc(100vh - 64px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            py: 3,
          }}
        >
          <Paper
            elevation={3}
            sx={{
              p: 4,
              width: '100%',
              borderRadius: 2,
              textAlign: 'center',
            }}
          >
            <Typography variant="h5" gutterBottom>
              Estado de la Sirena
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Canchón CCTV - La Cabanita de Jesús
            </Typography>

            {/* LED Visual */}
            <Box
              onClick={!updating ? toggleSiren : undefined}
              sx={{
                width: { xs: 150, sm: 200 },
                height: { xs: 150, sm: 200 },
                borderRadius: '50%',
                margin: '0 auto',
                mb: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: updating ? 'not-allowed' : 'pointer',
                backgroundColor: status ? '#4caf50' : '#f44336',
                boxShadow: status
                  ? '0 0 40px rgba(76, 175, 80, 0.8), 0 0 80px rgba(76, 175, 80, 0.4)'
                  : '0 0 40px rgba(244, 67, 54, 0.6), 0 0 80px rgba(244, 67, 54, 0.3)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: updating ? 'none' : 'scale(1.05)',
                  boxShadow: status
                    ? '0 0 50px rgba(76, 175, 80, 1), 0 0 100px rgba(76, 175, 80, 0.5)'
                    : '0 0 50px rgba(244, 67, 54, 0.8), 0 0 100px rgba(244, 67, 54, 0.4)',
                },
              }}
            >
              {updating ? (
                <CircularProgress size={60} sx={{ color: 'white' }} />
              ) : (
                <PowerIcon sx={{ fontSize: { xs: 80, sm: 100 }, color: 'white' }} />
              )}
            </Box>

            {/* Estado de texto */}
            <Typography
              variant="h4"
              sx={{
                mb: 3,
                color: status ? 'success.main' : 'error.main',
                fontWeight: 'bold',
              }}
            >
              {status ? 'ENCENDIDA' : 'APAGADA'}
            </Typography>

            {/* Botón de control */}
            <Button
              variant="contained"
              size="large"
              onClick={toggleSiren}
              disabled={updating}
              startIcon={<PowerIcon />}
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                backgroundColor: status ? 'error.main' : 'success.main',
                '&:hover': {
                  backgroundColor: status ? 'error.dark' : 'success.dark',
                },
              }}
            >
              {updating ? (
                <CircularProgress size={24} color="inherit" />
              ) : status ? (
                'Apagar Sirena'
              ) : (
                'Encender Sirena'
              )}
            </Button>

            {/* Indicador de actualización automática */}
            <Typography variant="caption" display="block" sx={{ mt: 3, color: 'text.secondary' }}>
              Actualización automática cada 5 segundos
            </Typography>
          </Paper>
        </Box>
      </Container>
    </>
  );
}
