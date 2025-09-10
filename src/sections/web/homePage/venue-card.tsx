import {
  Box,
  Button,
  Card,
  CardMedia,
  Typography,
  Stack,
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import config from 'src/lib';
import { Iconify } from 'src/components/iconify';

type VenueCardProps = {
  venue: any;
  showViewDetails?: boolean;
};

export default function VenueCard({ venue, showViewDetails = true }: VenueCardProps) {
  const firstImage = venue?.images?.[0]?.image;
  const imageUrl = firstImage ? `${config.cdnUrl}${firstImage}` : 'https://via.placeholder.com/500x300';

  return (
    <Card
      sx={{
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: 0,
        border: '1px solid #E5E5E5',
        width: 320,
        p: 1.5,
      }}
    >
      <Box sx={{ position: 'relative', width: '100%' }}>
        <CardMedia
          component="img"
          image={imageUrl}
          alt={venue?.name || 'Venue Image'}
          sx={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: '8px' }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: 8,
            left: 8,
            background: 'white',
            color: 'black',
            py: 0.5,
            px: 1,
            fontSize: 12,
            fontWeight: 600,
            borderRadius: 12,
            display: 'flex',
            width: '90px',
            height: '26px',
            alignItems: 'center',
            boxShadow: '0px 4px 8px rgba(0,0,0,0.2)',
            minWidth: 50,
          }}
        >
          <StarIcon sx={{ fontSize: 12, color: '#FFD700' }} />
          <Typography variant="caption" fontWeight={600} fontSize={'12px'}>
            4.4
          </Typography>
          <Typography variant="caption" color="text.secondary" fontSize={'12px'}>
            (540)
          </Typography>
        </Box>
      </Box>

      <Box sx={{ pt: 2, px: 0.5 }}>
        <Typography
          variant="h6"
          fontWeight={700}
          sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
        >
          {venue?.name || 'Venue Name'}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            wordBreak: 'break-word',
          }}
        >
          {venue?.state?.name} | {venue?.amenities?.slice(0, 2).map((a) => a.name).join(' | ')}
        </Typography>

        <Typography fontSize={'14px'} fontWeight={600}>
          Starts From ₹{venue?.basePrice}
        </Typography>

        <Stack direction="row" spacing={1} flexWrap="wrap" mb={2}>
          <Box display="flex" flexWrap="wrap" gap={1}>
            {venue?.menuPrice && (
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
                <Iconify icon="ri:booklet-line" sx={{ height: 14, color: '#A3A3A3' }} />
                <Box component="span" color="#A3A3A3" mr={0.5}>
                  Menu
                </Box>
                <Typography fontSize={12} fontWeight={500}>
                  ₹{venue.menuPrice}
                </Typography>
              </Box>
            )}

            {venue?.rooms && (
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
                <Iconify icon="ri:hotel-bed-line" sx={{ height: 14, color: '#A3A3A3' }} />
                <Box component="span" color="#A3A3A3" mr={0.5}>
                  Rooms
                </Box>
                <Typography fontSize={12} fontWeight={500}>
                  {venue.rooms}
                </Typography>
              </Box>
            )}

            {venue?.seating && (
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
                <Iconify icon="ri:armchair-line" sx={{ height: 14, color: '#A3A3A3' }} />
                <Box component="span" color="#A3A3A3" mr={0.5}>
                  Seating
                </Box>
                <Typography fontSize={12} fontWeight={500}>
                  {venue.seating}
                </Typography>
              </Box>
            )}
          </Box>
        </Stack>

        {showViewDetails && (
          <Stack direction="row" spacing={2}>
            <Button fullWidth variant="outlined" sx={{ fontSize: '16px' }}>
              View details
            </Button>
          </Stack>
        )}
      </Box>
    </Card>
  );
}
