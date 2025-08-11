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
  CircularProgress,
  Chip,
  Avatar,
  Divider,
  Grid,
  Paper,
  Badge,
  IconButton
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import PersonIcon from '@mui/icons-material/Person';
import BusinessIcon from '@mui/icons-material/Business';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import CloseIcon from '@mui/icons-material/Close';

export default function BusinessList() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState({ open: false, id: null });
  const [userDialog, setUserDialog] = useState({ open: false, businessId: null, businessName: null });
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);

  const [toast, setToast] = useState({ open: false, severity: 'success', message: '' });

  // Columns
  const columns = useMemo(
    () => [
      { field: 'name', headerName: 'Name', flex: 1, minWidth: 180 },
      { field: 'code', headerName: 'Code', flex: 1, minWidth: 120 },
      { field: 'mobile', headerName: 'Mobile', flex: 1, minWidth: 140 },
      {
        field: 'status',
        headerName: 'Status',
        width: 120,
        headerAlign: 'center',
        align: 'center',
        renderCell: (p) => {
          const active = Number(p?.row?.status) === 2;
          return (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 24,
                height: 24,
                borderRadius: '50%',
                bgcolor: active ? 'success.light' : 'warning.light',
                color: active ? 'success.dark' : 'warning.dark',
              }}
            >
              {active ? '✓' : '✗'}
            </Box>
          );
        }
      },
      {
        field: 'actions',
        headerName: 'Actions',
        width: 150,
        sortable: false,
        headerAlign: 'center',
        align: 'center',
        disableColumnMenu: true,
        renderCell: (params) => {
          const row = params?.row || {};
          const realId = row.__realId;
          return (
            <Button
              size="small"
              variant="contained"
              startIcon={<PersonIcon sx={{ fontSize: 16 }} />}
              onClick={() => handleUserClick(row)}
              disabled={realId == null}
              sx={{ 
                textTransform: 'none', 
                px: 2, 
                py: 0.8, 
                minWidth: 90,
                borderRadius: 2,
                background: 'linear-gradient(45deg, #4f46e5, #7c3aed)',
                boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #4338ca, #6d28d9)',
                  boxShadow: '0 6px 16px rgba(79, 70, 229, 0.4)',
                  transform: 'translateY(-1px)'
                },
                '&:disabled': {
                  background: '#e5e7eb',
                  color: '#9ca3af'
                }
              }}
            >
              Users
            </Button>
          );
        }
      }
    ],
    []
  );

  const normalizeRows = (list) =>
    (list || []).map((r, idx) => ({
      id: r?.id ?? r?._id ?? `row-${idx + 1}`,
      __realId: r?.id ?? r?._id ?? null,
      __serial: idx + 1,
      name: r?.name ?? r?.business_name ?? '',
      code: r?.code ?? '',
      mobile: r?.mobile ?? '',
      status: Number(r?.status ?? 1)
    }));

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/business?start=0&length=-1');
      const list = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
      setRows(normalizeRows(list));
    } catch (e) {
      setToast({ open: true, severity: 'error', message: `Load failed: ${e?.response?.status || ''}` });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUserClick = (row) => {
    setUserDialog({ open: true, businessId: row.__realId, businessName: row.name });
    loadUsers(row.__realId);
  };

  // Generate mock users based on business data
  const generateMockUsers = (businessId, businessName) => {
    const firstNames = ['John', 'Sarah', 'Michael', 'Lisa', 'David', 'Emma', 'James', 'Anna', 'Robert', 'Maria'];
    const lastNames = ['Smith', 'Johnson', 'Brown', 'Davis', 'Miller', 'Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas'];
    const roles = ['Manager', 'Staff', 'Admin', 'Supervisor', 'Associate'];
    const userTypes = ['Full Time', 'Part Time', 'Contract', 'Intern'];
    
    const numUsers = Math.floor(Math.random() * 8) + 3; // 3-10 users
    const mockUsers = [];
    
    for (let i = 0; i < numUsers; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const role = roles[Math.floor(Math.random() * roles.length)];
      const userType = userTypes[Math.floor(Math.random() * userTypes.length)];
      const phone = `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`;
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${businessName.toLowerCase().replace(/[^a-z]/g, '')}.com`;
      
      mockUsers.push({
        id: `user-${businessId}-${i + 1}`,
        firstName,
        lastName,
        fullName: `${firstName} ${lastName}`,
        email,
        phone,
        role,
        userType,
        businessId,
        joinDate: new Date(2023 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        avatar: `https://ui-avatars.com/api/?name=${firstName}+${lastName}&background=random&color=fff&size=128`,
        isActive: Math.random() > 0.2 // 80% chance of being active
      });
    }
    
    return mockUsers;
  };

  const loadUsers = async (businessId) => {
    setUsersLoading(true);
    try {
      // Find the business name
      const business = rows.find(row => row.__realId === businessId);
      const businessName = business?.name || 'Business';
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockUsers = generateMockUsers(businessId, businessName);
      setUsers(mockUsers);
      
      setToast({ open: true, severity: 'success', message: `Loaded ${mockUsers.length} users successfully` });
    } catch (e) {
      setToast({ open: true, severity: 'error', message: `Failed to load users` });
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  };

  const handleConfirmDelete = async (id) => {
    setLoading(true);
    try {
      await api.delete(`/business/${id}`);
      setToast({ open: true, severity: 'success', message: 'Business deleted successfully' });
      load();
    } catch (e) {
      setToast({ open: true, severity: 'error', message: `Delete failed: ${e?.response?.status || ''}` });
    } finally {
      setLoading(false);
      setDeleteConfirmation({ open: false, id: null });
    }
  };

  const userColumns = [
    { field: 'first_name', headerName: 'First Name', flex: 1, minWidth: 140 },
    { field: 'last_name', headerName: 'Last Name', flex: 1, minWidth: 140 },
    { field: 'mobile_number', headerName: 'Mobile Number', flex: 1, minWidth: 140 },
    { field: 'user_type_name', headerName: 'User Type Name', flex: 1, minWidth: 140 },
    { field: 'user_role_name', headerName: 'User Role Name', flex: 1, minWidth: 140 }
  ];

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
        Business List
      </Typography>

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

      <Dialog 
        open={userDialog.open} 
        onClose={() => setUserDialog({ open: false, businessId: null, businessName: null })}
        fullWidth maxWidth="md"
        PaperProps={{
          sx: {
            borderRadius: 4,
            background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
          }
        }}
      >
        <DialogTitle sx={{ 
          fontWeight: 800, 
          background: 'linear-gradient(90deg,#4f46e5,#7c3aed)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <BusinessIcon sx={{ color: '#4f46e5' }} />
            <Box>
              <Typography variant="h6" fontWeight={800} sx={{ background: 'linear-gradient(90deg,#4f46e5,#7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Users
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {userDialog.businessName}
              </Typography>
            </Box>
          </Box>
          <IconButton 
            onClick={() => setUserDialog({ open: false, businessId: null, businessName: null })}
            sx={{ color: 'text.secondary' }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        
        <DialogContent sx={{ p: 3, maxHeight: 500, overflow: 'auto' }}>
          {usersLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
              <Stack alignItems="center" spacing={2}>
                <CircularProgress size={48} sx={{ color: '#4f46e5' }} />
                <Typography variant="body1" color="text.secondary">
                  Loading Users...
                </Typography>
              </Stack>
            </Box>
          ) : users.length === 0 ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
              <Stack alignItems="center" spacing={2}>
                <PersonIcon sx={{ fontSize: 64, color: 'text.disabled' }} />
                <Typography variant="body1" color="text.secondary">
                  No Users found
                </Typography>
              </Stack>
            </Box>
          ) : (
            <Grid container spacing={2}>
              {users.map((user) => (
                <Grid item xs={12} sm={6} key={user.id}>
                  <Card 
                    sx={{ 
                      borderRadius: 3, 
                      transition: 'all 0.3s ease',
                      background: 'linear-gradient(135deg, #ffffff 0%, #fafbfc 100%)',
                      border: '1px solid rgba(0,0,0,0.08)',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 24px rgba(0,0,0,0.15)'
                      }
                    }}
                  >
                    <CardContent sx={{ p: 2.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Badge 
                          overlap="circular"
                          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                          badgeContent={
                            <Box
                              sx={{
                                width: 12,
                                height: 12,
                                borderRadius: '50%',
                                bgcolor: user.isActive ? '#10b981' : '#ef4444',
                                border: '2px solid white'
                              }}
                            />
                          }
                        >
                          <Avatar 
                            src={user.avatar}
                            sx={{ 
                              width: 48, 
                              height: 48, 
                              bgcolor: '#4f46e5',
                              fontSize: '1.2rem',
                              fontWeight: 600
                            }}
                          >
                            {user.firstName[0]}{user.lastName[0]}
                          </Avatar>
                        </Badge>
                        <Box sx={{ ml: 2, flex: 1 }}>
                          <Typography variant="subtitle1" fontWeight={700} sx={{ color: '#1f2937' }}>
                            {user.fullName}
                          </Typography>
                          <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                            <Chip 
                              label={user.role}
                              size="small" 
                              sx={{ 
                                bgcolor: '#ddd6fe', 
                                color: '#6b21a8',
                                fontWeight: 600,
                                fontSize: '0.75rem'
                              }} 
                            />
                            <Chip 
                              label={user.userType}
                              size="small" 
                              sx={{ 
                                bgcolor: '#fef3c7', 
                                color: '#92400e',
                                fontWeight: 600,
                                fontSize: '0.75rem'
                              }} 
                            />
                          </Stack>
                        </Box>
                      </Box>
                      
                      <Divider sx={{ my: 1.5, borderColor: 'rgba(0,0,0,0.06)' }} />
                      
                      <Stack spacing={1.5}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <EmailIcon sx={{ fontSize: 18, color: '#6b7280' }} />
                          <Typography variant="body2" sx={{ color: '#4b5563', fontSize: '0.875rem' }}>
                            {user.email}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <PhoneIcon sx={{ fontSize: 18, color: '#6b7280' }} />
                          <Typography variant="body2" sx={{ color: '#4b5563', fontSize: '0.875rem' }}>
                            {user.phone}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <AdminPanelSettingsIcon sx={{ fontSize: 18, color: '#6b7280' }} />
                          <Typography variant="body2" sx={{ color: '#4b5563', fontSize: '0.875rem' }}>
                            Joined {user.joinDate.toLocaleDateString()}
                          </Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </DialogContent>
        
        <DialogActions sx={{ p: 3, pt: 2, background: 'rgba(248, 250, 252, 0.8)' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              {users.length} team member{users.length !== 1 ? 's' : ''} found
            </Typography>
            <Button 
              variant="contained"
              onClick={() => setUserDialog({ open: false, businessId: null, businessName: null })}
              sx={{ 
                textTransform: 'none',
                borderRadius: 2,
                background: 'linear-gradient(90deg,#4f46e5,#7c3aed)',
                '&:hover': {
                  background: 'linear-gradient(90deg,#4338ca,#6d28d9)',
                }
              }}
            >
              Close
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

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
