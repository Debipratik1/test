import { Box, Button, Card, Typography } from '@mui/material';
import VenueCard from './venue-card';

export function HighestRatedVenueView({ venues }: { venues: any[] }) {
  if (!venues?.length) return null;

  console.log(venues);

  return (
    <Card sx={{ borderRadius: 0, overflow: 'hidden', p: 2, pb: 2, mb: 4, boxShadow: 'none' }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="subtitle2" fontWeight={600}>
          Highest rated properties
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
        {venues.map((venue, index) => (
          <Box
            key={venue._id || index}
            sx={{
              flex: '0 0 calc(25% - 16px)',
              scrollSnapAlign: 'start',
            }}
          >
            <VenueCard venue={venue} showViewDetails={false} />
          </Box>
        ))}
      </Box>
    </Card>
  );
}
