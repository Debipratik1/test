'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useConfirm } from 'material-ui-confirm';

import { Box, Stack, Button, TextField, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useHandleError from 'src/hooks/useHandleError';

import { menuService } from 'src/request';
// import MenuItemsAddForm from './menu-items-add-form';
import { useUser } from 'src/contexts/user-context';

import { Label } from 'src/components/label';
import { useTable } from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import DataTable from 'src/components/table/data-table';

import MenuAddForm from './menu-add-form';

import type { Admin } from './admin';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';



interface AdminRes {
  data: Admin[];
  limit: number;
  total: number;
  skip: number;
}


export function MenuView() {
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
  const router = useRouter();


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

    menuService.find(query)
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
  }, [vendorId, page, rowsPerPage, searchText]);


  const handleDeleteClick = async (row) => {
    try {
      await confirm({
        title: 'Confirm Deletion',
        description: `Are you sure you want to delete this menu ?`,
        confirmationText: 'Delete',
        confirmationButtonProps: {
          style: { backgroundColor: 'red', color: 'white' },
        },
        cancellationText: 'Cancel',
      });

      await menuService.delete(row._id);
      enqueueSnackbar('Menu deleted successfully', { variant: 'success' });
      loadData();
    } catch (error) {
      if (error) handleError()(error);
    }
  };

  return (
    <Box sx={{ mx: 5, mb: 15 }}>
      <Box sx={{ my: 3 }}>
          <CustomBreadcrumbs
            heading="Manage Your Menu"
            description='Design your menu the way you want and add items'
            links={[{ name: 'Dashboard', href: '/dashboard' }, { name: 'Menu Items' }]}
            action={
              <>
                <Box display="flex" alignItems="center" gap={2}>
                  <TextField
                    fullWidth
                    label="Search menu by name"
                    size='small'
                    placeholder="Enter name"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                  />
                  <Button
                    variant="contained"
                    startIcon={<Iconify icon="mingcute:add-line" />}
                    color="primary"
                    onClick={quickAdd.onTrue}
                    sx={{ whiteSpace: 'nowrap', minWidth: 120 }}
                  >
                    Add Menu
                  </Button>
                </Box></>
            }
            sx={{
              mb: { xs: 3, md: 5 },
            }}
          />

      </Box>

      <DataTable
        columns={[
          { key: 'slNo', label: 'Sl. No.', width: 80 },
          {
            key: 'name',
            label: 'Name',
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
          //         {row.eventCategories.map((cat: any) => (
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
          {
            key: '',
            label: '',
            renderCell: (row: any) => (
              <Button variant="contained" color='primary' onClick={() => router.push(`/manage/menu/${row?._id}`)}>
                View Items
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
        noDataMessage="No Menu found"
        rows={admin.data}
        total={admin.total}
        loading={loading}
        onPaginate={(newPage: number, newRowsPerPage: number) => {
          loadData(newRowsPerPage, newPage * newRowsPerPage);
        }}
      />
      <MenuAddForm
        open={quickAdd.value}
        onSubmit={() => {
          loadData(admin.limit, admin.skip);
        }}
        onClose={quickAdd.onFalse}
      />
      <MenuAddForm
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
