'use client';

import { useState, useEffect } from 'react';
import { useConfirm } from 'material-ui-confirm';

import { Box, Grid, Stack, TextField } from '@mui/material';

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
import { UserRole } from '../../constants/UserRole';
import ResetPasswordForm from './reset-password-form';

import type { Admin } from './admin';


interface AdminRes {
  data: Admin[];
  limit: number;
  total: number;
  skip: number;
}


export function UserView() {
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



  const handleDisableClick = (row: Admin) => {
    confirm({
      title: (
        <span style={{ display: 'flex', alignItems: 'center' }}>
          <Iconify icon="mdi:alert-circle-outline" color="red" width={24} height={24}
            style={{ marginRight: '8px' }} />
          Are you sure
        </span>
      ),
      description: 'This action will disable the user and remove their access.',
      confirmationText: 'Yes',
      confirmationButtonProps: { style: { backgroundColor: 'red', color: 'white' } },
      cancellationText: 'Cancel',
    })
      .then(async () => {
        try {
          await userService.patch(row._id, { disabled: true });
          enqueueSnackbar('User disabled successfully', { variant: 'success' });
          loadData(admin.limit, admin.skip);
        } catch (error) {
          handleError()(error);
        }
      })
      .catch(() => {
      });
  };

  const handleEnableClick = (row: Admin) => {
    confirm({
      title: (
        <span style={{ display: 'flex', alignItems: 'center' }}>
          <Iconify icon="mdi:check-circle-outline" color="green" width={24} height={24} style={{ marginRight: '8px' }} />
          Are you sure
        </span>
      ),
      description: 'This action will enable the user and restore their access and permissions.',
      confirmationText: 'Yes',
      confirmationButtonProps: { style: { backgroundColor: 'green', color: 'white' } },
      cancellationText: 'Cancel',
    })
      .then(async () => {
        try {
          await userService.patch(row._id, { disabled: false });
          enqueueSnackbar('User enabled successfully', { variant: 'success' });
          loadData(admin.limit, admin.skip);
        } catch (error) {
          handleError()(error);
        }
      })
      .catch(() => {
      });
  };

  const loadData = (limit = rowsPerPage, skip = rowsPerPage * page) => {
    setLoading(true);

    const query: any = {
      '$limit': limit,
      '$skip': skip,
      $sort: { createdAt: -1 },
      role: UserRole.USER,
    };

    if (searchText.trim()) {
      query.$or = [
        { firstName: { $regex: searchText, $options: 'i' } },
        { lastName: { $regex: searchText, $options: 'i' } },
        
      ];
    }

    userService
      .find(query)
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
    const delayDebounce = setTimeout(() => {
      loadData();
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [page, rowsPerPage, searchText]);



  return (
    <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
      <CustomBreadcrumbs
        heading="User List"
        links={[{ name: 'Dashboard', href: '/dashboard' }, { name: 'Users' }]}
        action={
          <></>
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
            renderCell: (row) => `${row.firstName} ${row.middleName} ${row.lastName}`,
          },
          { key: 'phone', label: 'Phone' },
          { key: 'email', label: 'Email' },
          {
            key: 'gender',
            label: 'Gender',
            renderCell: (row) => {
              let genderText;
              let genderColor;

              if (row.gender === 'male') {
                genderText = 'Male';
                genderColor = 'info';
              } else if (row.gender === 'female') {
                genderText = 'female';
                genderColor = 'error';
              } else if (row.gender === 'other') {
                genderText = 'other';
                genderColor = 'warning';
              } else {
                genderText = 'N/A';
                genderColor = 'default';
              }

              return (
                <span style={{ color: genderColor }}>
                  {genderText}
                </span>
              );
            }
          },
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
          !row.disabled && {
            label: 'Disable',
            icon: <Iconify icon="lsicon:disable-outline" />,
            sx: { color: 'error.main' },
            // onClick: handleDisableClick,
          },
          row.disabled && {
            label: 'Enable',
            icon: <Iconify icon="material-symbols:enable-rounded" />,
            sx: { color: 'primary' },
            onClick: handleEnableClick,
          },
        ].filter(Boolean))}
        noDataMessage="No User Registred"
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
