import AddIcon from '@mui/icons-material/Add';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import SaveIcon from '@mui/icons-material/Save';
import { Alert, Box, Button, Chip, Dialog, DialogContent, DialogTitle, FormControlLabel, Grid, IconButton, Paper, Slider, Stack, Switch, TextField, Tooltip, Typography } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { Environment, FeatureFlag, Rollout } from '../types';

const emptyForm = { key: '', name: '', description: '', enabled: true };

export default function FeatureFlags() {
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [envs, setEnvs] = useState<Environment[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [rollouts, setRollouts] = useState<Record<number, Rollout>>({});
  const [message, setMessage] = useState('');

  const orderedFlags = useMemo(() => [...flags].sort((a, b) => Number(b.enabled) - Number(a.enabled)), [flags]);

  function load() {
    Promise.all([api.get<FeatureFlag[]>('/flags'), api.get<Environment[]>('/environments')]).then(([flagRes, envRes]) => {
      setFlags(flagRes.data);
      setEnvs(envRes.data);
    });
  }

  useEffect(load, []);

  function openCreate() {
    setForm(emptyForm);
    const defaults: Record<number, Rollout> = {};
    envs.forEach((env) => { defaults[env.id] = { environment_id: env.id, enabled: env.slug !== 'production', percentage: env.slug === 'development' ? 100 : 20 }; });
    setRollouts(defaults);
    setOpen(true);
  }

  async function createFlag() {
    await api.post('/flags', { ...form, rollouts: Object.values(rollouts), assignments: [] });
    setOpen(false);
    setMessage('Feature flag created successfully.');
    load();
  }

  async function toggle(flag: FeatureFlag, enabled: boolean) {
    await api.put(`/flags/${flag.id}`, { enabled });
    load();
  }

  async function rollback(flag: FeatureFlag) {
    await api.post(`/flags/${flag.id}/rollback`);
    setMessage(`${flag.name} rolled back.`);
    load();
  }

  return (
    <Stack spacing={2.5}>
      <Box className="pageHeader">
        <Box>
          <Typography variant="overline" color="primary" fontWeight={900}>Control Plane</Typography>
          <Typography variant="h4" fontWeight={900}>Feature Flags</Typography>
          <Typography color="text.secondary">Create toggles, control exposure, and rollback releases from the frontend demo.</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>New Flag</Button>
      </Box>
      {message && <Alert severity="success" onClose={() => setMessage('')}>{message}</Alert>}
      <Grid container spacing={2}>
        {orderedFlags.map((flag) => (
          <Grid item xs={12} md={6} xl={4} key={flag.id}>
            <Paper elevation={0} className="flagCard">
              <Stack spacing={2}>
                <Box className="rowBetween">
                  <Box>
                    <Typography variant="h6" fontWeight={850}>{flag.name}</Typography>
                    <Typography variant="body2" color="text.secondary">{flag.key}</Typography>
                  </Box>
                  <Chip color={flag.enabled ? 'primary' : 'warning'} label={flag.enabled ? 'Active' : 'Disabled'} />
                </Box>
                <Typography variant="body2">{flag.description || 'No description added.'}</Typography>
                <Stack spacing={1}>
                  {flag.rollouts.map((rollout) => (
                    <Box key={rollout.id} className="rolloutLine">
                      <Typography variant="body2" fontWeight={700}>{rollout.environment?.name}</Typography>
                      <Box className="miniMeter"><span style={{ width: `${rollout.enabled ? rollout.percentage : 0}%` }} /></Box>
                      <Typography variant="body2" fontWeight={800}>{rollout.enabled ? `${rollout.percentage}%` : 'Off'}</Typography>
                    </Box>
                  ))}
                </Stack>
                <Box className="rowBetween">
                  <FormControlLabel control={<Switch checked={flag.enabled} onChange={(e) => toggle(flag, e.target.checked)} />} label="Enabled" />
                  <Tooltip title="Rollback disables global and environment rollout">
                    <IconButton onClick={() => rollback(flag)} color="warning"><RestartAltIcon /></IconButton>
                  </Tooltip>
                </Box>
              </Stack>
            </Paper>
          </Grid>
        ))}
      </Grid>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Create Feature Flag</DialogTitle>
        <DialogContent>
          <Stack spacing={2.2} sx={{ pt: 1 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={5}><TextField label="Key" fullWidth value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })} helperText="Example: billing.new-invoice-view" /></Grid>
              <Grid item xs={12} md={5}><TextField label="Name" fullWidth value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Grid>
              <Grid item xs={12} md={2}><FormControlLabel control={<Switch checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} />} label="Enabled" /></Grid>
            </Grid>
            <TextField label="Description" multiline rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            {envs.map((env) => (
              <Paper key={env.id} variant="outlined" sx={{ p: 2 }}>
                <Box className="rowBetween">
                  <FormControlLabel
                    control={<Switch checked={rollouts[env.id]?.enabled || false} onChange={(e) => setRollouts({ ...rollouts, [env.id]: { ...rollouts[env.id], enabled: e.target.checked } })} />}
                    label={env.name}
                  />
                  <Typography fontWeight={800}>{rollouts[env.id]?.percentage ?? 0}%</Typography>
                </Box>
                <Slider value={rollouts[env.id]?.percentage ?? 0} onChange={(_, value) => setRollouts({ ...rollouts, [env.id]: { ...rollouts[env.id], percentage: value as number } })} />
              </Paper>
            ))}
            <Button variant="contained" startIcon={<SaveIcon />} onClick={createFlag}>Save Feature Flag</Button>
          </Stack>
        </DialogContent>
      </Dialog>
    </Stack>
  );
}
