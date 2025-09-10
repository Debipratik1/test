import { Box, Card, Typography, Button } from '@mui/material';
import config from 'src/lib';

export function AddOnView({ addOns }: { addOns: any[] }) {
  if (!addOns.length) return null;

  return (
    <Box sx={{ py: 3 }}>
      <Card sx={{ px: 3, py: 2, borderRadius: 0, boxShadow: 'none' }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="subtitle2" fontWeight={600}>
            Popular Add-On Services
          </Typography>
          <Button variant="text" sx={{ color: 'error.main', fontWeight: 600 }}>
            View All
          </Button>
        </Box>
        <Box
          sx={{
            display: 'flex',
            overflowX: 'auto',
            gap: 3,
            pb: 1,
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          {addOns.map((item, idx) => (
            <Box
              key={item._id || idx}
              textAlign="center"
              flexShrink={0}
              sx={{
                cursor: 'pointer',
                '&:hover img': {
                  transform: 'scale(1.05)',
                  transition: 'transform 0.3s ease-in-out',
                },
              }}
            >
              <Box
                component="img"
                src={`${config?.cdnUrl}${item.image}`}
                alt={item.name}
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  mx: 'auto',
                  display: 'block',
                }}
              />

              <Typography
                fontSize="14px"
                fontWeight={500}
                mt={1}
                sx={{
                  maxWidth: 90,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  mx: 'auto',
                }}
              >
                {item.name}
              </Typography>
            </Box>
          ))}
        </Box>
      </Card>
    </Box>
  );
}
