'use client';

import { Box, Container, IconButton } from '@mui/material';
import { useEffect, useState } from 'react';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { bannerServices } from 'src/request';
import config from 'src/lib';

export function BannerView() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [bannerData, setBannerData] = useState<any[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % bannerData.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [bannerData.length]);

  const loadData = () => {
    setLoading(true);
    bannerServices
      .find()
      .then((res) => {
        setBannerData(res?.data || []);
        setLoading(false);
        console.log('Banner data:', res?.data); 
      })
      .catch(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? bannerData.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === bannerData.length - 1 ? 0 : prev + 1));
  };

  if (loading || bannerData.length === 0) return null;

  const currentBanner = bannerData[currentIndex];
  const imageUrl =
    currentBanner?.image?.startsWith('http')
      ? currentBanner.image
      : `${config?.cdnUrl || ''}${currentBanner?.image || ''}`;

  return (
    <Box sx={{ pt: 2 }}>
      <Container maxWidth="lg" disableGutters>
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            height: 220,
            overflow: 'hidden',
          }}
        >
          <img
            src={imageUrl}
            alt={currentBanner?.banner_title || 'banner'}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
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
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
              },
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
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
              },
            }}
          >
            <ChevronRightIcon sx={{ color: '#A3A3A3', fontSize: 24 }} />
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
