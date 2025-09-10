'use client';

import { useState, useEffect } from 'react';
import { useConfirm } from 'material-ui-confirm';

import { Box, Button } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useHandleError from 'src/hooks/useHandleError';

import config from 'src/lib';
import { bannerServices } from 'src/request';

import { useTable } from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import DataTable from 'src/components/table/data-table';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';

import BannerAddForm from './banner-add-form';

// import EmployeeAddForm from './admin-add-form';
// import ResetPasswordForm from './reset-password-form';

// import type { Admin } from './admin';

export enum UserRole {
    ADMIN = 16383,
    SUPER_ADMIN = 32767,
    EVENT_MANAGER = 4095,
}

interface AdminRes {
    data: Admin[];
    limit: number;
    total: number;
    skip: number;
}


export function BannerView() {
    const quickAdd = useBoolean();
    const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
    const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
    const [loading, setLoading] = useState<boolean>(true);
    const handleError = useHandleError();
    const { enqueueSnackbar } = useSnackbar();
    const confirm = useConfirm();
    console.log(config?.cdnUrl);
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
        bannerServices.find({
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
                description: `Are you sure you want to delete this Banner ?`,
                confirmationText: 'Delete',
                confirmationButtonProps: {
                    style: { backgroundColor: 'red', color: 'white' },
                },
                cancellationText: 'Cancel',
            });

            await bannerServices.delete(row._id);
            enqueueSnackbar('Admin deleted successfully', { variant: 'success' });
            loadData();
        } catch (error) {
            if (error) handleError()(error);
        }
    };

    return (
        <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
            <CustomBreadcrumbs
                heading="Banners"
                links={[{ name: 'Dashboard', href: '/dashboard' }, { name: 'Banners' }]}
                action={
                    <Button variant="contained" startIcon={<Iconify icon="mingcute:add-line" />} color="primary"
                        onClick={quickAdd.onTrue}>
                        Add Banner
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
                    { key: 'description', label: 'Description' },
                    { key: 'path', label: 'Path' },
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
                noDataMessage="No Banner Found"
                rows={admin.data}
                total={admin.total}
                loading={loading}
                onPaginate={(newPage: number, newRowsPerPage: number) => {
                    loadData(newRowsPerPage, newPage * newRowsPerPage);
                }}
            />
            <BannerAddForm
                open={quickAdd.value}
                onSubmit={() => {
                    loadData(admin.limit, admin.skip);
                }}
                onClose={quickAdd.onFalse}
            />
            <BannerAddForm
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
