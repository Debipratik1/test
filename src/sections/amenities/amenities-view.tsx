'use client';

import { useState, useEffect } from 'react';
import { useConfirm } from 'material-ui-confirm';

import { Box, Grid, Stack, Button, TextField } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useHandleError from 'src/hooks/useHandleError';

import config from 'src/lib';
import { amenitiesService } from 'src/request';

import { Label } from 'src/components/label';
import { useTable } from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import DataTable from 'src/components/table/data-table';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';

import StateAddForm from './amenities-add-form';
// import EmployeeAddForm from './admin-add-form';

import type { Admin } from './admin';



interface AdminRes {
  data: Admin[];
  limit: number;
  total: number;
  skip: number;
}


export function AmenitiesView() {
  const quickAdd = useBoolean();
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();
  const confirm = useConfirm();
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
    $limit: limit,
    $skip: skip,
    $sort: { createdAt: -1 },
  };

  if (searchText.trim()) {
    query.$or = [
      { name: { $regex: searchText.trim(), $options: 'i' } },
    ];
  }

  amenitiesService.find(query)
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
  const debounce = setTimeout(() => {
    loadData();
  }, 300);

  return () => clearTimeout(debounce);
}, [page, rowsPerPage, searchText]);


  const handleDeleteClick = async (row) => {
    try {
      await confirm({
        title: 'Confirm Deletion',
        description: `Are you sure you want to delete this Amenities ?`,
        confirmationText: 'Delete',
        confirmationButtonProps: {
          style: { backgroundColor: 'red', color: 'white' },
        },
        cancellationText: 'Cancel',
      });

      await amenitiesService.delete(row._id);
      enqueueSnackbar('Amenities deleted successfully', { variant: 'success' });
      loadData();
    } catch (error) {
      if (error) handleError()(error);
    }
  };

  return (
    <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
      <CustomBreadcrumbs
        heading="Amenities List"
        links={[{ name: 'Dashboard', href: '/dashboard' }, { name: 'Amenities' }]}
        action={
          <Button variant="contained" startIcon={<Iconify icon="mingcute:add-line" />} color="primary"
            onClick={quickAdd.onTrue}>
            Add Amenities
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
              placeholder="Enter name"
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
          },
          {
            key: 'logo',
            label: 'Image',
            renderCell: (row) =>
              row?.logo ? (
                <Box
                  component="img"
                  src={`${config?.cdnUrl}${row.logo}`}
                  alt="Image"
                  sx={{
                    width: 100,
                    height: 100,
                    borderRadius: 1,
                    objectFit: 'cover',
                    border: '1px solid #ccc',
                  }}
                />
              ) : (
                <Box
                  sx={{
                    width: 100,
                    height: 100,
                    borderRadius: 1,
                    border: '1px dashed #ccc',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    color: 'text.secondary',
                    fontStyle: 'italic',
                  }}
                >
                  Not Available
                </Box>
              ),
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
        noDataMessage="No Amenity found"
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
