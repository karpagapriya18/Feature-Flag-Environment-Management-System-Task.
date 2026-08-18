import AnalyticsIcon from '@mui/icons-material/Analytics';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import DashboardIcon from '@mui/icons-material/Dashboard';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import FlagIcon from '@mui/icons-material/Flag';
import LayersIcon from '@mui/icons-material/Layers';
import LogoutIcon from '@mui/icons-material/Logout';
import PeopleIcon from '@mui/icons-material/People';
import { AppBar, Box, Button, Chip, Divider, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from '@mui/material';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

const nav = [
  { to: '/', label: 'Dashboard', icon: <DashboardIcon /> },
  { to: '/flags', label: 'Feature Flags', icon: <FlagIcon /> },
  { to: '/environments', label: 'Environments', icon: <LayersIcon /> },
  { to: '/users', label: 'User Directory', icon: <PeopleIcon /> },
  { to: '/analytics', label: 'Analytics', icon: <AnalyticsIcon /> },
  { to: '/audit', label: 'Audit Logs', icon: <AssignmentTurnedInIcon /> },
  { to: '/tester', label: 'Evaluation Tester', icon: <FactCheckIcon /> }
];

export default function Shell() {
  const navigate = useNavigate();
  const location = useLocation();
  const fullName = localStorage.getItem('fullName') || 'Admin';
  const role = localStorage.getItem('role') || 'admin';

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Drawer variant="permanent" sx={{ width: 276, '& .MuiDrawer-paper': { width: 276, borderRight: '1px solid #d7dee8', background: '#fbfcfe' } }}>
        <Box sx={{ p: 3 }}>
          <Box className="productBadge">FC</Box>
          <Typography variant="h6" fontWeight={900} sx={{ mt: 1.5 }}>FlagPilot</Typography>
          <Typography variant="caption" color="text.secondary">Release governance workspace</Typography>
        </Box>
        <Divider />
        <List sx={{ px: 1.5 }}>
          {nav.map((item) => (
            <ListItemButton
              key={item.to}
              component={NavLink}
              to={item.to}
              selected={location.pathname === item.to}
              sx={{ my: 0.4, borderRadius: 1, py: 1.1 }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>
      <Box sx={{ flex: 1 }}>
        <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: '1px solid #d7dee8', background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(8px)' }}>
          <Toolbar sx={{ justifyContent: 'space-between' }}>
            <Box>
              <Typography variant="h6" fontWeight={850}>Feature Operations Console</Typography>
              <Typography variant="caption" color="text.secondary">Today: live demo mode with local browser data</Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Chip size="small" color="primary" label={role.toUpperCase()} />
              <Typography variant="body2" fontWeight={700}>{fullName}</Typography>
              <Button
                startIcon={<LogoutIcon />}
                onClick={() => {
                  localStorage.clear();
                  navigate('/login');
                }}
              >
                Logout
              </Button>
            </Box>
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ p: 3 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
