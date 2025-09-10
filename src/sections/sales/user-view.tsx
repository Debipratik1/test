'use client';

import type { ISalesPersons } from 'src/types/sales-persons';

import { useTheme } from '@emotion/react';
import { useState, useEffect } from 'react';
import { enqueueSnackbar } from 'notistack';
import { useConfirm } from 'material-ui-confirm';

import {
  Grid,
  Menu,
  Stack,
  Button,
  MenuItem,
  Container,
  TextField,
  InputAdornment,
} from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useHandleError from 'src/hooks/useHandleError';
import { useSetState } from 'src/hooks/use-set-state';

import { appUserService } from 'src/request';
import { useUser } from 'src/contexts/user-context';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import DataTable from 'src/components/table/data-table';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';

import UserAddForm from './user-add-form';
import ResetPasswordForm from './reset-password-form';

export enum AppUsersRole {
  DEALER_EMP = 811,
}

interface SalesPersonRes {
  data: ISalesPersons[];
  limit: number;
  total: number;
  skip: number;
}

enum UserRole {
  ADMIN = 16383,
  SUPER_ADMIN = 32767,
  EVENT_MANAGER = 4095,
}
const SIZE_MAPPING: Record<string, string> = {
  XS: '34',
  S: '36',
  M: '38',
  L: '40',
  XL: '42',
  XXL: '44',
  XXXL: '46',
};

export function SalesView() {
  const [loading, setLoading] = useState<boolean>(true);
  const handleError = useHandleError();
  const quickAdd = useBoolean();
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<ISalesPersons | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [user, setUser] = useState<SalesPersonRes>({
    data: [],
    limit: 0,
    total: 0,
    skip: 0,
  });
  const [editingUser, setEditingUser] = useState<ISalesPersons | null>(null);
  const { user: currentUser } = useUser();
  const confirm = useConfirm();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const filters = useSetState({
    disabled: undefined,
  });

  const loadData = async () => {
    const sanitizedSearchQuery = searchQuery.trim();
    try {
      setLoading(true);
      const query = {
        $limit: rowsPerPage,
        $skip: currentPage * rowsPerPage,
        $populate: ['employee'],
        $sort: { createdAt: -1 },
        disabled: filters.state.disabled,
      };

      if (sanitizedSearchQuery) {
        query.$or = [
          { firstName: { $regex: sanitizedSearchQuery, $options: 'i' } },
          { lastName: { $regex: sanitizedSearchQuery, $options: 'i' } },
          { email: { $regex: sanitizedSearchQuery, $options: 'i' } },
          { phone: { $regex: sanitizedSearchQuery, $options: 'i' } },
        ];
      }

      const res = await appUserService.find({ ...query });
      setUser(res as unknown as SalesPersonRes);
    } catch (error) {
      handleError()(error);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPasswordClick = (row: SalesPersonRes) => {
    setSelectedUser(row);
    setIsResetPasswordOpen(true);
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
    setCurrentPage(0);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  const handleFilter = (dis: any): void => {
    setCurrentPage(0);
    filters.setState({ disabled: dis });
    setAnchorEl(null);
  };
  const renderFilter = (
    <>
      <Button
        id="basic-button"
        aria-controls={open ? 'basic-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        onClick={handleClick}
        startIcon={<Iconify icon="ic:round-filter-list" />}
      >
        Filter
      </Button>
      <Menu
        id="basic-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'basic-button',
        }}
      >
        <MenuItem onClick={() => handleFilter(undefined)}>All</MenuItem>
        <MenuItem onClick={() => handleFilter(false)}>Active</MenuItem>
        <MenuItem onClick={() => handleFilter(true)}>Disabled</MenuItem>
      </Menu>
    </>
  );

  const handleDisableClick = (row: ISalesPersons) => {
    confirm({
      description: (
        <>
          <span style={{ display: 'flex', alignItems: 'center' }}>
            <Iconify
              icon="mdi:alert-circle-outline"
              color="red"
              width={24}
              height={24}
              style={{ marginRight: '8px' }}
            />
            Are you sure
          </span>
          <br />
          This action will disable the Sales person and remove their access.
        </>
      ),
      confirmationText: 'Yes',
      confirmationButtonProps: { style: { backgroundColor: 'red', color: 'white' } },
      cancellationText: 'Cancel',
    })
      .then(async () => {
        try {
          await appUserService.patch(row._id, { disabled: true });
          enqueueSnackbar('Sales person disabled successfully', { variant: 'success' });
          loadData();
        } catch (error) {
          handleError()(error);
        }
      })
      .catch(() => {});
  };
  const handleEnableClick = (row: ISalesPersons) => {
    confirm({
      title: (
        <span style={{ display: 'flex', alignItems: 'center' }}>
          <Iconify
            icon="mdi:check-circle-outline"
            color="green"
            width={24}
            height={24}
            style={{ marginRight: '8px' }}
          />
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
          await appUserService.patch(row._id, { disabled: false });
          enqueueSnackbar('Sales person enabled successfully', { variant: 'success' });
          loadData();
        } catch (error) {
          handleError()(error);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, [currentPage, rowsPerPage, searchQuery, filters.state.disabled]);

  return (
    <Container sx={{ mt: 3, mb: 15 }}>
      <CustomBreadcrumbs
        heading="Skyeone Employees"
        links={[{ name: 'Dashboard', href: '/dashboard' }, { name: 'Skyeone Employees' }]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />
      <DataTable
        toolbar={
          <Stack
            spacing={2}
            direction="row"
            alignItems="center"
            sx={{ p: 2.5, pr: { xs: 2.5, md: 1 } }}
          >
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={3} sm={5}>
                <TextField
                  type="text"
                  fullWidth
                  placeholder="Search by Name or Email"
                  value={searchQuery}
                  onChange={handleSearch}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Iconify icon="eva:search-fill" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>
            {renderFilter}
          </Stack>
        }
        columns={[
          { key: 'slNo', label: 'Sl. No.', width: 80 },
          {
            key: 'profile',
            label: 'Profile',
            renderCell: (row) => {
              const theme = useTheme();
              const firstLetter = row.firstName ? row.firstName.charAt(0).toUpperCase() : '';

              return (
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: `2px solid ${theme.palette.secondary.main}`,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: row.profile ? 'transparent' : theme.palette.secondary.main,
                    color: row.profile ? 'transparent' : theme.palette.text.primary,
                    fontWeight: 'bold',
                  }}
                >
                  {row.profile ? (
                    <img
                      src={`${process.env.NEXT_PUBLIC_S3_URL}${row.profile}`}
                      alt="Profile"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        fontSize: '16px',
                      }}
                    >
                      {firstLetter}
                    </div>
                  )}
                </div>
              );
            },
          },
          {
            key: 'dvId',
            label: 'DV ID',
            renderCell: (row) => (row.employee ? row.employee.DvId : 'N/A'),
          },
          {
            key: 'name',
            label: 'Name',
            renderCell: (row) => `${row.firstName} ${row.middleName || ''} ${row.lastName}`.trim(),
          },

          { key: 'phone', label: 'Phone' },
          { key: 'email', label: 'Email' },
          {
            key: 'jacketSize',
            label: 'Jacket',
            renderCell: (row) => `${row.jacketSize} (${SIZE_MAPPING[row.jacketSize] || ''})`,
          },
          {
            key: 'tShirtSize',
            label: 'Tshirt',
            renderCell: (row) => `${row.tShirtSize} (${SIZE_MAPPING[row.tShirtSize] || ''})`,
          },
          {
            key: 'disabled',
            label: 'Status',
            renderCell: (row) => (
              <Label variant="soft" color={row.disabled ? 'error' : 'success'}>
                {row.disabled ? 'Disabled' : 'Active'}
              </Label>
            ),
          },
        ]}
        rows={user.data}
        total={user.total}
        loading={loading}
        actions={(row) =>
          [UserRole.ADMIN, UserRole.SUPER_ADMIN].includes(currentUser?.role as UserRole)
            ? [
                {
                  label: 'Reset Password',
                  icon: <Iconify icon="carbon:password" />,
                  onClick: handleResetPasswordClick,
                  sx: { color: 'primary.main' },
                },
                {
                  label: 'Edit',
                  icon: <Iconify icon="eva:edit-2-fill" />,
                  onClick: (row) => {
                    setEditingUser(row);
                    quickAdd.onTrue();
                  },
                },
                row.disabled
                  ? {
                      label: 'Enable',
                      icon: <Iconify icon="material-symbols:enable-rounded" />,
                      sx: { color: 'primary' },
                      onClick: handleEnableClick,
                      disabled: (row: ISalesPersons) => row.role === UserRole.SUPER_ADMIN,
                    }
                  : {
                      label: 'Disable',
                      icon: <Iconify icon="lsicon:disable-outline" />,
                      sx: { color: 'error.main' },
                      onClick: handleDisableClick,
                      disabled: (row: ISalesPersons) => row.role === UserRole.SUPER_ADMIN,
                    },
              ]
            : []
        }
        noDataMessage="No Skyeone Employees Added Yet"
        onPaginate={(page: number, perPage: number) => {
          setCurrentPage(page);
          setRowsPerPage(perPage);
        }}
      />
      <UserAddForm
        open={quickAdd.value}
        onSubmit={() => {
          loadData();
        }}
        data={editingUser}
        onClose={() => {
          quickAdd.onFalse();
          setEditingUser(null);
        }}
      />
      <ResetPasswordForm
        open={isResetPasswordOpen}
        onClose={() => setIsResetPasswordOpen(false)}
        onSubmit={() => {
          setIsResetPasswordOpen(false);
        }}
        data={selectedUser}
      />
    </Container>
  );
}
