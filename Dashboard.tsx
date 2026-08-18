import FlagIcon from '@mui/icons-material/Flag';
import PauseCircleIcon from '@mui/icons-material/PauseCircle';
import PlaylistAddCheckCircleIcon from '@mui/icons-material/PlaylistAddCheckCircle';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { Box, Grid, Paper, Stack, Typography } from '@mui/material';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { useEffect, useState } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { api } from '../api/client';
import { DashboardData } from '../types';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

function StatCard({ label, value, icon, hint }: { label: string; value: string | number; icon: React.ReactNode; hint: string }) {
  return (
    <Paper elevation={0} className="statCard">
      <Box className="statIcon">{icon}</Box>
      <Box>
        <Typography variant="caption" color="text.secondary">{label}</Typography>
        <Typography variant="h4" fontWeight={900}>{value}</Typography>
        <Typography variant="caption" color="text.secondary">{hint}</Typography>
      </Box>
    </Paper>
  );
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api.get<DashboardData>('/analytics/dashboard').then((res) => setData(res.data));
  }, []);

  if (!data) return <Typography>Loading dashboard...</Typography>;

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="overline" color="primary" fontWeight={900}>Release Overview</Typography>
        <Typography variant="h4" fontWeight={900}>Dashboard</Typography>
        <Typography color="text.secondary">Track active toggles, disabled safeguards, environment exposure, and test evaluations.</Typography>
      </Box>
      <Grid container spacing={2}>
        <Grid item xs={12} md={3}><StatCard label="Live Toggles" value={data.active_features} icon={<FlagIcon />} hint="Available to users" /></Grid>
        <Grid item xs={12} md={3}><StatCard label="Paused Toggles" value={data.disabled_features} icon={<PauseCircleIcon />} hint="Ready for rollback" /></Grid>
        <Grid item xs={12} md={3}><StatCard label="Avg Exposure" value={`${data.average_rollout}%`} icon={<TrendingUpIcon />} hint="Across environments" /></Grid>
        <Grid item xs={12} md={3}><StatCard label="Governed Items" value={data.total_features} icon={<PlaylistAddCheckCircleIcon />} hint="Under management" /></Grid>
      </Grid>
      <Grid container spacing={2}>
        <Grid item xs={12} md={5}>
          <Paper elevation={0} className="chartPanel">
            <Typography variant="h6" fontWeight={800}>Feature Status</Typography>
            <Doughnut data={{ labels: ['Live', 'Paused'], datasets: [{ data: [data.active_features, data.disabled_features], backgroundColor: ['#155e75', '#f59e0b'] }] }} />
          </Paper>
        </Grid>
        <Grid item xs={12} md={7}>
          <Paper elevation={0} className="chartPanel">
            <Typography variant="h6" fontWeight={800}>Environment Summary</Typography>
            <Bar
              data={{
                labels: data.environment_summary.map((x) => x.name),
                datasets: [{ label: 'Average rollout %', data: data.environment_summary.map((x) => x.average_percentage), backgroundColor: '#b45309' }]
              }}
              options={{ scales: { y: { min: 0, max: 100 } } }}
            />
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
}
