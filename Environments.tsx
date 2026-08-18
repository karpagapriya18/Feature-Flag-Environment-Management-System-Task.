import AddIcon from '@mui/icons-material/Add';
import { Alert, Box, Button, Grid, Paper, Stack, Switch, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Environment } from '../types';

export default function Environments() {
  const [items, setItems] = useState<Environment[]>([]);
  const [form, setForm] = useState({ name: '', slug: '', description: '', is_protected: false });
  const [message, setMessage] = useState('');

  function load() {
    api.get<Environment[]>('/environments').then((res) => setItems(res.data));
  }

  useEffect(load, []);

  async function create() {
    await api.post('/environments', form);
    setForm({ name: '', slug: '', description: '', is_protected: false });
    setMessage('Environment added.');
    load();
  }

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="overline" color="primary" fontWeight={900}>Deployment Targets</Typography>
        <Typography variant="h4" fontWeight={900}>Environments</Typography>
        <Typography color="text.secondary">Separate development, testing, and production feature behavior.</Typography>
      </Box>
      {message && <Alert severity="success" onClose={() => setMessage('')}>{message}</Alert>}
      <Paper elevation={0} className="formBand">
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={2.5}><TextField label="Name" fullWidth value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Grid>
          <Grid item xs={12} md={2.5}><TextField label="Slug" fullWidth value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></Grid>
          <Grid item xs={12} md={4}><TextField label="Description" fullWidth value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Grid>
          <Grid item xs={12} md={1.5}>
            <Box className="switchLine"><Switch checked={form.is_protected} onChange={(e) => setForm({ ...form, is_protected: e.target.checked })} /> Protected</Box>
          </Grid>
          <Grid item xs={12} md={1.5}><Button fullWidth variant="contained" startIcon={<AddIcon />} onClick={create}>Add</Button></Grid>
        </Grid>
      </Paper>
      <Grid container spacing={2}>
        {items.map((env) => (
          <Grid item xs={12} md={4} key={env.id}>
            <Paper elevation={0} className="flagCard">
              <Typography variant="h6" fontWeight={850}>{env.name}</Typography>
              <Typography color="text.secondary">{env.slug}</Typography>
              <Typography sx={{ my: 2 }}>{env.description}</Typography>
              <Typography variant="caption" className={env.is_protected ? 'tagDanger' : 'tagCalm'}>{env.is_protected ? 'Protected' : 'Flexible'}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
}
