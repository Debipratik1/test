'use client';

import { Box } from '@mui/material';
import { useEffect, useState } from 'react';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import config from 'src/lib';
import { useUser } from 'src/contexts/user-context';
// import { useUser } from 'src/contexts/user-context';

export default function BannerView({ banners }: { banners: any[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [banners.length]);

  const { user } = useUser();
  if (user) {
    console.log('User role:', user.role);
  } else {
    console.log('No user, guest mode');
  }

  const prevSlide = () => setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
  const nextSlide = () => setCurrentIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1));

  const currentBanner = banners[currentIndex];
  const imageUrl = currentBanner?.image?.startsWith('http')
    ? currentBanner.image
    : `${config?.cdnUrl || ''}${currentBanner?.image || ''}`;

  return (
    <Box sx={{ pt: 2 }}>
      <Box sx={{ position: 'relative', width: '100%', height: 220, overflow: 'hidden' }}>
        <img
          src={imageUrl}
          alt={currentBanner?.banner_title || 'banner'}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />

        <Box
          onClick={prevSlide}
          sx={{
            position: 'absolute',
            top: '50%',
            left: 0,
            transform: 'translateY(-50%)',
            height: 60,
            width: 20,
            backgroundColor: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 2,
          }}
        >
          <ChevronLeftIcon sx={{ color: '#A3A3A3', fontSize: 24 }} />
        </Box>

        <Box
          onClick={nextSlide}
          sx={{
            position: 'absolute',
            top: '50%',
            right: 0,
            transform: 'translateY(-50%)',
            height: 60,
            width: 20,
            backgroundColor: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 2,
          }}
        >
          <ChevronRightIcon sx={{ color: '#A3A3A3', fontSize: 24 }} />
        </Box>
      </Box>
    </Box>
  );
}
