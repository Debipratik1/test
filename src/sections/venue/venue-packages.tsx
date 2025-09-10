'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
// import { useConfirm } from 'material-ui-confirm';

import {
  Box,
  Button,
  CircularProgress,
  FormControlLabel,
  Grid,
  Paper,
  Table,
  TableRow,
} from '@mui/material';
import useHandleError from 'src/hooks/useHandleError';
import { packageService } from 'src/request';
import { useUser } from 'src/contexts/user-context';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';
import { TextField } from '@mui/material';
import DataTable from 'src/components/table/data-table';
import { Label } from 'src/components/label';
// import AddPackageDialog from './package-add-dialog';
import { useBoolean } from 'src/hooks/use-boolean';
// import PackageDialog from './package-dialog';
import { Switch } from '@mui/material';
import AddPackageDialog from '../packages/package-add-dialog';
import PackageDialog from '../packages/package-dialog';
import { TableContainer } from '@mui/material';
import { TableHead } from '@mui/material';
import { TableCell } from '@mui/material';
import { TableBody } from '@mui/material';
import { Typography } from '@mui/material';
import { TablePagination } from '@mui/material';
import PackageCard from '../packages/package-card';
import { useConfirm } from 'material-ui-confirm';
import { UserRole } from 'src/constants/UserRole';



export interface Venue {
  _id: string;
  name: string;
  addressLine1: string;
  addressLine2?: string;
  images?: string[];
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
  venue: any
}

export function VenuePackageView(venue) {
  const [loading, setLoading] = useState<boolean>(true);
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();
  const confirm = useConfirm();
  const [packageData, setPackageData] = useState({
    data: [],
    limit: 0,
    total: 0,
    skip: 0,
  });
  const [openDialog, setOpenDialog] = useState(false);
  const router = useRouter();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const { user } = useUser();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchText, setSearchText] = useState('');
  const quickAdd = useBoolean();
  const [editingPackage, setEditingPackage] = useState<any | null>(null);

  const [selectedPackage, setSelectedPackage] = useState<any | null>(null);

  const loadData = (limit = rowsPerPage, skip = rowsPerPage * page) => {
    setLoading(true);

    const query: any = {
      $limit: limit,
      $skip: skip,
      $sort: { createdAt: -1 },
      vendor: user?.vendor?._id,
      $populate: ['decors', 'addOns', 'menu', 'venue'],
    };

    if (venue?.venue?._id) {
      query.venue = venue.venue._id;
    }

    if (searchText.trim()) {
      query.$or = [
        { name: { $regex: searchText.trim(), $options: 'i' } },
      ];
    }

    packageService.find(query)
      .then((res) => {
        setPackageData(res);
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

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
    loadData(rowsPerPage, newPage * rowsPerPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newSize = parseInt(event.target.value, 10);
    setRowsPerPage(newSize);
    setPage(0);
    loadData(newSize, 0);
  };

  const rows = packageData?.data || [];

  // const handleDelete = async (id: string) => {
  //   console.log('Attempting to open confirm dialog');
  //   try {
  //     await confirm({
  //       title: 'Confirm Deletion',
  //       description: 'This action will permanently delete the package.',
  //       confirmationText: 'Delete',
  //       confirmationButtonProps: {
  //         style: { backgroundColor: 'red', color: 'white' },
  //       },
  //       cancellationText: 'Cancel',
  //     });

  //     await packageService.delete(id);
  //     enqueueSnackbar('Package deleted successfully', { variant: 'success' });
  //     loadData();
  //   } catch (error) {
  //     if (error !== 'cancel') {
  //       handleError()(error);
  //     }
  //   }
  // };

  const handleDelete = async (id: string) => {
    try {
      await packageService.delete(id);
      enqueueSnackbar('Deleted successfully', { variant: 'success' });
      loadData();
    } catch (error) {
      enqueueSnackbar(error?.message || 'Failed to delete', { variant: 'error' });
    }
  };




  const handleTogglePublish = async (row: any) => {
    try {
      await confirm({
        title: row.isPublished ? 'Unpublish Package?' : 'Publish Package?',
        description: `Are you sure you want to ${row.isPublished ? 'unpublish' : 'publish'} this package?`,
        confirmationText: 'Yes',
        cancellationText: 'Cancel',
      });

      await packageService.patch(row._id, {
        isPublished: !row.isPublished,
      });

      enqueueSnackbar(`Form ${!row.isPublished ? 'published' : 'unpublished'} successfully`, {
        variant: 'success',
      });

      loadData();
    } catch (error) {
      if (error !== 'cancel') {
        enqueueSnackbar('Something went wrong', { variant: 'error' });
      }
    }
  };


  return (
    <Box sx={{ mx: 5, mb: 15 }}>
      <Box sx={{ my: 3 }}>
        <Box display="flex" alignItems="center" gap={2}>
          <TextField
            fullWidth
            label="Search package by name"
            size='small'
            placeholder="Enter name"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          {user?.role !== UserRole?.SK_ADMIN && user?.role !== UserRole?.SK_EMPLOYEE && (
            <Button
              variant="contained"
              startIcon={<Iconify icon="mingcute:add-line" />}
              color="primary"
              onClick={quickAdd.onTrue}
              sx={{ whiteSpace: 'nowrap', minWidth: 150 }}
            >
              Add Package
            </Button>
          )}

        </Box>
      </Box>


      {loading ? (
        <Box display="flex" justifyContent="center" mt={5}>
          <CircularProgress size={24} />
        </Box>
      ) : rows.length === 0 ? (
        <Box display="flex" justifyContent="center" mt={5}>
          <Typography variant="body2">No Package found</Typography>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {rows.map((row, index) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={row._id}>
              <PackageCard
                row={row}
                onEdit={(data) => setEditingPackage(data)}
                onDelete={() => handleDelete(row._id)}
                onView={(data) => {
                  setSelectedPackage(data);
                  setOpenDialog(true);
                }}
                onTogglePublish={handleTogglePublish}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <TablePagination
        component="div"
        count={packageData?.total || 0}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[8, 15, 25, 50]}
      />
      <AddPackageDialog
        open={quickAdd.value}
        onSubmit={() => {
          loadData(packageData.limit, packageData.skip);
        }}
        onClose={quickAdd.onFalse}
        venue={venue}
      />
      <AddPackageDialog
        data={editingPackage || undefined}
        open={!!editingPackage}
        onSubmit={() => {
          loadData(packageData.limit, packageData.skip);
          setEditingPackage(null);
        }}
        onClose={() => setEditingPackage(null)}
        venue={venue}

      />

      <PackageDialog
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
          setSelectedPackage(null);
        }}
        data={selectedPackage}
      />

    </Box>
  );
}
