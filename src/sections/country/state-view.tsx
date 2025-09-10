'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useConfirm } from 'material-ui-confirm';

import { Box, Button } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useHandleError from 'src/hooks/useHandleError';

import { countryService } from 'src/request';

import { Label } from 'src/components/label';
import { useTable } from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import DataTable from 'src/components/table/data-table';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';

import StateAddForm from './state-add-form';
// import EmployeeAddForm from './admin-add-form';

import type { Admin } from './admin';



interface AdminRes {
  data: Admin[];
  limit: number;
  total: number;
  skip: number;
}


export function CountryView() {
  const quickAdd = useBoolean();
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();
  const confirm = useConfirm();
  const router = useRouter();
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
    countryService.find({
      '$limit': limit,
      '$skip': skip,
      $sort: { createdAt: -1 },
    })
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
  }, [page, rowsPerPage]);

  const handleDeleteClick = async (row) => {
    try {
      await confirm({
        title: 'Confirm Deletion',
        description: `Are you sure you want to delete this state ?`,
        confirmationText: 'Delete',
        confirmationButtonProps: {
          style: { backgroundColor: 'red', color: 'white' },
        },
        cancellationText: 'Cancel',
      });

      await countryService.delete(row._id);
      enqueueSnackbar('State deleted successfully', { variant: 'success' });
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
        heading="Country List"
        links={[{ name: 'Dashboard', href: '/dashboard' }, { name: 'Country' }]}
        action={
          <Button variant="contained" startIcon={<Iconify icon="mingcute:add-line" />} color="primary"
            onClick={quickAdd.onTrue}>
            Add Country
          </Button>
        }
        sx={{
          mb: { xs: 3, md: 5 },
        }}
      />
      <DataTable
        columns={[
          { key: 'slNo', label: 'Sl. No.', width: 80 },
          {
            key: 'name',
            label: 'Name',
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
          {
            key: 'viewStates',
            label: 'Actions',
            renderCell: (row) => (
              <Button
                size="small"
                variant="outlined"
                color="primary"
                onClick={() => router.push(`/country/${row._id}`)}
              >
                View States
              </Button>
            ),
          },
        ]}
        actions={row => ([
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
        noDataMessage="No Country added yet"
        rows={admin.data}
        total={admin.total}
        loading={loading}
        onPaginate={(newPage: number, newRowsPerPage: number) => {
          loadData(newRowsPerPage, newPage * newRowsPerPage);
        }}
      />
      <StateAddForm
        open={quickAdd.value}
        onSubmit={() => {
          loadData(admin.limit, admin.skip);
        }}
        onClose={quickAdd.onFalse}
      />
      <StateAddForm
        data={editingUser || undefined}
        open={!!editingUser}
        onSubmit={() => {
          loadData(admin.limit, admin.skip);
        }}
        onClose={() => {
          setEditingUser(null);
        }}
      />
    </Box>
  );
}
