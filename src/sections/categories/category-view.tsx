'use client';

import { useState, useEffect } from 'react';
import { useConfirm } from 'material-ui-confirm';

import { Box, Tab, Tabs, Button } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useHandleError from 'src/hooks/useHandleError';

import config from 'src/lib';
import { categoryService, eventCategoryService, venueCategoryService } from 'src/request';

import { useTable } from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import DataTable from 'src/components/table/data-table';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';

import CategoryAddForm from './category-add-form';


interface Admin {
  _id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  phone?: string;
  email: string;
  gender?: string;
  role: number;
  disabled: boolean;
}

interface AdminRes {
  data: Admin[];
  limit: number;
  total: number;
  skip: number;
}

export function CategoryView() {
  const [tabIndex, setTabIndex] = useState(0);
  const quickAdd = useBoolean();
  const [editingUser, setEditingUser] = useState<Admin | null>(null);
  const [admin, setAdmin] = useState<AdminRes>({ data: [], limit: 0, total: 0, skip: 0 });
  const [loading, setLoading] = useState<boolean>(true);
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();
  const confirm = useConfirm();
  const { rowsPerPage, page } = useTable();

  const loadData = (limit = rowsPerPage, skip = rowsPerPage * page) => {
    setLoading(true);
    const service =
      tabIndex === 0
        ? categoryService
        : tabIndex === 1
          ? venueCategoryService
          : eventCategoryService;

    service
      .find({
        $limit: limit,
        $skip: skip,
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
  }, [page, rowsPerPage, tabIndex]);


  const handleDelete = async (rowId: string) => {
    try {
      await confirm({
        title: 'Confirm Deletion',
        description: 'Are you sure you want to delete this category?',
        confirmationText: 'Delete',
        confirmationButtonProps: { color: 'error' },
        cancellationText: 'Cancel',
      });

      const service =
        tabIndex === 0
          ? categoryService
          : tabIndex === 1
            ? venueCategoryService
            : eventCategoryService;

      await service.delete(rowId);

      enqueueSnackbar('Category deleted successfully', { variant: 'success' });
      loadData(admin.limit, admin.skip);
    } catch (error) {
      handleError()(error);
    }
  };


  return (
    <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
      <CustomBreadcrumbs
        heading="Categories"
        links={[{ name: 'Dashboard', href: '/dashboard' }, { name: 'Categories' }]}
        action={
          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            color="primary"
            onClick={quickAdd.onTrue}
          >
            Add Category
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Tabs value={tabIndex} onChange={(_, newValue) => setTabIndex(newValue)} sx={{ mb: 3 }}>
        <Tab label="Service Categories" />
        <Tab label="Venue Categories" />
        <Tab label="Event Categories" />
      </Tabs>


      <DataTable
        columns={[
          { key: 'slNo', label: 'Sl. No.', width: 80 },
          {
            key: 'image',
            label: 'Image',
            renderCell: (row) => (
              <Box
                component="img"
                src={`${config?.cdnUrl}${row?.image}`}
                alt="Image"
                sx={{
                  width: 100,
                  height: 100,
                  borderRadius: 1,
                  objectFit: 'cover',
                  border: '1px solid #ccc',
                }}
              />
            ),
          },
          {
            key: 'name',
            label: 'Name',
          },
          { key: 'slug', label: 'Slug' },
          {
            key: 'description',
            label: 'Description',
            renderCell: (row) => row.description?.trim() ? row.description : 'Not Available',
          }


        ]}
        actions={row => [
          {
            label: 'Edit',
            icon: <Iconify icon="solar:pen-bold" />,
            onClick: () => setEditingUser(row),
          },
          {
            label: 'Delete',
            icon: <Iconify icon="solar:trash-bin-trash-bold" />,
            sx: { color: 'red' },
            onClick: () => handleDelete(row._id),
          },
        ]}
        rows={admin.data}
        total={admin.total}
        loading={loading}
        onPaginate={(newPage, newRowsPerPage) => {
          loadData(newRowsPerPage, newPage * newRowsPerPage);
        }}
        noDataMessage="No Categories Found"
      />

      <CategoryAddForm
        open={quickAdd.value}
        onClose={quickAdd.onFalse}
        onSubmit={() => loadData(admin.limit, admin.skip)}
      />
      <CategoryAddForm
        open={!!editingUser}
        onClose={() => setEditingUser(null)}
        onSubmit={() => loadData(admin.limit, admin.skip)}
        data={editingUser || undefined}
      />
    </Box>
  );
}
