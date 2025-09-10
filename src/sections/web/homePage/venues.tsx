import { Box, Button, Card, Typography } from '@mui/material';
import VenueCard from './venue-card';
import { venueServices } from 'src/request';
import { useEffect, useState } from 'react';

export default function VenueView() {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(8);
    const [loading, setLoading] = useState<boolean>(true);

    const [venueData, setVenueData] = useState({
        data: [],
        limit: 0,
        total: 0,
        skip: 0,
    });

    const loadData = (limit = rowsPerPage, skip = rowsPerPage * page) => {
        setLoading(true);
        const query: any = {
            $limit: limit,
            $skip: skip,
            parent: null
        };

        venueServices
            .find(query)
            .then((res) => setVenueData(res))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadData(rowsPerPage, page * rowsPerPage);
    }, [page, rowsPerPage]);

    return (
        <Card sx={{ borderRadius: 0, overflow: 'hidden', p: 2, boxShadow: 'none' }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="subtitle2" fontWeight={600}>
                    Popular Venues
                </Typography>
                <Button variant="text" sx={{ color: 'error.main', fontWeight: 600 }}>
                    View All
                </Button>
            </Box>

            <Box
                sx={{
                    display: 'flex',
                    overflowX: 'auto',
                    gap: 2,
                    pb: 1,
                    scrollSnapType: 'x mandatory',
                    '&::-webkit-scrollbar': { display: 'none' },
                }}
            >
                {venueData?.data?.map((venue: any, index: number) => (
                    <Box
                        key={venue._id || index}
                        sx={{
                            flex: '0 0 calc(25% - 16px)',
                            scrollSnapAlign: 'start',
                        }}
                    >
                        <VenueCard venue={venue} />
                    </Box>
                ))}
            </Box>
        </Card>
    );
}
