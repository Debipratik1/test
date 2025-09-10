'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useConfirm } from 'material-ui-confirm';

import {
    Box,
    Card,
    Grid,
    Menu,
    Button,
    Skeleton,
    MenuItem,
    Typography,
    IconButton,
    CardContent,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';

import { ratingServices, venueServices } from 'src/request';
import { useUser } from 'src/contexts/user-context';

import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';

import VenueCard from './venue-card';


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
}

export function VenueView() {
    const [loading, setLoading] = useState<boolean>(true);
    const handleError = useHandleError();
    const { enqueueSnackbar } = useSnackbar();
    const confirm = useConfirm();
    const [venueData, setVenueData] = useState({
        data: [],
        limit: 0,
        total: 0,
        skip: 0,
    });
    const [menuVenue, setMenuVenue] = useState<Venue | null>(null);
    const router = useRouter();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
    const { user } = useUser();
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(8);
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
    const [sortField, setSortField] = useState<'name' | 'createdAt'>('createdAt');
    const [sortOrder, setSortOrder] = useState<1 | -1>(-1);
    const [sortLabel, setSortLabel] = useState('');
    const [ratings, setRatings] = useState();

    const loadData = (
        limit = rowsPerPage,
        skip = rowsPerPage * page,
        search = '',
        sortFieldParam = sortField,
        sortOrderParam = sortOrder
    ) => {
        if (!user) return;
        setLoading(true);

        const query: any = {
            $limit: limit,
            $skip: skip,
            $getCount: true,
            parent: null,
            vendor: user?.vendor?._id,
            $sort: { [sortFieldParam]: sortOrderParam },
        };

        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        venueServices
            .find(query)
            .then((res) => setVenueData(res))
            .catch((error) => handleError()(error))
            .finally(() => setLoading(false));
    };


    useEffect(() => {
        if (user) {
            loadData(rowsPerPage, page * rowsPerPage, debouncedSearch);
        }
    }, [user, page, rowsPerPage, debouncedSearch]);

    useEffect(() => {
        setPage(0);
    }, [searchQuery]);

    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedSearch(searchQuery);
        }, 300);

        return () => clearTimeout(timeout);
    }, [searchQuery]);



    const handleDelete = async (id: string) => {
        try {
            await confirm({
                title: 'Confirm Deletion',
                description: 'This action will permanently delete the venue.',
                confirmationText: 'Delete',
                confirmationButtonProps: {
                    style: { backgroundColor: 'red', color: 'white' },
                },
                cancellationText: 'Cancel',
            });

            await venueServices.delete(id);
            enqueueSnackbar('Venue deleted successfully', { variant: 'success' });
            loadData();
        } catch (error) {
            if (error) handleError()(error);
        }
    };

    return (
        <Box sx={{ mx: 5, mb: 15 }}>
            <Box sx={{ mb: 3 }}>
                <Grid container spacing={2}>
                    <Grid item xs={12} md={8}>
                        <Typography variant="h4" fontWeight={700}>
                            Manage Your Venues
                        </Typography>
                        <Typography
                            variant="body1"
                            color="grey"
                            mt={1}
                            maxWidth={650}
                            textAlign="left"
                        >
                            Elevate your event planning experience with our comprehensive event
                            management dashboard, delivering real-time insights to streamline
                            operations.
                        </Typography>
                    </Grid>

                    <Grid
                        item
                        xs={12}
                        md={4}
                        display="flex"
                        flexDirection={{ xs: 'column', md: 'row' }}
                        justifyContent={{ md: 'flex-end' }}
                        alignItems={{ xs: 'flex-start', md: 'center' }}
                        gap={2}
                    >
                        <Box display="flex" alignItems="center" gap={0.5}>
                            <Typography
                                fontSize="13px"
                                color="grey"
                                onClick={(e) => setAnchorEl(e.currentTarget)}
                                sx={{ cursor: 'pointer' }}
                            >
                                Sort{sortLabel ? ` - (${sortLabel})` : ''}
                            </Typography>
                            <Iconify
                                icon="ri:sort-desc"
                                onClick={(e) => setAnchorEl(e.currentTarget)}
                                style={{ cursor: 'pointer', fontSize: 20 }}
                            />
                            <Menu
                                anchorEl={anchorEl}
                                open={Boolean(anchorEl)}
                                onClose={() => setAnchorEl(null)}
                            >
                                <MenuItem
                                    onClick={() => {
                                        setSortField('createdAt');
                                        setSortOrder(-1);
                                        setSortLabel('Newest First');
                                        setAnchorEl(null);
                                        loadData(rowsPerPage, 0, searchQuery, 'createdAt', -1);
                                    }}
                                >
                                    Created (Newest First)
                                </MenuItem>
                                <MenuItem
                                    onClick={() => {
                                        setSortField('createdAt');
                                        setSortOrder(1);
                                        setSortLabel('Oldest First');
                                        setAnchorEl(null);
                                        loadData(rowsPerPage, 0, searchQuery, 'createdAt', 1);
                                    }}
                                >
                                    Created (Oldest First)
                                </MenuItem>
                            </Menu>
                        </Box>

                        <Box display="flex" alignItems="center" gap={0.5}>
                            <Typography fontSize="13px" color="grey">
                                Filter
                            </Typography>
                            <Iconify icon="solar:sort-linear" color="grey" />
                        </Box>

                        <Button
                            variant="contained"
                            startIcon={<Iconify icon="mingcute:add-line" />}
                            color="primary"
                            onClick={() => router.push('/manage/venue/add-venue')}
                        >
                            Add Venue
                        </Button>
                    </Grid>
                </Grid>
            </Box>
            <Grid container spacing={3}>
                {loading ? (
                    Array.from({ length: 8 }).map((_, i) => (
                        <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
                            <Card sx={{ borderRadius: 3 }}>
                                <Skeleton variant="rectangular" height={160} />
                                <CardContent>
                                    <Skeleton width="60%" />
                                    <Skeleton width="80%" />
                                </CardContent>
                            </Card>
                        </Grid>
                    ))
                ) : venueData?.data?.length === 0 ? (
                    <Grid item xs={12}>
                        <Box
                            sx={{
                                textAlign: 'center',
                                py: 8,
                                width: '100%',
                                justifyContent: 'center',
                                alignItems: 'center'
                            }}
                        >
                            <Box
                                component="img"
                                src="/assets/illustrations/blank_screen.png"
                                alt="No Venues"
                                sx={{ width: 200, mx: 'auto', mb: 3 }}
                            />
                            <Typography variant="h6" gutterBottom>
                                No Venues Found
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                You haven’t added any venues yet. Start by creating a new one.
                            </Typography>
                        </Box>
                    </Grid>
                ) : (
                    venueData.data.map((venue) => (
                        <Grid item xs={12} sm={6} md={4} lg={3} key={venue._id}>
                            <VenueCard
                                venue={venue}
                                onDelete={handleDelete}
                                onView={() => router.push(`/manage/venue/${venue?._id}`)}
                                cardOnClick={() => router.push(`/manage/venue/${venue?._id}`)}
                                onEdit={() => router.push(`/manage/venue/${venue?._id}/edit-venue`)}
                                onAddSubVenue={(id) => router.push(`/manage/venue/add-venue`)}
                                onViewSubVenue={() => router.push(`/manage/venue/${venue?._id}`)}
                            />
                        </Grid>
                    ))
                )}
            </Grid>
        </Box>
    );
}
