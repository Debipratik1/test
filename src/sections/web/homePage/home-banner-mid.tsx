'use client';

import Image from 'next/image';
import { Box, Card, Typography, Grid, Stack } from '@mui/material';

export function HomeBannerMid() {
  const steps = [
    {
      number: '01',
      title: 'Search a venue, event or city.',
      description:
        'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium.',
    },
    {
      number: '02',
      title: 'Choose from range of venues.',
      description:
        'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium.',
    },
    {
      number: '03',
      title: 'Hand-picked add-on services.',
      description:
        'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium',
    },
  ];

  return (
    <Card
      sx={{
        borderRadius: 0,
        overflow: 'hidden',
        mb: 4,
        boxShadow: 'none',
        position: 'relative',
        width: '100%',
        height: { xs: 400, sm: 280, md: 252 },
      }}
    >
      <Image
        src="/assets/background/home-banner-2.png"
        alt="Home Banner"
        fill
        style={{ objectFit: 'cover' }}
      />
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          color: 'white',
          zIndex: 1,
          px: { xs: 2, md: 4 },
          py: 4,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Grid container spacing={4} alignItems="center">
          <Grid item xs={12} md={3}>
            <Box sx={{ pr: { md: 4 } }}>
              <Typography sx={{ fontWeight: 'bold', fontSize: '18px' }}>
                Take a sneak peek of how we plan events for you!
              </Typography>
            </Box>
          </Grid>

          {steps.map((step, index) => (
            <Grid item xs={12} md={3} key={index}>
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    border: '1px solid currentColor',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    bgcolor: '#313a78'
                  }}
                >
                  <Typography sx={{ fontWeight: 'bold', fontSize: '14px' }}>
                    {step.number}
                  </Typography>
                </Box>
                <Box>
                  <Typography
                    sx={{
                      mb: 0.5,
                      fontWeight: 'bold',
                      fontSize: '14px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {step.title}
                  </Typography>
                  <Typography sx={{ fontSize: '14px', fontWeight: 500 }}>
                    {step.description}
                  </Typography>
                </Box>

              </Stack>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Card>
  );
}