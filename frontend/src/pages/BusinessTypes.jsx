import React, { useEffect, useMemo, useState } from 'react';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Paper,
  Chip,
  CircularProgress
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';

const STATUS_OPTIONS = [
  { value: 1, label: 'Active' },
  { value: 2, label: 'Inactive' }
];

export default function BusinessTypes() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState({ open: false, id: null });
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', status: 2 });

  const [toast, setToast] = useState({ open: false, severity: 'success', message: '' });

  // Columns
  const columns = useMemo(
    () => [
      { field: 'name', headerName: 'Name', flex: 1, minWidth: 180 },
      { field: 'description', headerName: 'Description', flex: 1.5, minWidth: 220 },
      {
        field: 'status',
        headerName: 'Status',
        width: 140,
        headerAlign: 'center',
        align: 'center',
        renderCell: (p) => {
          const active = Number(p?.row?.status) === 1;
          return (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 24,
                height: 24,
              }}
            >
              {active ? (
                <CheckCircleIcon sx={{ color: 'success.main' }} />
              ) : (
                <CancelIcon sx={{ color: 'warning.main' }} />
              )}
            </Box>
          );
        }
      },
      {
        field: 'actions',
        headerName: 'Actions',
        width: 220,
        sortable: false,
        headerAlign: 'center',
        align: 'center',
        disableColumnMenu: true,
        renderCell: (params) => {
          const row = params?.row || {};
          const realId = row.__realId; // keep actual id separate for API calls
          return (
            <Stack
              direction="row"
              spacing={1.25}
              alignItems="center"
              justifyContent="center"
              sx={{ width: '100%' }}
            >
              <Button
                size="small"
                variant="contained"
                color="primary"
                startIcon={<EditIcon sx={{ fontSize: 16 }} />}
                onClick={() => onEdit(row)}
                disabled={realId == null}
                sx={{ textTransform: 'none', px: 2, py: 0.6, minWidth: 76 }}
              >
                Edit
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="error"
                startIcon={<DeleteOutlineIcon sx={{ fontSize: 16 }} />}
                onClick={() => setDeleteConfirmation({ open: true, id: realId })}
                disabled={realId == null}
                sx={{ textTransform: 'none', px: 2, py: 0.6, minWidth: 76 }}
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

  const normalizeRows = (list) =>
    (list || []).map((r, idx) => ({
      // DataGrid "id" must exist; we keep real backend id separately
      id: r?.id ?? r?._id ?? `row-${idx + 1}`,
      __realId: r?.id ?? r?._id ?? null,
      __serial: idx + 1, // serial strictly ascending starting from 1
      name: r?.name ?? r?.business_name ?? '',
      business_name: r?.business_name ?? r?.name ?? '',
      description: r?.description ?? '',
      status: Number(r?.status ?? 2)
    }));

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/business-type');
      const list = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
      setRows(normalizeRows(list));
      setToast({ open: true, severity: 'success', message: `Loaded ${list.length} business types successfully` });
    } catch (e) {
      setToast({ open: true, severity: 'error', message: `Load failed: ${e?.response?.status || 'Network Error'}` });
      // Set empty array to prevent crashes
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', status: 2 });
    setOpen(true);
  };

  const onEdit = (row) => {
    setEditing(row);
    setForm({
      name: row?.name || row?.business_name || '',
      description: row?.description || '',
      status: row?.status ?? 2
    });
    setOpen(true);
  };

  const onDelete = async (realId) => {
    setDeleteConfirmation({ open: true, id: realId });
  };

  const handleConfirmDelete = async (realId) => {
    setLoading(true);
    try {
      await api.delete(`/business-type/${realId}`);
      setToast({ open: true, severity: 'success', message: 'Deleted successfully' });
      load();
    } catch (e) {
      setToast({ open: true, severity: 'error', message: `Delete failed: ${e?.response?.status || 'Network Error'}` });
    } finally {
      setLoading(false);
      setDeleteConfirmation({ open: false, id: null });
    }
  };

  const onSubmit = async () => {
    setLoading(true);
    try {
      if (!form.name?.trim()) {
        setToast({ open: true, severity: 'warning', message: 'Name is required' });
        return;
      }

      if (editing?.__realId != null) {
        const originalId = String(editing.__realId);
        await api.put(`/business-type/${originalId}`, {
          name: form.name,
          description: form.description,
          status: Number(form.status)
        });
        setToast({ open: true, severity: 'success', message: 'Updated successfully' });
      } else {
        await api.post('/business-type', {
          name: form.name,
          description: form.description,
          status: Number(form.status)
        });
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
    <Box sx={{ p: 2, maxWidth: 1400, mx: 'auto' }}>
      <Typography
        variant="h5"
        fontWeight={800}
        sx={{
          mb: 2,
          background: 'linear-gradient(90deg,#4f46e5,#7c3aed)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}
      >
        Business Types
      </Typography>

      <Paper
        elevation={2}
        sx={{
          p: 2,
          borderRadius: 3,
          mb: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'linear-gradient(135deg,#f5f3ff,#eef2ff)'
        }}
      >
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Manage business types, their descriptions and status.
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onCreate}
            sx={{ textTransform: 'none', px: 2, py: 0.9, borderRadius: 2, boxShadow: '0 6px 20px rgba(79,70,229,0.35)', mb: 3 }}
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'New'}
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
                  fontSize: '1rem',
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
                  '& .MuiDataGrid-cell': {
                    alignItems: 'center',
                    display: 'flex',
                  },
                }}
              pagination
              pageSizeOptions={[10, 25, 50]}
              initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 800 }}>{editing ? 'Edit Business Type' : 'Create Business Type'}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField
              label="Name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="Description"
              multiline
              minRows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              fullWidth
            />
            <TextField
              select
              label="Status"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: Number(e.target.value) }))}
              fullWidth
            >
              {STATUS_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button variant="text" onClick={() => setOpen(false)} sx={{ textTransform: 'none', mr: 1 }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={onSubmit} sx={{ textTransform: 'none', px: 2.5, py: 1 }} disabled={loading}>
            {loading ? <CircularProgress size={24} /> : (editing ? 'Save' : 'Create')}
          </Button>
        </DialogActions>
      </Dialog>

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
      <Dialog open={deleteConfirmation.open} onClose={() => setDeleteConfirmation({ open: false, id: null })}>
        <DialogTitle>Delete Confirmation</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this item?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmation({ open: false, id: null })}>Cancel</Button>
          <Button onClick={() => handleConfirmDelete(deleteConfirmation.id)} color="error" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
