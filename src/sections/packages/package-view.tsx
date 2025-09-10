'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useConfirm } from 'material-ui-confirm';
import {
    Box,
    Button,
    FormControlLabel,
    Grid,
    Typography,
    TextField,
    Switch,
    Pagination,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';
import { packageService } from 'src/request';
import { useUser } from 'src/contexts/user-context';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';
import DataTable from 'src/components/table/data-table';
import AddPackageDialog from './package-add-dialog';
import { useBoolean } from 'src/hooks/use-boolean';
import PackageDialog from './package-dialog';
import PackageCard from './package-card';

export function PackageView() {
    const [loading, setLoading] = useState(true);
    const [packageData, setPackageData] = useState({
        data: [],
        limit: 0,
        total: 0,
        skip: 0,
    });
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(8);
    const [searchText, setSearchText] = useState('');
    const [isCardView, setIsCardView] = useState(true);

    const handleError = useHandleError();
    const { enqueueSnackbar } = useSnackbar();
    const confirm = useConfirm();
    const { user } = useUser();
    const quickAdd = useBoolean();
    const [editingPackage, setEditingPackage] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedPackage, setSelectedPackage] = useState(null);

    const loadData = (limit = rowsPerPage, skip = rowsPerPage * page) => {
        setLoading(true);
        const query = {
            $limit: limit,
            $skip: skip,
            $sort: { createdAt: -1 },
            vendor: user?.vendor?._id,
            $populate: ['decors', 'addOns', 'menu', 'venue'],
        };

        if (searchText.trim()) {
            query.$or = [{ name: { $regex: searchText.trim(), $options: 'i' } }];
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

    const handleDelete = async (id: string) => {
        try {
            await confirm({
                title: 'Confirm Deletion',
                description: 'This action will permanently delete the package.',
                confirmationText: 'Delete',
                confirmationButtonProps: { style: { backgroundColor: 'red', color: 'white' } },
                cancellationText: 'Cancel',
            });

            await packageService.delete(id);
            enqueueSnackbar('Package deleted successfully', { variant: 'success' });
            loadData();
        } catch (error) {
            if (error) handleError()(error);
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

            await packageService.patch(row._id, { isPublished: !row.isPublished });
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

    const handlePageChange = (_: any, value: number) => {
        setPage(value - 1);
    };

    const totalPages = Math.ceil(packageData.total / rowsPerPage);

    return (
        <Box sx={{ mx: 5, mb: 15 }}>
            <Box sx={{ my: 3 }}>
                <CustomBreadcrumbs
                    heading="Manage Your Packages"
                    description="Track and edit packages effortlessly."
                    links={[
                        { name: 'Dashboard', href: '/manage/dashboard' },
                        { name: 'Packages' },
                    ]}
                    action={
                        <Box display="flex" alignItems="center" gap={2}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={isCardView}
                                        onChange={(e) => setIsCardView(e.target.checked)}
                                        color="primary"
                                    />
                                }
                                label={isCardView ? 'Card View' : 'List View'}
                                labelPlacement="end"
                                sx={{ whiteSpace: 'nowrap', minWidth: 110 }}
                            />
                            <TextField
                                fullWidth
                                label="Search package by name"
                                size="small"
                                placeholder="Enter name"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                            />
                            <Button
                                variant="contained"
                                startIcon={<Iconify icon="mingcute:add-line" />}
                                color="primary"
                                onClick={quickAdd.onTrue}
                                sx={{ whiteSpace: 'nowrap', minWidth: 150 }}
                            >
                                Add Package
                            </Button>
                        </Box>
                    }
                    sx={{ mb: { xs: 3, md: 5 } }}
                />
            </Box>

            {isCardView ? (
                <>
                    <Grid container spacing={2}>
                        {packageData.data.length ? (
                            packageData.data.map((row) => (
                                <Grid item xs={12} sm={6} md={4} lg={3} key={row._id}>
                                    <PackageCard
                                        row={row}
                                        onEdit={setEditingPackage}
                                        onDelete={handleDelete}
                                        onView={(data) => {
                                            setSelectedPackage(data);
                                            setOpenDialog(true);
                                        }}
                                        onTogglePublish={handleTogglePublish}
                                    />
                                </Grid>
                            ))
                        ) : (
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                                No Package found
                            </Typography>
                        )}
                    </Grid>
                    {/* {totalPages > 1 && ( */}
                        <Box display="flex" justifyContent="center" mt={4}>
                            <Pagination
                                count={totalPages}
                                page={page + 1}
                                onChange={handlePageChange}
                            />
                        </Box>
                    {/* )} */}
                </>
            ) : (
                <DataTable
                    columns={[
                        { key: 'slNo', label: 'Sl. No.', width: 80 },
                        { key: 'name', label: 'Name' },
                        {
                            key: 'basePrice',
                            label: 'Base Price',
                            renderCell: (row) => `₹${row.basePrice}`,
                        },
                        {
                            key: 'perPlatePrice',
                            label: 'Per Plate Price',
                            renderCell: (row) => `₹${row.perPlatePrice}`,
                        },
                        {
                            key: 'isPublished',
                            label: 'Status',
                            renderCell: (row) => (
                                <FormControlLabel
                                    label={row.isPublished ? 'Published' : 'Draft'}
                                    labelPlacement="end"
                                    control={
                                        <Switch
                                            checked={row.isPublished}
                                            color="success"
                                            size="small"
                                            onChange={() => handleTogglePublish(row)}
                                        />
                                    }
                                />
                            ),
                        },
                        {
                            key: '',
                            label: '',
                            renderCell: (row) => (
                                <Button
                                    variant="contained"
                                    color="primary"
                                    startIcon={<Iconify icon="carbon:view" />}
                                    onClick={() => {
                                        setSelectedPackage(row);
                                        setOpenDialog(true);
                                    }}
                                >
                                    View Info
                                </Button>
                            ),
                        },
                    ]}
                    actions={(row) =>
                        [
                            {
                                label: 'Edit',
                                icon: <Iconify icon="eva:edit-2-fill" />,
                                onClick: () => setEditingPackage(row),
                            },
                            {
                                label: 'Delete',
                                icon: <Iconify icon="mdi:bin" />,
                                sx: { color: 'red' },
                                onClick: () => handleDelete(row?._id),
                            },
                        ].filter(Boolean)
                    }
                    noDataMessage="No Package found"
                    rows={packageData.data}
                    total={packageData.total}
                    loading={loading}
                    onPaginate={(newPage: number, newRowsPerPage: number) => {
                        setPage(Math.floor(newPage / newRowsPerPage));
                        setRowsPerPage(newRowsPerPage);
                    }}
                />
            )}

            <AddPackageDialog
                open={quickAdd.value}
                onSubmit={() => loadData()}
                onClose={quickAdd.onFalse}
            />
            <AddPackageDialog
                data={editingPackage || undefined}
                open={!!editingPackage}
                onSubmit={() => {
                    loadData();
                    setEditingPackage(null);
                }}
                onClose={() => setEditingPackage(null)}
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
