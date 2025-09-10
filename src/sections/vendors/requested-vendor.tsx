'use client';

import { useState, useEffect } from 'react';
import { useConfirm } from 'material-ui-confirm';

import { Box, Button, MenuItem, Stack } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useHandleError from 'src/hooks/useHandleError';

import { vendorService } from 'src/request';

import { Label } from 'src/components/label';
import { useTable } from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import DataTable from 'src/components/table/data-table';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';

import KycDetailsDialog from './kyc-dialog';
import VendorAddForm from './vendor-add-form';
import ResetPasswordForm from './reset-password-form';
import { TextField } from '@mui/material';

// import EmployeeAddForm from './admin-add-form';
// import ResetPasswordForm from './reset-password-form';

// import type { Admin } from './admin';

// export enum UserRole {
//   ADMIN = 16383,
//   SUPER_ADMIN = 32767,
//   EVENT_MANAGER = 4095,
//   VENDOR = 9191,

// }

interface AdminRes {
  data: Admin[];
  limit: number;
  total: number;
  skip: number;
}


export function RequestedVendorView() {
  const quickAdd = useBoolean();
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();
  const confirm = useConfirm();

  const { rowsPerPage, page } = useTable();
  const [editingUser, setEditingUser] = useState<AdminRes | null>(null);
  const [admin, setAdmin] = useState<AdminRes>({
    data: [],
    limit: 0,
    total: 0,
    skip: 0,
  });
  // const [kycUserId, setKycUserId] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [userSearch, setUserSearch] = useState<Admin | null>(null);

  const [kycUser, setKycUser] = useState<Admin | null>(null);
  const [kycDialogOpen, setKycDialogOpen] = useState(false);

  const handleViewKycClick = (row: Admin) => {
    console.log('🔍 Full Row Object:', row);
    setKycUser(row);
    setKycDialogOpen(true);
  };

  const loadData = (limit = rowsPerPage, skip = rowsPerPage * page) => {
    setLoading(true);

    const query: any = {
      '$limit': limit,
      '$skip': skip,
      $sort: { createdAt: -1 },
      $populate: ['createdBy', 'state', 'city', 'country'],
      kycStatus: 'pending'
    };

    if (searchText.trim()) {
      query.$or = [
        { 'createdBy.firstName': { $regex: searchText, $options: 'i' } },
        { 'createdBy.lastName': { $regex: searchText, $options: 'i' } },
      ];
    }

    if (typeFilter) {
      query.businessType = typeFilter;
    }

    vendorService.find(query)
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
  }, [searchText, page, rowsPerPage,typeFilter]);



  const handleResetPasswordClick = (row: Admin) => {
    setSelectedAdmin(row);
    setIsResetPasswordOpen(true);
  };
  const handleDelete = async (row: Admin) => {
    confirm({
      title: (
        <span style={{ display: 'flex', alignItems: 'center' }}>
          <Iconify icon="mdi:alert-circle-outline" color="red" width={24} height={24} style={{ marginRight: '8px' }} />
          Are you sure?
        </span>
      ),
      description: 'This action will permanently delete the vendor.',
      confirmationText: 'Delete',
      confirmationButtonProps: { style: { backgroundColor: 'red', color: 'white' } },
      cancellationText: 'Cancel',
    })
      .then(async () => {
        try {
          await vendorService.delete(row?._id);
          enqueueSnackbar('Vendor deleted successfully', { variant: 'success' });
          loadData(admin.limit, admin.skip);
        } catch (error) {
          handleError()(error);
        }
      })
      .catch(() => {
      });
  };

  return (
    <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
      <CustomBreadcrumbs
        heading="Requested Vendors"
        links={[{ name: 'Dashboard', href: '/dashboard' }, { name: 'Requested Vendors' }]}
        action={
          // <Button variant="contained" startIcon={<Iconify icon="mingcute:add-line" />} color="primary"
          //   onClick={quickAdd.onTrue}>
          //   Add Vendors
          // </Button>
          <></>
        }
        sx={{
          mb: { xs: 3, md: 5 },
        }}
      />

      {/* ////////////////////////////Will implement after aggregation due to nested inside createdBy////////////////////////////// */}
      <Stack sx={{ mb: 2 }}>
        <TextField
          select
          label="Filter by Type"
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            loadData();
          }}
          sx={{ width: 220 }}
        >
          <MenuItem value="">All</MenuItem>
          <MenuItem value="business">Venue Owner</MenuItem>
          <MenuItem value="personal">Service Provider</MenuItem>
        </TextField>
      </Stack>


      <DataTable
        columns={[
          { key: 'slNo', label: 'Sl. No.', width: 80 },
          {
            key: 'name',
            label: 'Name',
            renderCell: (row) =>
              [row?.createdBy?.firstName, row?.createdBy?.lastName]
                .filter(Boolean)
                .join(' '),
          },
          {
            key: 'phone',
            label: 'Phone',
            renderCell: (row) => row?.createdBy?.phone
          },
          {
            key: 'email',
            label: 'E-Mail',
            renderCell: (row) => row?.createdBy?.email
          },
          {
            key: 'businessType',
            label: 'Type',
            renderCell: (row) => (
              row.businessType === 'business' ? 'Venue Owner' : 'Service Provider'
            ),
          },
          {
            key: 'kycStatus',
            label: 'KYC Status',
            renderCell: (row) => {
              const status = row.kycStatus || 'N/A';
              const capitalizedStatus = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();

              const color =
                status === 'pending'
                  ? 'error'
                  : status === 'approved'
                    ? 'success'
                    : 'info';

              return <Label color={color}>{capitalizedStatus}</Label>;
            },
          },
          {
            key: 'kycDetails',
            label: '',
            renderCell: (row) => (
              <Button
                size="small"
                variant="contained"
                color="primary"
                onClick={() => handleViewKycClick(row)}
              >
                View Details
              </Button>
            ),
          }


        ]}
        // actions={}
        noDataMessage="No Vendor Found"
        rows={admin.data}
        total={admin.total}
        loading={loading}
        onPaginate={(newPage: number, newRowsPerPage: number) => {
          loadData(newRowsPerPage, newPage * newRowsPerPage);
        }}
      />
      <VendorAddForm
        open={quickAdd.value}
        onSubmit={() => {
          loadData(admin.limit, admin.skip);
        }}
        onClose={quickAdd.onFalse}
      />
      <VendorAddForm
        data={editingUser || undefined}
        open={!!editingUser}
        onSubmit={() => {
          loadData(admin.limit, admin.skip);
        }}
        onClose={() => {
          setEditingUser(null);
        }}
      />
      <KycDetailsDialog
        open={kycDialogOpen}
        onClose={() => setKycDialogOpen(false)}
        row={kycUser}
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
