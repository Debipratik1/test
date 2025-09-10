'use client';

import Image from 'next/image';
import { Box, Button, Card, Typography } from '@mui/material';
import VenueCard from './venue-card';

export function HomeBannerBottom() {

  return (
     <Card
      sx={{
        borderRadius: 0,
        overflow: 'hidden',
        mb: 4,
        boxShadow: 'none',
        position: 'relative',
        width: '100%',
        height: 340, 
      }}
    >
      <Image
        src="/assets/background/home-banner-3.webp"
        alt="Home Banner"
        fill
        style={{ objectFit: 'cover' }}
      />
    </Card>
  );
}
