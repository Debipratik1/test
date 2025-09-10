'use client';

import { useState, useEffect } from 'react';
import { useConfirm } from 'material-ui-confirm';
import { useRouter } from 'next/navigation';

import {
  Box,
  Grid,
  Stack,
  Button,
  TextField,
  Typography,
  Card,
  CardContent,
  IconButton,
  Chip,
  Pagination,
  Skeleton,
} from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useHandleError from 'src/hooks/useHandleError';

import { addOnsService, formFieldService } from 'src/request';
import { useUser } from 'src/contexts/user-context';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';
import CustomPopover from 'src/components/custom-popover/custom-popover';

import type { Admin } from './admin';
import config from 'src/lib';

interface AdminRes {
  data: Admin[];
  limit: number;
  total: number;
  skip: number;
}

export function AddOnView() {
  const quickAdd = useBoolean();
  const [loading, setLoading] = useState<boolean>(true);
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();
  const confirm = useConfirm();
  const [searchText, setSearchText] = useState('');
  const { user } = useUser();
  const router = useRouter();
  const [formFieldListData, setFormFieldListData] = useState<FormField[]>([]);

  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [selectedRow, setSelectedRow] = useState<Admin | null>(null);

  const [admin, setAdmin] = useState<AdminRes>({
    data: [],
    limit: 0,
    total: 0,
    skip: 0,
  });

  const handlePopoverClose = () => {
    setAnchorEl(null);
    setSelectedRow(null);
  };

  const [page, setPage] = useState(1);
  const pageSize = 8;

  const vendorId = user?.vendor?._id;

  const loadData = () => {
    if (!vendorId) return;
    setLoading(true);

    const query: any = {
      $sort: { createdAt: -1 },
      vendor: vendorId,
      $populate: ['eventCategories', 'serviceType'],
      $enableKeyMapping: true
    };
    if (searchText.trim()) {
      query.$or = [{ name: { $regex: searchText.trim(), $options: 'i' } }];
    }

    addOnsService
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
    if (!vendorId) return;

    const debounce = setTimeout(() => {
      loadData();
    }, 300);

    return () => clearTimeout(debounce);
  }, [vendorId, searchText]);

  const handleDeleteClick = async (row: any) => {
    try {
      await confirm({
        title: 'Confirm Deletion',
        description: `Are you sure you want to delete this service ?`,
        confirmationText: 'Delete',
        confirmationButtonProps: {
          style: { backgroundColor: 'red', color: 'white' },
        },
        cancellationText: 'Cancel',
      });

      await addOnsService.delete(row._id);
      enqueueSnackbar('Service deleted successfully', { variant: 'success' });
      loadData();
    } catch (error) {
      if (error) handleError()(error);
    }
  };

  const startIndex = (page - 1) * pageSize;
  const paginatedData = admin.data.slice(startIndex, startIndex + pageSize);
  const pageCount = Math.ceil(admin.data.length / pageSize);



  return (
    <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
      <CustomBreadcrumbs
        heading="Services"
        links={[
          { name: 'Dashboard', href: '/manage/dashboard' },
          { name: 'Services' },
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            color="primary"
            onClick={() => router.push('/manage/add-ons/add-services')}
          >
            Add Services
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Stack sx={{ mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item md={3} xs={12}>
            <TextField
              fullWidth
              label="Search services by Name"
              placeholder="Enter name"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setPage(1);
              }}
            />
          </Grid>
        </Grid>
      </Stack>

      <Grid container spacing={3}>
        {loading ? (
          Array.from(new Array(8)).map((_, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                sx={{
                  borderRadius: 3,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Skeleton
                  variant="rectangular"
                  height={150}
                  sx={{ borderTopLeftRadius: 12, borderTopRightRadius: 12 }}
                />
                <CardContent sx={{ flexGrow: 1, py: 1, px: 1.5 }}>
                  <Skeleton variant="text" width="80%" height={24} sx={{ mb: 1 }} />
                  <Skeleton variant="text" width="100%" height={18} sx={{ mb: 0.5 }} />
                  <Skeleton variant="text" width="60%" height={18} />
                </CardContent>
              </Card>
            </Grid>
          ))
        ) : paginatedData.length === 0 ? (
          <Grid item xs={12}>
            <Typography variant="body1" color="text.secondary">
              No services found.
            </Typography>
          </Grid>
        ) : (
          paginatedData.map((row) => (
            <Grid item xs={12} sm={6} md={3} key={row._id}>
              <Card
                sx={{
                  borderRadius: 3,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  cursor: 'pointer',
                }}
                onClick={() => router.push(`/manage/add-ons/${row._id}`)}
              >
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedRow(row);
                    setAnchorEl(e.currentTarget);
                  }}
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    bgcolor: 'white',
                    '&:hover': { bgcolor: 'grey.200' },
                    p: 0.5,
                  }}
                >
                  <Iconify icon="eva:more-vertical-fill" width={16} />
                </IconButton>

                {row.images && row.images.length > 0 ? (
                  <Box
                    component="img"
                    src={`${config?.cdnUrl}${row.images[0]}`}
                    alt={row.name}
                    sx={{
                      width: '100%',
                      height: 150,
                      objectFit: 'cover',
                      borderTopLeftRadius: 12,
                      borderTopRightRadius: 12,
                    }}
                  />
                ) : (
                  <Box
                    sx={{
                      width: '100%',
                      height: 150,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: 'grey.100',
                      borderTopLeftRadius: 12,
                      borderTopRightRadius: 12,
                      color: 'text.secondary',
                      fontWeight: 500,
                      fontSize: 12,
                    }}
                  >
                    No Image
                  </Box>
                )}

                <CardContent sx={{ flexGrow: 1, py: 1, px: 1.5 }}>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ mb: 0.5 }}>
                    {row.name}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      mb: 0.5,
                      fontSize: 12,
                    }}
                  >
                    {row.description || 'No description provided'}
                  </Typography>

                  <Typography variant="caption" fontWeight={500} display="block" sx={{ mb: 0.5 }}>
                    Price:{' '}
                    {row?.priceRange?.from != null && row?.priceRange?.to != null
                      ? `₹${row.priceRange.from} - ₹${row.priceRange.to}`
                      : '------'}
                  </Typography>

                  <Typography variant="caption" fontWeight={500} display="block">
                    Type: {row?.serviceType?.name || '------'}
                  </Typography>
                </CardContent>
              </Card>
              <CustomPopover
                open={Boolean(anchorEl) && selectedRow?._id === row._id}
                anchorEl={anchorEl}
                onClose={handlePopoverClose}
                slotProps={{ arrow: { placement: 'top-end' } }}
              >
                <Box onClick={(e) => e.stopPropagation()} sx={{ p: 0.5 }}>
                  <Stack direction="column" spacing={0.25}>
                    <Button
                      variant="text"
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/manage/add-ons/edit-services?id=${row._id}`);
                        handlePopoverClose();
                      }}
                      startIcon={<Iconify icon="jam:pencil-f" />}
                      sx={{ fontSize: 11, minHeight: 30, px: 1 }}
                    >
                      Edit
                    </Button>

                    <Button
                      variant="text"
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteClick(row);
                        handlePopoverClose();
                      }}
                      startIcon={<Iconify icon="eva:trash-2-fill" />}
                      sx={{ color: 'error.main', fontSize: 11, minHeight: 28, px: 1 }}
                    >
                      Delete
                    </Button>
                  </Stack>
                </Box>
              </CustomPopover>
            </Grid>


          ))
        )}
      </Grid>

      <Box mt={4} display="flex" justifyContent="center">
        <Pagination
          count={pageCount}
          page={page}
          onChange={(e, value) => setPage(value)}
          color="primary"
        />
      </Box>
    </Box>
  );
}
