'use client';

import { useState, useEffect } from 'react';
import { useConfirm } from 'material-ui-confirm';

import { Box, Grid, Stack, Button, TextField } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useHandleError from 'src/hooks/useHandleError';

import config from 'src/lib';
import { addOnsService, decorService, menuItemService } from 'src/request';
import { useUser } from 'src/contexts/user-context';

import { Label } from 'src/components/label';
import { useTable } from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import DataTable from 'src/components/table/data-table';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';
import type { Admin } from './admin';
import DecorAddForm from './decors-add-form';
import MediaViewerDialog from './decor-image';



interface AdminRes {
  data: Admin[];
  limit: number;
  total: number;
  skip: number;
}


export function DecorView() {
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

  const [mediaDialogOpen, setMediaDialogOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<string[]>([]);

  const handleViewMedia = (media: string[]) => {
    if (!media?.length) {
      enqueueSnackbar('No media available', { variant: 'info' });
      return;
    }
    setSelectedMedia(media);
    setMediaDialogOpen(true);
  };
  const vendorId = user?.vendor?._id;

  const loadData = (limit = rowsPerPage, skip = rowsPerPage * page) => {
    if (!vendorId) return;
    setLoading(true);

    const query: any = {
      $limit: limit,
      $skip: skip,
      $sort: { createdAt: -1 },
      vendor: vendorId,
      $populate: ["eventCategories",]
    };
    if (searchText.trim()) {
      query.$or = [
        { name: { $regex: searchText.trim(), $options: 'i' } },
      ];
    }

    decorService.find(query)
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
    loadData();
  }, [vendorId, page, rowsPerPage, searchText]);


  const handleDeleteClick = async (row) => {
    try {
      await confirm({
        title: 'Confirm Deletion',
        description: `Are you sure you want to delete this decor ?`,
        confirmationText: 'Delete',
        confirmationButtonProps: {
          style: { backgroundColor: 'red', color: 'white' },
        },
        cancellationText: 'Cancel',
      });

      await decorService.delete(row._id);
      enqueueSnackbar('Decor deleted successfully', { variant: 'success' });
      loadData();
    } catch (error) {
      if (error) handleError()(error);
    }
  };

  return (
    <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
      <CustomBreadcrumbs
        heading="Decors"
        links={[{ name: 'Dashboard', href: '/manage/dashboard' }, { name: 'Decors' }]}
        action={
          <Button variant="contained" startIcon={<Iconify icon="mingcute:add-line" />} color="primary"
            onClick={quickAdd.onTrue}>
            Add Decors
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
              label="Search decors by Name"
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
            key: 'thumbnail',
            label: 'Thumbnail',
            renderCell: (row) =>
              row?.thumbnail ? (
                <Box
                  sx={{
                    width: 70,
                    height: 70,
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '2px solid #ccc',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Box
                    component="img"
                    src={`${config?.cdnUrl}${row.thumbnail}`}
                    alt="thumbnail"
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </Box>
              ) : (
                <Box
                  sx={{
                    width: 70,
                    height: 70,
                    borderRadius: '50%',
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
            key: 'name',
            label: 'Name',
          },
          {
            key: 'price',
            label: 'Price',
          },
          {
            key: 'description',
            label: 'Description',
          },
          {
            key: 'eventCategories',
            label: 'Event Categories',
            renderCell: (row) =>
              row?.eventCategories?.length > 0 ? (
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  {row.eventCategories.map((cat: any) => (
                    <Label key={cat._id} variant="soft" color="info">
                      {cat.name}
                    </Label>
                  ))}
                </Stack>
              ) : (
                <Label variant="soft" color="default">
                  ------
                </Label>
              ),
          },
           {
            key: 'beforeImage',
            label: 'Before',
            renderCell: (row) =>
              row?.thumbnail ? (
                <Box
                  sx={{
                    width: 150,
                    height: 150,
                    borderRadius: 1,
                    overflow: 'hidden',
                    border: '2px solid #ccc',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Box
                    component="img"
                    src={`${config?.cdnUrl}${row.beforeImage}`}
                    alt="thumbnail"
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </Box>
              ) : (
                <Box
                  sx={{
                    width: 150,
                    height: 150,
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
          },  {
            key: 'afterImage',
            label: 'After Image',
            renderCell: (row) =>
              row?.thumbnail ? (
                <Box
                  sx={{
                    width: 150,
                    height: 150,
                    borderRadius: 1,
                    overflow: 'hidden',
                    border: '2px solid #ccc',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Box
                    component="img"
                    src={`${config?.cdnUrl}${row.afterImage}`}
                    alt="thumbnail"
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </Box>
              ) : (
                <Box
                  sx={{
                    width: 150,
                    height: 150,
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
        noDataMessage="No Decor found"
        rows={admin.data}
        total={admin.total}
        loading={loading}
        onPaginate={(newPage: number, newRowsPerPage: number) => {
          loadData(newRowsPerPage, newPage * newRowsPerPage);
        }}
      />
      <DecorAddForm
        open={quickAdd.value}
        onSubmit={() => {
          loadData(admin.limit, admin.skip);
        }}
        onClose={quickAdd.onFalse}
      />
      <DecorAddForm
        data={editingUser || undefined}
        open={!!editingUser}
        onSubmit={() => {
          loadData(admin.limit, admin.skip);
        }}
        onClose={() => {
          setEditingUser(null);
        }}
      />

      <MediaViewerDialog
        open={mediaDialogOpen}
        onClose={() => setMediaDialogOpen(false)}
        images={selectedMedia}
      />

    </Box>


  );
}
