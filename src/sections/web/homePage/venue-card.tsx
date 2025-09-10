import {
    Box,
    Button,
    Card,
    CardContent,
    CardMedia,
    Typography,
    Chip,
    Stack,
    Divider,
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import HotelIcon from '@mui/icons-material/Hotel';
import EventSeatIcon from '@mui/icons-material/EventSeat';
import config from 'src/lib';
import { Iconify } from 'src/components/iconify';

type VenueCardProps = {
    venue: any;
};

export default function VenueCard({ venue }: VenueCardProps) {
    const imageUrl = venue?.images?.[0]
        ? `${config?.cdnUrl}${venue.images[0]}`
        : 'https://via.placeholder.com/500x300';

    return (
        <Card sx={{
            borderRadius: "12px", overflow: 'hidden', boxShadow: 0, border: '1px solid',
            borderColor: '#E5E5E5', width: '320px', p: 1.5
        }}>
            <Box sx={{ position: 'relative', width: '100%' }}>
                <CardMedia
                    component="img"
                    image={imageUrl}
                    alt={venue.name}
                    sx={{
                        width: '100%',
                        height: 160,
                        objectFit: 'cover',
                        borderRadius: "8px",
                    }}
                />
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        background: 'linear-gradient(to bottom,#FFB74D, #F68500)',
                        color: 'white',
                        py: 0.5,
                        px: 1.5,
                        fontSize: 14,
                        fontWeight: 600,
                        borderBottomLeftRadius: 8,
                        borderBottomRightRadius: 8,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        boxShadow: '0px 8px 12px 2px rgba(255, 255, 255, 0.3)',
                    }}
                >
                    ★ Highest rated
                </Box>
            </Box>

            <Box sx={{ pt: 2, px: 0.5 }}>
                <Stack direction="row" alignItems="center" spacing={0.5} mb={1}>
                    <StarIcon sx={{ fontSize: 18, color: 'warning.main' }} />
                    <Typography variant="body2" fontWeight={600}>
                        4.4
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        (540)
                    </Typography>
                </Stack>

                <Typography
                    variant="h6"
                    fontWeight={700}
                    sx={{
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                    }}
                >
                    {venue?.name || 'Venue Name'}
                </Typography>

                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                    }}
                >
                    {venue?.addressLine1}, {venue?.addressLine2}
                </Typography>

                <Typography
                    variant="body2"
                    sx={{
                        mb: 2,
                        textDecoration: 'underline',
                        color: 'text.primary',
                        cursor: 'pointer',
                    }}
                    onClick={() => window.open(venue?.googleMapsLink, '_blank')}
                >
                    View location
                </Typography>

                <Stack direction="row" spacing={1} flexWrap="wrap" mb={2}>
                    <Box display="flex" flexWrap="wrap" gap={1}>
                        <Box
                            display="flex"
                            alignItems="center"
                            px={1}
                            py={0.5}
                            border="1px solid #A3A3A3"
                            borderRadius={2}
                            fontSize={13}
                            fontWeight={500}
                        >
                            <Iconify icon="ri:booklet-line" sx={{ height: 14, color: '#A3A3A3' }}/>
                            <Box component="span" color="#A3A3A3" mr={0.5}>
                                Menu
                            </Box>
                            <Typography fontSize={'12px'} fontWeight={500}>
                               ₹500
                            </Typography>
                        </Box>

                        <Box
                            display="flex"
                            alignItems="center"
                            px={1}
                            py={0.5}
                            border="1px solid #A3A3A3"
                            borderRadius={2}
                            fontSize={13}
                            fontWeight={500}
                        >
                            <Iconify icon="ri:hotel-bed-line" sx={{ height: 14, color: '#A3A3A3' }}/>

                            <Box component="span" color="#A3A3A3" mr={0.5}>
                                Rooms
                            </Box>
                            <Typography fontSize={'12px'} fontWeight={500}>
                                500+
                            </Typography>
                        </Box>

                        <Box
                            display="flex"
                            alignItems="center"
                            px={1}
                            py={0.5}
                            border="1px solid #A3A3A3"
                            borderRadius={2}
                            fontSize={13}
                            fontWeight={500}
                        >
                            <Iconify icon="ri:armchair-line" sx={{ height: 14, color: '#A3A3A3' }}/>

                            <Box component="span" color="#A3A3A3" mr={0.5}>
                                Seating
                            </Box>
                            <Typography fontSize={'12px'} fontWeight={500}>
                                500+
                            </Typography>
                        </Box>
                    </Box>
                </Stack>
                <Divider sx={{ my: 2 }} />

                <Stack direction="row" spacing={2}>
                    <Button fullWidth variant="outlined">
                        Check details
                    </Button>
                    <Button fullWidth variant="contained" color="error">
                        Book now
                    </Button>
                </Stack>
            </Box>
        </Card>
    );
}
