import { Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { api } from '../api/client';

type Audit = {
  id: number;
  action: string;
  entity_type: string;
  entity_id?: number;
  created_at: string;
};

export default function AuditLogs() {
  const [logs, setLogs] = useState<Audit[]>([]);

  useEffect(() => {
    api.get<Audit[]>('/audit-logs').then((res) => setLogs(res.data));
  }, []);

  return (
    <Stack spacing={2.5}>
      <div>
        <Typography variant="overline" color="primary" fontWeight={900}>Change History</Typography>
        <Typography variant="h4" fontWeight={900}>Audit Logs</Typography>
        <Typography color="text.secondary">Every administrative change is stored for rollback review and compliance.</Typography>
      </div>
      <Paper elevation={0} className="tablePanel">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Time</TableCell>
              <TableCell>Action</TableCell>
              <TableCell>Entity</TableCell>
              <TableCell>ID</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>{new Date(log.created_at).toLocaleString()}</TableCell>
                <TableCell>{log.action}</TableCell>
                <TableCell>{log.entity_type}</TableCell>
                <TableCell>{log.entity_id ?? '-'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}
