'use client';

import { useState, useEffect } from 'react';
import { useConfirm } from 'material-ui-confirm';

import { Box, Grid, Stack, Button, TextField } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useHandleError from 'src/hooks/useHandleError';

import config from 'src/lib';
import { categoryService } from 'src/request';

import { useTable } from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import DataTable from 'src/components/table/data-table';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';

import CategoryAddForm from './category-add-form';
import { useRouter } from 'next/navigation';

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

export function ServiceCategoryView() {
  const quickAdd = useBoolean();
  const [editingUser, setEditingUser] = useState<Admin | null>(null);
  const [admin, setAdmin] = useState<AdminRes>({ data: [], limit: 0, total: 0, skip: 0 });
  const [loading, setLoading] = useState<boolean>(true);
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();
  const confirm = useConfirm();
  const { rowsPerPage, page } = useTable();
  const [categorySearch, setCategorySearch] = useState('');
const router = useRouter();



  const loadData = (limit = rowsPerPage, skip = rowsPerPage * page) => {
    setLoading(true);

    const query: any = {
      $limit: limit,
      $skip: skip,
      $sort: { createdAt: -1 },
    };

    if (categorySearch.trim()) {
      query.name = { $regex: categorySearch.trim(), $options: 'i' };
    }

    categoryService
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
  }, [page, rowsPerPage, categorySearch]);


  const handleDelete = async (rowId: string) => {
    try {
      await confirm({
        title: 'Confirm Deletion',
        description: 'Are you sure you want to delete this category?',
        confirmationText: 'Delete',
        confirmationButtonProps: { color: 'error' },
        cancellationText: 'Cancel',
      });

      await categoryService.delete(rowId);

      enqueueSnackbar('Category deleted successfully', { variant: 'success' });
      loadData(admin.limit, admin.skip);
    } catch (error) {
      handleError()(error);
    }
  };

  return (
    <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
      <CustomBreadcrumbs
        heading="Service Categories"
        links={[{ name: 'Dashboard', href: '/dashboard' }, { name: 'Service Categories' }]}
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
      <Stack sx={{ mb: 2 }}>
        <Grid container>
          <Grid item md={3}>
            <TextField
              fullWidth
              label="Search by Category Name"
              placeholder="Enter name"
              value={categorySearch}
              onChange={(e) => setCategorySearch(e.target.value)}
            />
          </Grid>
        </Grid>
      </Stack>
      <DataTable
        columns={[
          { key: 'slNo', label: 'Sl. No.', width: 80 },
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
          { key: 'name', label: 'Name' },
          { key: 'slug', label: 'Slug' },
          {
            key: 'description',
            label: 'Description',
            renderCell: (row) => row.description?.trim() || 'Not Available',
          },
          {
            key: 'actions',
            width: 200,
            label: 'Actions',
            renderCell: (row) => (
              <Button variant='contained'  onClick={() => router.push(`/admin/service-categories/${row?._id}`)}>View Form fields</Button>
            )
          }

        ]}
        actions={(row) => [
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
        noDataMessage="No Service Categories Found"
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
