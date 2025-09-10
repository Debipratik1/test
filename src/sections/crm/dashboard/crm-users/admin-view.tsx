'use client';

import { useState, useEffect } from 'react';
import { useConfirm } from 'material-ui-confirm';

import { Box , Grid, Stack, Button, TextField } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useHandleError from 'src/hooks/useHandleError';

import { userService } from 'src/request';

import { Label } from 'src/components/label';
import { useTable } from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import DataTable from 'src/components/table/data-table';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';

import EmployeeAddForm from './admin-add-form';
import ResetPasswordForm from './reset-password-form';

import type { Admin } from './admin';
import { UserRole } from 'src/constants/UserRole';
// import UserAutocomplete from 'src/components/autocompletes/user-auto-complete';



interface AdminRes {
  data: Admin[];
  limit: number;
  total: number;
  skip: number;
}


export function CrmView() {
  const quickAdd = useBoolean();
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();
  const confirm = useConfirm();
  const [userSearch, setUserSearch] = useState<Admin | null>(null);
  const [searchText, setSearchText] = useState('');

  const { rowsPerPage, page } = useTable();
  const [editingUser, setEditingUser] = useState<AdminRes | null>(null);
  const [admin, setAdmin] = useState<AdminRes>({
    data: [],
    limit: 0,
    total: 0,
    skip: 0,
  });

  const loadData = (limit = rowsPerPage, skip = rowsPerPage * page) => {
    setLoading(true);

    const query: any = {
      '$limit': limit,
      '$skip': skip,
      $sort: { createdAt: -1 },
      role: UserRole.VENDOR_EMPLOYEE,
    };

    if (searchText.trim()) {
      query.$or = [
        { firstName: { $regex: searchText, $options: 'i' } },
        { lastName: { $regex: searchText, $options: 'i' } },
      ];
    }

    userService.find(query)
      .then((res) => {
        setAdmin(res);
        setLoading(false);
      })
      .catch((error) => {
        handleError()(error);
        setLoading(false);
      });
  };


  useEffect(() => {
    loadData();
  }, [page, rowsPerPage, searchText]);


  const handleDeleteClick = async (row) => {
    try {
      await confirm({
        title: 'Confirm Deletion',
        description: `Are you sure you want to delete this admin?`,
        confirmationText: 'Delete',
        confirmationButtonProps: {
          style: { backgroundColor: 'red', color: 'white' },
        },
        cancellationText: 'Cancel',
      });

      await userService.delete(row._id);
      enqueueSnackbar('Admin deleted successfully', { variant: 'success' });
      loadData();
    } catch (error) {
      if (error) handleError()(error);
    }
  };



  const handleResetPasswordClick = (row: Admin) => {
    setSelectedAdmin(row);
    setIsResetPasswordOpen(true);
  };

  return (
    <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
      <CustomBreadcrumbs
        heading="CRM User List"
        links={[{ name: 'Dashboard', href: '/dashboard' }, { name: 'CRM User' }]}
        action={
          <Button variant="contained" startIcon={<Iconify icon="mingcute:add-line" />} color="primary"
            onClick={quickAdd.onTrue}>
            Add Employee
          </Button>
        }
        sx={{
          mb: { xs: 3, md: 5 },
        }}
      />
      <Stack sx={{ mb: 2 }}>
        <Grid container>
          <Grid item md={3}>
            <TextField
              fullWidth
              label="Search by Name"
              placeholder="Enter first or last name"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </Grid>

        </Grid>


      </Stack>
      <DataTable
        columns={[
          { key: 'slNo', label: 'Sl. No.', width: 80 },
          {
            key: 'name',
            label: 'Name',
            renderCell: (row) => `${row.firstName} ${row.lastName}`,
          },
          { key: 'phone', label: 'Phone' },
          { key: 'email', label: 'Email' },
          {
            key: 'disabled',
            label: 'Status',
            renderCell: (row) => (
              <Label
                variant="soft"
                color={row.disabled ? 'error' : 'success'}
              >
                {row.disabled ? 'Disabled' : 'Active'}
              </Label>
            ),
          },
        ]}
        actions={row => ([
          {
            label: 'Reset Password',
            icon: <Iconify icon="carbon:password" />,
            onClick: handleResetPasswordClick,
          },
          {
            label: 'Edit',
            icon: <Iconify icon="eva:edit-2-fill" />,
            onClick: () => setEditingUser(row),
          },
          {
            label: 'Delete',
            icon: <Iconify icon="mdi:bin" />,
            sx: { color: 'red' },
            onClick: () => handleDeleteClick(row),
          },
        ].filter(Boolean))}
        noDataMessage="No Employee Found"
        rows={admin.data}
        total={admin.total}
        loading={loading}
        onPaginate={(newPage: number, newRowsPerPage: number) => {
          loadData(newRowsPerPage, newPage * newRowsPerPage);
        }}
      />
      <EmployeeAddForm
        open={quickAdd.value}
        onSubmit={() => {
          loadData(admin.limit, admin.skip);
        }}
        onClose={quickAdd.onFalse}
      />
      <EmployeeAddForm
        data={editingUser || undefined}
        open={!!editingUser}
        onSubmit={() => {
          loadData(admin.limit, admin.skip);
        }}
        onClose={() => {
          setEditingUser(null);
        }}
      />

      <ResetPasswordForm
        open={isResetPasswordOpen}
        onClose={() => setIsResetPasswordOpen(false)}
        onSubmit={() => {
          setIsResetPasswordOpen(false);
        }}
        data={selectedAdmin}
      />
    </Box>
  );
}
