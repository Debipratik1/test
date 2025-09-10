'use client';

import { useState, useEffect } from 'react';
import { useConfirm } from 'material-ui-confirm';

import { Box, Grid, Stack, Button, TextField } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useHandleError from 'src/hooks/useHandleError';

import config from 'src/lib';
import { menuItemService } from 'src/request';
import { useUser } from 'src/contexts/user-context';

import { Label } from 'src/components/label';
import { useTable } from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import DataTable from 'src/components/table/data-table';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';

import MenuItemsAddForm from './menu-items-add-form';
import MenuItem from '@mui/material/MenuItem';

import type { Admin } from './admin';



interface AdminRes {
  data: Admin[];
  limit: number;
  total: number;
  skip: number;
}


export function MenuItemsView() {
  const quickAdd = useBoolean();
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();
  const confirm = useConfirm();
  const [searchText, setSearchText] = useState('');
  const { user } = useUser();
  const { rowsPerPage, page } = useTable();
  const [editingUser, setEditingUser] = useState<AdminRes | null>(null);
  const [admin, setAdmin] = useState<AdminRes>({
    data: [],
    limit: 0,
    total: 0,
    skip: 0,
  });
  const [dietTypeFilter, setDietTypeFilter] = useState('');


  const vendorId = user?.vendor?._id;

  const loadData = (limit = rowsPerPage, skip = rowsPerPage * page) => {
    if (!vendorId) return;
    setLoading(true);

    const query: any = {
      $limit: limit,
      $skip: skip,
      $sort: { createdAt: -1 },
      vendor: vendorId,
      $populate: "eventCategories"
    };
    if (searchText.trim()) {
      query.$or = [
        { name: { $regex: searchText.trim(), $options: 'i' } },
      ];
    }

    if (dietTypeFilter) {
      query.dietType = dietTypeFilter;
    }


    menuItemService.find(query)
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
    if (!vendorId) return;

    const debounce = setTimeout(() => {
      loadData();
    }, 300);

    return () => clearTimeout(debounce);
  }, [vendorId, page, rowsPerPage, searchText, dietTypeFilter]);


  const handleDeleteClick = async (row) => {
    try {
      await confirm({
        title: 'Confirm Deletion',
        description: `Are you sure you want to delete this item ?`,
        confirmationText: 'Delete',
        confirmationButtonProps: {
          style: { backgroundColor: 'red', color: 'white' },
        },
        cancellationText: 'Cancel',
      });

      await menuItemService.delete(row._id);
      enqueueSnackbar('Item deleted successfully', { variant: 'success' });
      loadData();
    } catch (error) {
      if (error) handleError()(error);
    }
  };

  return (
    <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
      <CustomBreadcrumbs
        heading="Menu Items"
        links={[{ name: 'Dashboard', href: '/dashboard' }, { name: 'Menu Items' }]}
        action={
          <Button variant="contained" startIcon={<Iconify icon="mingcute:add-line" />} color="primary"
            onClick={quickAdd.onTrue}>
            Add Item
          </Button>
        }
        sx={{
          mb: { xs: 3, md: 5 },
        }}
      />
      <Stack sx={{ mb: 2 }}>
        <Grid container spacing={2}>
          <Grid item md={3}>
            <TextField
              fullWidth
              label="Search item by Name"
              placeholder="Enter name"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </Grid>

          <Grid item md={3}>
            <TextField
              fullWidth
              select
              label="Filter by Diet Type"
              value={dietTypeFilter}
              onChange={(e) => setDietTypeFilter(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="VEG">Veg</MenuItem>
              <MenuItem value="NON_VEG">Non-Veg</MenuItem>
            </TextField>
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
            key: 'image',
            label: 'Image',
            renderCell: (row) =>
              row?.image ? (
                <Box
                  component="img"
                  src={`${config?.cdnUrl}${row.image}`}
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
            key: 'price',
            label: 'Price',
          },
          {
            key: 'dietType',
            label: 'Diet Type',
            renderCell: (row) => (
              <Label
                variant="soft"
                color={row.dietType === 'VEG' ? 'success' : 'error'}
              >
                {row.dietType === 'VEG' ? 'Veg' : 'Non-Veg'}
              </Label>
            ),
          },
          {
            key: 'description',
            label: 'Description',
          },
          // {
          //   key: 'eventCategories',
          //   label: 'Event Categories',
          //   renderCell: (row) =>
          //     row?.eventCategories?.length > 0 ? (
          //       <Stack direction="row" spacing={1} flexWrap="wrap">
          //         {row.eventCategories.map((cat:any) => (
          //           <Label key={cat._id} variant="soft" color="info">
          //             {cat.name}
          //           </Label>
          //         ))}
          //       </Stack>
          //     ) : (
          //       <Label variant="soft" color="default">
          //         ------
          //       </Label>
          //     ),
          // },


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
        noDataMessage="No Item found"
        rows={admin.data}
        total={admin.total}
        loading={loading}
        onPaginate={(newPage: number, newRowsPerPage: number) => {
          loadData(newRowsPerPage, newPage * newRowsPerPage);
        }}
      />
      <MenuItemsAddForm
        open={quickAdd.value}
        onSubmit={() => {
          loadData(admin.limit, admin.skip);
        }}
        onClose={quickAdd.onFalse}
      />
      <MenuItemsAddForm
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
