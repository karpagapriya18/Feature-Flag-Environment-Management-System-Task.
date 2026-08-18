import BoltIcon from '@mui/icons-material/Bolt';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@launchdeck.local');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    try {
      const { data } = await api.post<{ access_token: string; role: string; full_name: string }>('/auth/login', { email, password });
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('role', data.role);
      localStorage.setItem('fullName', data.full_name);
      navigate('/');
    } catch {
      setError('Login failed. Check the email and password.');
    }
  }

  return (
    <Box className="loginScreen">
      <Box className="loginStory">
        <Box className="brandMark large"><BoltIcon /></Box>
        <Typography variant="h2" fontWeight={950}>FlagPilot</Typography>
        <Typography variant="h6">Control releases by environment, audience, and rollout percentage from one frontend demo.</Typography>
        <Stack spacing={1.2} sx={{ mt: 2 }}>
          <Box className="proofLine"><VerifiedUserIcon /> RBAC-ready admin experience</Box>
          <Box className="proofLine"><VerifiedUserIcon /> Local analytics and audit timeline</Box>
          <Box className="proofLine"><VerifiedUserIcon /> Feature evaluation tester included</Box>
        </Stack>
      </Box>
      <Paper elevation={0} className="loginPanel">
        <Stack spacing={2.2} component="form" onSubmit={submit}>
          <Box>
            <Typography variant="h4" fontWeight={900}>Welcome Back</Typography>
            <Typography color="text.secondary">Sign in to open the control console.</Typography>
          </Box>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth />
          <TextField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} fullWidth />
          <Button variant="contained" size="large" type="submit">Secure Login</Button>
          <Typography variant="caption" color="text.secondary">Demo: admin@launchdeck.local / Admin@123</Typography>
        </Stack>
      </Paper>
    </Box>
  );
}
