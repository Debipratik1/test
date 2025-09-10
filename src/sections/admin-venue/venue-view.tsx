'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useConfirm } from 'material-ui-confirm';

import SearchIcon from '@mui/icons-material/Search';
import { Box , Menu ,
    Card,
    Grid,
    MenuItem,
    Skeleton,
    TextField,
    Typography,
    Pagination,
    IconButton,
    CardContent,
    InputAdornment,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';

import { venueServices } from 'src/request';
import { useUser } from 'src/contexts/user-context';

import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';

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
    const [searchQuery, setSearchQuery] = useState('');
    const [venueData, setVenueData] = useState({
        data: [],
        limit: 0,
        total: 0,
        skip: 0,
    });
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(8);
    const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
    const handleError = useHandleError();
    const { enqueueSnackbar } = useSnackbar();
    const confirm = useConfirm();
    const router = useRouter();
    const { user } = useUser();
    const [sortField, setSortField] = useState<'name' | 'createdAt'>('createdAt');
    const [sortOrder, setSortOrder] = useState<1 | -1>(-1);
    const totalPages = Math.ceil(venueData.total / rowsPerPage);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [sortLabel, setSortLabel] = useState('');

    const loadData = (
        limit: number,
        skip: number,
        search: string,
        sortFieldParam: string = sortField,
        sortOrderParam: number = sortOrder
    ) => {
        if (!user) return;

        setLoading(true);

        const query: any = {
            $limit: limit,
            $skip: skip,
            $getCount: true,
            parent: null,
            $populate: 'vendor',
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

    const filteredVenues = venueData.data;

    return (
        <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
            <CustomBreadcrumbs
                heading="Venue List"
                links={[{ name: 'Dashboard', href: '/dashboard' }, { name: 'Venues' }]}
                sx={{ mb: { xs: 3, md: 5 } }}
            />
            <Box mb={4} display="flex" justifyContent="space-between" alignItems="center">
                <TextField
                    placeholder="Search venues by name"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        ),
                    }}
                    size="small"
                />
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
                                {/* <MenuItem
        onClick={() => {
          setSortField('name');
          setSortOrder(1);
          setSortLabel('Name (A-Z)');
          setAnchorEl(null);
          loadData(rowsPerPage, 0, searchQuery, 'name', 1);
        }}
      >
        Name (A-Z)
      </MenuItem>
      <MenuItem
        onClick={() => {
          setSortField('name');
          setSortOrder(-1);
          setSortLabel('Name (Z-A)');
          setAnchorEl(null);
          loadData(rowsPerPage, 0, searchQuery, 'name', -1);
        }}
      >
        Name (Z-A)
      </MenuItem> */}
                            </Menu>
                        </Box>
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
                ) : filteredVenues.length === 0 ? (
                    <Grid item xs={12}>
                        <Box
                            sx={{
                                textAlign: 'center',
                                py: 8,
                                width: '100%',
                                justifyContent: 'center',
                                alignItems: 'center',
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
                    filteredVenues.map((venue) => (
                        <Grid item xs={12} sm={6} md={4} lg={3} key={venue._id}>
                            <VenueCard
                                venue={venue}
                                onView={() => router.push(`/admin/venues/${venue._id}`)}
                                cardOnClick={() => router.push(`/admin/venues/${venue._id}`)}
                                onEdit={() => router.push(`admin/venues/${venue._id}/edit-venue`)}
                                onAddSubVenue={(id) => router.push(`admin/venues/${id}/sub-venues/add`)}
                                onViewSubVenue={() => router.push(`admin/venues/${venue._id}`)}
                                hideSubVenueButton
                                hideOptionsButton
                                showVendor
                            />
                        </Grid>
                    ))
                )}
            </Grid>
            <Box display="flex" justifyContent="center" mt={4}>
                <Pagination
                    count={totalPages}
                    page={page + 1}
                    onChange={(_, newPage) => setPage(newPage - 1)}
                    color="primary"
                    shape="rounded"
                    size="large"
                    siblingCount={1}
                    boundaryCount={1}
                />
            </Box>
        </Box>
    );
}
