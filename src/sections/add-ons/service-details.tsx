'use client';

import React, { useEffect, useState } from 'react';
import { Box, Chip, Stack, Typography, Dialog, IconButton, Paper } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';
import { addOnsService } from 'src/request';
import { useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import config from 'src/lib';
import dayjs from 'dayjs';
import advancedFormat from 'dayjs/plugin/advancedFormat';
import ImageGallery from '../venue/venue-iamge';
import { Button } from '@mui/material';
import { Iconify } from 'src/components/iconify';

dayjs.extend(advancedFormat);

export function ServiceDetails() {
  const params = useParams();
  const [serviceDetails, setServiceDetails] = useState<any | null>(null);
  const [fullViewImage, setFullViewImage] = useState<string | null>(null);

  const methods = useForm({
    defaultValues: {
      name: '',
      description: '',
      serviceType: null,
      eventCategories: [],
      priceRange: { from: 0, to: 1000 },
      images: [],
      country: null,
      state: null,
      city: null,
    },
  });
  const { reset } = methods;

  useEffect(() => {
    const serviceId = params?.serviceId;
    if (!serviceId) return;

    addOnsService
      .get(serviceId, {
        $populate: ['serviceType', 'eventCategories', 'country', 'state', 'city'],
        $enableKeyMapping: true,
      })
      .then((res: any) => {
        setServiceDetails(res);
        reset({
          name: res.name || '',
          description: res.description || '',
          serviceType: res.serviceType || null,
          eventCategories: res.eventCategories || [],
          priceRange: res.priceRange || { from: 0, to: 1000 },
          images: res.images || [],
          country: res.country || null,
          state: res.state || null,
          city: res.city || null,
        });
      })
      .catch((err) => console.error('Failed to fetch service details:', err));
  }, [params?.serviceId, reset]);

  if (!serviceDetails) return null;

  return (
    <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
      <CustomBreadcrumbs
        heading={`Service Details (${serviceDetails.name})`}
        links={[
          { name: 'Dashboard', href: '/manage/dashboard' },
          { name: serviceDetails.name || 'Service Details', href: '/manage/add-ons' },
          { name: 'Service Details' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {serviceDetails.images?.length > 0 && (
        <ImageGallery
          images={serviceDetails.images.map((img: string) => ({
            url: img.startsWith('http') ? img : `${config.cdnUrl}${img}`,
          }))}
        />
      )}

      {!serviceDetails.images?.length && (
        <Paper
          sx={{
            width: '100%',
            height: 300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'grey.100',
            borderRadius: 2,
            color: 'text.secondary',
            fontWeight: 500,
          }}
        >
          No Images
        </Paper>
      )}

      <Stack spacing={3} mt={3}>
        <Typography variant="h4" fontWeight={700}>{serviceDetails.name}</Typography>
        <Chip
          label={serviceDetails.serviceType?.name}
          color="primary"
          size="small"
          sx={{ width: 'fit-content' }}
        />
        <Typography variant="body1" color="text.secondary">{serviceDetails.description}</Typography>

        <Stack direction="row" spacing={2}>
          <Typography variant="subtitle1" fontWeight={600}>
            Price Range: ₹{serviceDetails.priceRange?.from} - ₹{serviceDetails.priceRange?.to}
          </Typography>
          <Typography variant="subtitle1" fontWeight={600}>Price: ₹{serviceDetails.price}</Typography>
        </Stack>

        <Box>
          <Typography variant="subtitle2" fontWeight={600} mb={1}>Event Categories:</Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {serviceDetails.eventCategories?.map((cat: any) => (
              <Chip key={cat._id} label={cat.name} variant="outlined" size="small" />
            ))}
          </Stack>
        </Box>

        <Paper sx={{ borderRadius: 2 }}>
          <Typography variant="subtitle2" fontWeight={600} mb={1}>Address</Typography>
          <Typography variant="body2">{serviceDetails.landMark}</Typography>
          <Typography variant="body2">{serviceDetails.addressLine1}</Typography>
          <Typography variant="body2">{serviceDetails.addressLine2}</Typography>
          <Typography variant="body2">
            {serviceDetails.city?.name}, {serviceDetails.state?.name}, {serviceDetails.country?.name}
          </Typography>
        </Paper>

        <Paper sx={{ borderRadius: 2 }}>
          <Typography variant="subtitle2" fontWeight={600} mb={1}>Map Links</Typography>
          <Stack direction="row" spacing={2}>
            {serviceDetails.googleMapsLink && (
              <Button
                variant="contained"
                color="primary"
                startIcon={<Iconify icon="mdi:google-maps" />}
                onClick={() => window.open(serviceDetails.googleMapsLink, '_blank')}
              >
                View Google Map
              </Button>
            )}
            {serviceDetails.appleMapsLink && (
              <Button
                variant="contained"
                color="info"
                startIcon={<Iconify icon="mdi:apple" />}
                onClick={() => window.open(serviceDetails.appleMapsLink, '_blank')}
              >
                View Apple Map
              </Button>
            )}
          </Stack>
        </Paper>

        {serviceDetails.data && (
          <Box>
            <Typography variant="subtitle2" fontWeight={600} mb={1}>Additional Details</Typography>
            <Stack spacing={1}>
              {Object.entries(serviceDetails.data).map(([key, value]) => {
                const stringValue = String(value);
                const isFile = Array.isArray(value)
                  ? value.every((v) => String(v).startsWith('customField'))
                  : stringValue.startsWith('customField');

                const fileUrls: string[] = Array.isArray(value)
                  ? (value as string[]).map((v) => `${config?.cdnUrl}${v}`)
                  : stringValue.startsWith('customField')
                    ? [`${config?.cdnUrl}${stringValue}`]
                    : [];

                return (
                  <Box key={key}>
                    <Typography variant="body2" fontWeight={600}>{key}:</Typography>
                    {isFile ? (
                      <Stack direction="row" spacing={1} flexWrap="wrap">
                        {fileUrls.map((url, idx) => (
                          <Box
                            key={idx}
                            component="img"
                            src={url}
                            alt={key}
                            sx={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 1, cursor: 'pointer', boxShadow: 1 }}
                            onClick={() => setFullViewImage(url)}
                          />
                        ))}
                      </Stack>
                    ) : (
                      <Typography variant="body2">{stringValue}</Typography>
                    )}
                  </Box>
                );
              })}
            </Stack>
          </Box>
        )}
      </Stack>

      <Dialog
        open={!!fullViewImage}
        onClose={() => setFullViewImage(null)}
        maxWidth="lg"
      >
        <Box sx={{ position: 'relative' }}>
          <IconButton
            onClick={() => setFullViewImage(null)}
            sx={{ position: 'absolute', top: 8, right: 8, color: 'white', zIndex: 1 }}
          >
            <CloseIcon />
          </IconButton>
          <img
            src={fullViewImage || ''}
            alt="Full View"
            style={{ width: '100%', maxHeight: '90vh', objectFit: 'contain' }}
          />
        </Box>
      </Dialog>
    </Box>
  );
}
