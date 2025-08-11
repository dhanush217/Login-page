import React, { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import api from '../api/client';
import {
  Box,
  Button,
  Card,
  CardContent,
  Snackbar,
  Alert,
  Stack,
  Typography,
  TextField,
  MenuItem,
  Paper,
  Chip,
  Divider
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';

// This will be populated from the API

export default function Subscriptions() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [businessList, setBusinessList] = useState([]);
  const [form, setForm] = useState({
    user_id: '',
    business_id: '',
    plan: 'Trial',
    active_from: dayjs().hour(0).minute(0).second(0).millisecond(0),
    expire_at: dayjs().add(1, 'month').hour(0).minute(0).second(0).millisecond(0)
  });
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState({ open: false, id: null });
  const [businessId, setBusinessId] = useState('');
  const [plan, setPlan] = useState('Trial');
  const [activeFrom, setActiveFrom] = useState(dayjs().hour(0).minute(0).second(0).millisecond(0));
  const [expireAt, setExpireAt] = useState(dayjs().add(1, 'month').hour(0).minute(0).second(0).millisecond(0));

  const [toast, setToast] = useState({ open: false, severity: 'success', message: '' });

  const columns = useMemo(
    () => [
      { field: 'id', headerName: 'ID', flex: 1, minWidth: 80, headerAlign: 'center', align: 'center' },
      { field: 'user_id', headerName: 'User', flex: 1, minWidth: 100, headerAlign: 'center', align: 'center' },
      {
        field: 'business_name',
        headerName: 'Business',
        flex: 1,
        minWidth: 150,
        valueGetter: (p) => p?.row?.business?.business_name || p?.row?.business_name || ''
      },
      {
        field: 'plan',
        headerName: 'Plan',
        width: 120,
        headerAlign: 'center',
        align: 'center',
        renderCell: (p) => {
          const val = String(p?.row?.plan || '');
          const isTrial = val.toLowerCase() === 'trial';
          return (
            <Chip
              size="small"
              label={val}
              sx={{
                bgcolor: isTrial ? 'info.light' : 'secondary.light',
                color: isTrial ? 'info.dark' : 'secondary.dark',
                fontWeight: 600
              }}
            />
          );
        }
      },
      { field: 'active_from', headerName: 'Active From', width: 180 },
      { field: 'expire_at', headerName: 'Expire At', width: 180 },
      {
        field: 'actions',
        headerName: 'Actions',
        width: 160,
        sortable: false,
        headerAlign: 'center',
        align: 'center',
        disableColumnMenu: true,
        renderCell: (params) => {
          const row = params?.row || {};
          return (
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                justifyContent="center"
                sx={{ width: '100%', mt: 'auto', mb:'auto',height:'100%',display:'flex',justifyContent:'center',alignItems:'center'}}
              >
                <Button
                  size="small"
                  variant="contained"
                  color="primary"
                  startIcon={<EditIcon sx={{ fontSize: 16 }} />}
                  onClick={() => onEdit(row)}
                  sx={{ textTransform: 'none', px: 1, py: 0.5, minWidth: 64 }}
                >
                  Edit
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  color="error"
                  startIcon={<DeleteOutlineIcon sx={{ fontSize: 16 }} />}
                  onClick={() => setDeleteConfirmation({ open: true, id: row.id })}
                  sx={{ textTransform: 'none', px: 1, py: 0.5, minWidth: 64 }}
                >
                  Delete
                </Button>
              </Stack>
          );
        }
      }
    ],
    []
  );

  const loadBusinessList = async () => {
    try {
      const { data } = await api.get('/business?start=0&length=-1');
      const list = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
      const normalized = list.map(b => ({
        id: b.id,
        business_name: b.business_name || b.name,
        business_code: b.business_code || b.code
      }));
      setBusinessList(normalized);
    } catch (e) {
      console.log('Failed to load business list:', e?.response?.status || e?.message);
      // Set fallback business list if API fails
      setBusinessList([
        { "id": 1, "business_name": "Electronic", "business_code": "B100001" },
        { "id": 2, "business_name": "Same asset row", "business_code": "B100002" },
        { "id": 3, "business_name": "AC", "business_code": "B100003" },
        { "id": 4, "business_name": "Rent it", "business_code": "B100004" },
        { "id": 5, "business_name": "Emulator Service", "business_code": "B100005" }
      ]);
    }
  };

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/subscriptions');
      const list = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
      const normalized = (list || []).map((r, idx) => ({
        ...r,
        id: r.id ?? `row-${idx + 1}`,
        __serial: idx + 1
      }));
      setRows(normalized);
    } catch (e) {
      setToast({ open: true, severity: 'error', message: `Load failed: ${e?.response?.status || ''}` });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    loadBusinessList();
  }, []);

  const onEdit = (row) => {
    setEditing(row);
    setForm({
      user_id: row.user_id,
      business_id: row.business_id,
      plan: row.plan,
      active_from: dayjs(row.active_from),
      expire_at: dayjs(row.expire_at)
    });
    setOpen(true);
  };

  const onDelete = async (id) => {
    setLoading(true);
    try {
      await api.delete(`/subscriptions/${id}`);
      setToast({ open: true, severity: 'success', message: 'Deleted successfully' });
      load();
    } catch (e) {
      setToast({ open: true, severity: 'error', message: `Delete failed: ${e?.response?.status || ''}` });
    } finally {
      setLoading(false);
      setDeleteConfirmation({ open: false, id: null });
    }
  };

  const onSubmit = async () => {
    setLoading(true);
    try {
      const payload = {
        ...form,
        active_from: dayjs(form.active_from).format('YYYY-MM-DD HH:mm:ss'),
        expire_at: dayjs(form.expire_at).format('YYYY-MM-DD HH:mm:ss')
      };
      if (editing) {
        await api.put(`/subscriptions/${editing.id}`, payload);
        setToast({ open: true, severity: 'success', message: 'Updated successfully' });
      } else {
        await api.post('/subscriptions', payload);
        setToast({ open: true, severity: 'success', message: 'Created successfully' });
      }
      setOpen(false);
      load();
    } catch (e) {
      const msg = e?.response?.data ? JSON.stringify(e.response.data) : `Request failed: ${e?.message}`;
      setToast({ open: true, severity: 'error', message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box sx={{ p: 2, maxWidth: 1400, mx: 'auto'}}>

        <Typography variant="h5" fontWeight={800} sx={{ mb: 2, background: 'linear-gradient(90deg,#4f46e5,#7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Subscriptions
        </Typography>

        <Paper
          elevation={2}
          sx={{
            p: { xs: 2, md: 3 },
            borderRadius: 3,
            mb: 2,
            background: 'linear-gradient(135deg,#f5f3ff,#eef2ff)',display:'flex',justifyContent:'space-between'
          }}
        >
          <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 3 }}>
            Create a new subscription for a user and business.
          </Typography>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditing(null);
              setForm({
                user_id: '',
                business_id: '',
                plan: 'Trial',
                active_from: dayjs().hour(0).minute(0).second(0).millisecond(0),
                expire_at: dayjs().add(1, 'month').hour(0).minute(0).second(0).millisecond(0)
              });
              setOpen(true);
            }}
            sx={{ mb: 3, boxShadow: '0 6px 20px rgba(79,70,229,0.35)' }}
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'Create Subscription'}
          </Button>
        </Paper>

        <Card sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 0 }}>
            <div style={{ height: 560, width: '100%' }}>
              <DataGrid
                rows={rows}
                columns={columns}
                loading={loading}
                disableRowSelectionOnClick
                sx={{
                  px: 1,
                  border: '1px solid #e0e0e0',
                  '& .MuiDataGrid-columnHeaders': {
                    bgcolor: '#f0f2f5',
                    fontWeight: 'bold',
                    fontSize: '0.9rem',
                  },
                  '& .MuiDataGrid-row': {
                    '&:nth-of-type(odd)': {
                      bgcolor: '#fcfcfc',
                    },
                    '&:hover': {
                      bgcolor: '#eef2ff',
                    },
                  },
                }}
                pagination
                pageSizeOptions={[10, 25, 50]}
                initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
              />
            </div>
          </CardContent>
        </Card>

    <Snackbar
      open={toast.open}
      autoHideDuration={3000}
      onClose={() => setToast((t) => ({ ...t, open: false }))}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert severity={toast.severity} variant="filled" onClose={() => setToast((t) => ({ ...t, open: false }))}>
        {toast.message}
      </Alert>
    </Snackbar>
    <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
      <DialogTitle>{editing ? 'Edit Subscription' : 'Create Subscription'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="User ID"
            value={form.user_id}
            onChange={(e) => setForm({ ...form, user_id: e.target.value })}
            fullWidth
          />
          <TextField
            select
            label="Business"
            value={form.business_id}
            onChange={(e) => setForm({ ...form, business_id: e.target.value })}
            fullWidth
          >
            {businessList.map((opt) => (
              <MenuItem key={opt.id} value={opt.id}>
                {opt.business_name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Plan"
            value={form.plan}
            onChange={(e) => setForm({ ...form, plan: e.target.value })}
            fullWidth
          >
            <MenuItem value="Trial">Trial</MenuItem>
            <MenuItem value="Month">Month</MenuItem>
            <MenuItem value="Year">Year</MenuItem>
          </TextField>
          <DateTimePicker
            label="Active From"
            value={form.active_from}
            onChange={(val) => setForm({ ...form, active_from: val })}
          />
          <DateTimePicker
            label="Expire At"
            value={form.expire_at}
            onChange={(val) => setForm({ ...form, expire_at: val })}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpen(false)}>Cancel</Button>
        <Button onClick={onSubmit} variant="contained" disabled={loading}>
          {loading ? <CircularProgress size={24} /> : (editing ? 'Save' : 'Create')}
        </Button>
      </DialogActions>
    </Dialog>
    <Dialog open={deleteConfirmation.open} onClose={() => setDeleteConfirmation({ open: false, id: null })}>
      <DialogTitle>Delete Confirmation</DialogTitle>
      <DialogContent>
        <Typography>Are you sure you want to delete this item?</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setDeleteConfirmation({ open: false, id: null })}>Cancel</Button>
        <Button onClick={() => onDelete(deleteConfirmation.id)} color="error" disabled={loading}>
          {loading ? <CircularProgress size={24} /> : 'Delete'}
        </Button>
      </DialogActions>
    </Dialog>
     </Box>
    </LocalizationProvider>
  );
}
