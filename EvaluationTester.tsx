import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { Alert, Box, Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Environment, FeatureFlag } from '../types';

type Result = { enabled: boolean; reason: string; key: string; environment: string; user_identifier?: string };

export default function EvaluationTester() {
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [envs, setEnvs] = useState<Environment[]>([]);
  const [key, setKey] = useState('');
  const [environment, setEnvironment] = useState('production');
  const [user, setUser] = useState('vip-user-1001');
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    Promise.all([api.get<FeatureFlag[]>('/flags'), api.get<Environment[]>('/environments')]).then(([flagRes, envRes]) => {
      setFlags(flagRes.data);
      setEnvs(envRes.data);
      setKey(flagRes.data[0]?.key || '');
      setEnvironment(envRes.data.find((x: Environment) => x.slug === 'production')?.slug || envRes.data[0]?.slug || '');
    });
  }, []);

  async function run() {
    const { data } = await api.get<Result>(`/flags/evaluate/${key}`, { params: { environment, user_identifier: user } });
    setResult(data);
  }

  return (
    <Stack spacing={2.5} maxWidth={760}>
      <Box>
        <Typography variant="overline" color="primary" fontWeight={900}>Rule Simulator</Typography>
        <Typography variant="h4" fontWeight={900}>Evaluation Tester</Typography>
        <Typography color="text.secondary">Check if a user receives a feature in a selected environment.</Typography>
      </Box>
      <Paper elevation={0} className="formBand">
        <Stack spacing={2}>
          <TextField select label="Feature Key" value={key} onChange={(e) => setKey(e.target.value)}>
            {flags.map((flag) => <MenuItem key={flag.id} value={flag.key}>{flag.key}</MenuItem>)}
          </TextField>
          <TextField select label="Environment" value={environment} onChange={(e) => setEnvironment(e.target.value)}>
            {envs.map((env) => <MenuItem key={env.id} value={env.slug}>{env.name}</MenuItem>)}
          </TextField>
          <TextField label="User Identifier" value={user} onChange={(e) => setUser(e.target.value)} />
          <Button variant="contained" startIcon={<PlayArrowIcon />} onClick={run}>Evaluate</Button>
        </Stack>
      </Paper>
      {result && (
        <Alert severity={result.enabled ? 'success' : 'warning'}>
          {result.enabled ? 'Enabled' : 'Disabled'} by rule: {result.reason}
        </Alert>
      )}
    </Stack>
  );
}
