import { Chip, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { api } from '../api/client';

type User = { id: number; email: string; full_name: string; role: string; is_active: boolean };

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    api.get<User[]>('/users').then((res) => setUsers(res.data));
  }, []);

  return (
    <Stack spacing={2.5}>
      <div>
        <Typography variant="overline" color="primary" fontWeight={900}>Access Control</Typography>
        <Typography variant="h4" fontWeight={900}>User Directory</Typography>
        <Typography color="text.secondary">Administrators and viewers available for targeting and access control.</Typography>
      </div>
      <Paper elevation={0} className="tablePanel">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.full_name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell><Chip size="small" color={user.role === 'admin' ? 'primary' : 'default'} label={user.role} /></TableCell>
                <TableCell>{user.is_active ? 'Active' : 'Inactive'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}
