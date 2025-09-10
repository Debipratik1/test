'use client';

import { Avatar, Button } from '@mui/material';
import { Box, Card, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import config from 'src/lib';
import { categoryService } from 'src/request';

export function AddOnView() {
  const [loading, setLoading] = useState<boolean>(true);
  const [serviceCategory, setServiceCategory] = useState<any[]>([]);

  const loadData = () => {
    setLoading(true);
    categoryService
      .find()
      .then((res) => {
        setServiceCategory(res?.data || res || []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading || !serviceCategory.length) return null;

  return (
    <Box sx={{ py: 3 }}>
      <Card sx={{ px: 3, py: 2, borderRadius: 0, boxShadow: 'none' }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="subtitle2" fontWeight={600}>
            Popular Services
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
          {serviceCategory.map((item, idx) => (
            <Box key={item._id || idx} textAlign="center" flexShrink={0}>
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
