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
  Button,
  Typography,
  Card,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';
import { ratingServices, venueServices } from 'src/request';

import { Iconify } from 'src/components/iconify';
import { Lightbox, useLightBox } from 'src/components/lightbox';

import VenueCard from './venue-card';
import AboutTab from './venue-tabs/about-';
import { VenueCalendar } from './venue-calendar-view';
import { VenuePackageView } from './venue-packages';
import config from 'src/lib';
// import {ImageGallery} from '../admin-venue/venue-iamge';
import { useUser } from 'src/contexts/user-context';
import { useTable } from 'src/components/table';
import RatingsTab from './venue-tabs/ratings';
import TimeSlots from './venue-tabs/time-slots';
import ImageGallery from './venue-iamge';

export default function VenuePage() {
  const params = useParams();
  const venueId = params?.venueId as string;
  const router = useRouter();
  const handleError = useHandleError();
  const confirm = useConfirm();
  const { enqueueSnackbar } = useSnackbar();

  const [venue, setVenue] = useState<any>(null);
  const [subVenue, setSubvenue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabIndex, setTabIndex] = useState(0);
  const [ratings, setRatings] = useState();
  const { rowsPerPage, page } = useTable();

  const slides = (venue?.images ?? []).map((img: any) => ({
    src: img?.image?.startsWith('http')
      ? img.image
      : `${config.cdnUrl}${img?.image}`,
  }));

  const lightbox = useLightBox(slides);
  const { user } = useUser();
  const handleAddSubVenue = () => {
    if (venueId) {
      router.push(`/manage/venue/${venueId}/add-sub-venue`);
    }
  };

  const fetchVenueDetails = async () => {
    try {
      if (venueId) {
        const venueData = await venueServices.get(venueId, {
          $populate: ['country', 'state', 'city', 'eventCategories', 'category', 'amenities', 'decors','images.eventCategories'],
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




  const handleDelete = async (id: string) => {
    try {
      await confirm({
        title: 'Confirm Deletion',
        description: 'This action will permanently delete the sub venue.',
        confirmationText: 'Delete',
        confirmationButtonProps: { style: { backgroundColor: 'red', color: 'white' } },
        cancellationText: 'Cancel',
      });

      await venueServices.delete(id);
      enqueueSnackbar('Sub Venue deleted successfully', { variant: 'success' });
      loadSubVenue();
    } catch (error) {
      if (error) handleError()(error);
    }
  };

  const handleTabChange = (_: any, newValue: number) => {
    setTabIndex(newValue);
  };

  const TabPanel = ({ children, value, index }: any) => (
    <div hidden={value !== index}>{value === index && <Box>{children}</Box>}</div>
  );

  useEffect(() => {
    if (venueId) {
      fetchVenueDetails();
      loadSubVenue();
    }
  }, [venueId]);

  if (loading || !venue) return null;

  const {
    name,
    shortDescription,
    isSubVenueAllowed,
    subVenueCount,
  } = venue;

  const tabItems = [
    { label: 'About', content: <AboutTab venue={venue} />, show: true },
    { label: 'Packages', content: <VenuePackageView venue={venue} />, show: true },
    {
      label: 'Calendar',
      content: <VenueCalendar venue={venue} />,
      show: subVenueCount === 0 || subVenueCount === undefined,
    },
    {
      label: 'Time Slots',
      content: <TimeSlots venue={venue} fetchVenueDetails={fetchVenueDetails} />,
      show: true
    },
    {
      label: 'Ratings',
      content: <RatingsTab venue={venue} />,
      show: true
    },
    {
      label: 'Bookings',
      content: <Typography>Coming soon...</Typography>,
      show: subVenueCount === 0 || subVenueCount === undefined,
    },
  ];

  const visibleTabs = tabItems.filter((tab) => tab.show);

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
            {isSubVenueAllowed && (
              <Button
                variant="contained"
                color="primary"
                onClick={handleAddSubVenue}
                startIcon={<Iconify icon="material-symbols:add-rounded" />}
                sx={{ maxHeight: '35px' }}
              >
                Add Sub Venue
              </Button>
            )}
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

          {isSubVenueAllowed && (
            <>
              <Typography variant="h6" mb={2}>
                Sub Venues
              </Typography>
              <Box
                sx={{
                  overflowX: 'auto',
                  width: '100%',
                  pb: 3,
                  pr: 3,
                  '&::-webkit-scrollbar': { height: '8px' },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: '#ccc',
                    borderRadius: '4px',
                  },
                }}
              >
                <Box sx={{ display: 'flex', gap: 2 }}>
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
                        onView={() => router.push(`/manage/venue/${venue._id}`)}
                        onDelete={handleDelete}
                        cardOnClick={() => router.push(`/manage/venue/${venue._id}`)}
                        onEdit={() => router.push(`/manage/venue/${venue._id}/edit-sub-venue`)}
                        onViewSubVenue={(id) =>
                          router.push(`/manage/venue/${id}/sub-venues`)
                        }
                        hideSubVenueButton
                      />
                    </Box>
                  ))}
                </Box>
              </Box>
            </>
          )}

          <Box sx={{ width: '100%' }}>
            <Card sx={{ p: 2 }}>
              <Tabs
                value={tabIndex}
                onChange={handleTabChange}
                textColor="primary"
                indicatorColor="primary"
                variant="scrollable"
                scrollButtons="auto"
                sx={{ mb: 2 }}
              >
                {visibleTabs.map((tab, index) => (
                  <Tab key={index} label={tab.label} />
                ))}
              </Tabs>

              {visibleTabs.map((tab, index) => (
                <TabPanel key={index} value={tabIndex} index={index}>
                  {tab.content}
                </TabPanel>
              ))}
            </Card>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
