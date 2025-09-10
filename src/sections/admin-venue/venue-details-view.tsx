'use client';

import { useSnackbar } from 'notistack';
import { useState, useEffect } from 'react';
import { useConfirm } from 'material-ui-confirm';
import { useParams, useRouter } from 'next/navigation';

import {
  Box,
  Tab,
  Grid,
  Tabs,
  Typography,
  Card,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';

import { venueServices } from 'src/request';

import VenueCard from './venue-card';
import ImageGallery from './venue-iamge';
import AboutTab from './venue-tabs/about-';
import AdminRatingsTab from 'src/app/(dashboard)/admin/venue/venueTab/ratings';
import { VenueCalendar } from '../venue/venue-calendar-view';
import TimeSlots from '../venue/venue-tabs/time-slots';
import { VenuePackageView } from '../venue/venue-packages';
import config from 'src/lib';

const TabPanel = ({ children, value, index }: any) => (
  <div hidden={value !== index}>
    {value === index && <Box>{children}</Box>}
  </div>
);

export default function VenuePage() {
  const params = useParams();
  const handleError = useHandleError();
  const [venue, setVenue] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tabIndex, setTabIndex] = useState(0);
  const confirm = useConfirm();
  const venueId = params?.venueId as string;
  const router = useRouter();
  const [subVenue, setSubvenue] = useState([]);
  const { enqueueSnackbar } = useSnackbar();

  const handleAddSubVenue = () => {
    if (venueId) {
      router.push(`/venue/${venueId}/add-sub-venue`);
    }
  };
  useEffect(() => {
    const fetchVenueDetails = async () => {
      try {
        if (venueId) {
          const venueData = await venueServices.get(venueId, {
            $populate: ['country', 'state', 'city', 'eventCategories', 'category', 'amenities','images.eventCategories'],
            $getCount: true,
          });
          setVenue(venueData);
        }
      } catch (error) {
        handleError()(error);
      } finally {
        setLoading(false);
      }
    };

    fetchVenueDetails();
  }, [venueId]);

  const handleDelete = async (id: string) => {
    try {
      await confirm({
        title: 'Confirm Deletion',
        description: 'This action will permanently delete the sub venue.',
        confirmationText: 'Delete',
        confirmationButtonProps: {
          style: { backgroundColor: 'red', color: 'white' },
        },
        cancellationText: 'Cancel',
      });

      await venueServices.delete(id);
      enqueueSnackbar('Sub Venue deleted successfully', { variant: 'success' });
      loadSubVenue();
    } catch (error) {
      if (error) handleError()(error);
    }
  };
  const loadSubVenue = (limit = 8, skip = 0) => {
    if (!venueId) return;
    setLoading(true);

    venueServices
      .find({
        $limit: limit,
        $skip: skip,
        $sort: { createdAt: -1 },
        parent: venueId,
        $getCount: true,
      })
      .then((res) => {
        setSubvenue(res);
        setLoading(false);
      })
      .catch((error) => {
        handleError()(error);
        setLoading(false);
      });
  };

  useEffect(() => {
    if (venueId) {
      loadSubVenue();
    }
  }, [venueId]);


  const handleTabChange = (_: any, newValue: number) => {
    setTabIndex(newValue);
  };

  if (loading || !venue) return null;

  const {
    name,
    shortDescription,
    about,
    landMark,
    addressLine1,
    addressLine2,
    city,
    state,
    country,
    category,
    capacity,
    eventCategories,
    amenities = [],
    termsAndConditions = [],
    images = [],
    googleMapsLink,
    appleMapsLink,
  } = venue;

  return (
    <Box display="flex" flexDirection="column" sx={{ py: 3 }}>
      <Box px={5} pb={5} flex={1} display="flex" justifyContent="center">
        <Box width="100%">
          <Box display="flex" justifyContent="space-between" flexWrap="wrap" gap={2} pb={3}>
            <Box minWidth={280}>
              <Typography variant="h4" fontWeight="bold" color="#161512">
                {name || 'N/A'}
              </Typography>
              <Typography fontSize={14} color="#81776a">
                {shortDescription || 'No description provided'}
              </Typography>
            </Box>
          </Box>
          <Grid container spacing={1} py={2}>
            <ImageGallery
              images={(venue?.images ?? []).map((img: any) => ({
                url: img?.image?.startsWith('http')
                  ? img.image
                  : `${config.cdnUrl}${img?.image}`,
                categories: img?.eventCategories ?? [],
              }))}
            />
          </Grid>
          {!venue?.subVenueCount == 0 && (
            <Typography variant="h6" mb={2}>
              Sub Venues
            </Typography>
          )}



          {!venue?.parent && (
            <Box
              sx={{
                overflowX: 'auto',
                width: '100%',
                pb: 3,
                pr: 3,
                scrollbarWidth: 'auto',
                '&::-webkit-scrollbar': {
                  height: '8px',
                },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: '#ccc',
                  borderRadius: '4px',
                },
                '&::-webkit-scrollbar-track': {
                  backgroundColor: '#f1f1f1',
                },
              }}
            >
              <Box sx={{ display: 'flex', gap: 2, pl: 1 }}>
                {subVenue?.data?.map((venue) => (
                  <Box
                    key={venue._id}
                    sx={{
                      minWidth: { xs: '280px', sm: '300px', md: '320px' },
                      flexShrink: 0,
                    }}
                  >
                    <VenueCard
                      venue={venue}
                      onView={() => router.push(`/venue/${venue?._id}`)}
                      onDelete={handleDelete}
                      cardOnClick={() => router.push(`/admin/venues/${venue?._id}`)}
                      onEdit={() => router.push(`/admin/venues/${venue?._id}/edit-sub-venue`)}
                      onAddSubVenue={(id) => router.push(`/admin/venues/${id}/sub-venues/add`)}
                      onViewSubVenue={(id) => router.push(`/admin/venues/${id}/sub-venues`)}
                      hideSubVenueButton
                      hideOptionsButton
                    />
                  </Box>
                ))}
              </Box>
            </Box>
          )}




          <Box sx={{ width: '100%' }}>
            <Card sx={{ p: 2 }}>
              <>
                <Tabs
                  value={tabIndex}
                  onChange={handleTabChange}
                  textColor="primary"
                  indicatorColor="primary"
                  variant="scrollable"
                  scrollButtons="auto"
                // sx={{ mb: 2 }}
                >
                  <Tab label="About" />
                  {/* <Tab label="Add-Ons" /> */}
                  <Tab label="Packages" />
                  <Tab label="Time Slots" />
                  <Tab label="Bookings" />
                  <Tab label="Ratings" />

                </Tabs>

                <TabPanel value={tabIndex} index={0}>
                  <AboutTab venue={venue} />
                </TabPanel>
                {/* <TabPanel value={tabIndex} index={1}>
                  <Typography variant="body1">Add-Ons content goes here.</Typography>
                </TabPanel> */}

                <TabPanel value={tabIndex} index={1}>
                  <VenuePackageView venue={venue} />
                </TabPanel>

                <TabPanel value={tabIndex} index={2}>
                  <TimeSlots venue={venue} />
                </TabPanel>
                <TabPanel value={tabIndex} index={3}>
                  <VenueCalendar venue={venue} />
                </TabPanel>

                <TabPanel value={tabIndex} index={4}>
                  <AdminRatingsTab venue={venue} />
                </TabPanel>
              </>
            </Card>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
