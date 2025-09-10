'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { Box, Grid, Card, Stack, Typography, CardContent } from '@mui/material';

import { adminDashboardService, batchDashboardService, dashboardService } from 'src/request';

import { Iconify } from 'src/components/iconify';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';
import { AnalyticsWebsiteVisits } from '../overview/analytics/analytics-website-visits';
import { AnalyticsOrderTimeline } from '../overview/analytics/analytics-order-timeline';
import { _analyticOrderTimeline, _invoices } from 'src/_mock';
import { Scrollbar } from 'src/components/scrollbar';
import { Divider } from '@mui/material';
import { InvoiceAnalytic } from '../invoice/invoice-analytic';
import { IInvoice } from 'src/types/invoice';
import { sumBy } from 'src/utils/helper';
import { useTheme } from '@emotion/react';
import { useUser } from 'src/contexts/user-context';


const VENUE_BOOKING_LIST = [
  {
    id: '1',
    type: 'booked',
    title: 'The Grand Palace, Mumbai',
    time: new Date('2025-07-20T14:00:00'),
  },
  {
    id: '2',
    type: 'confirmed',
    title: 'Lotus Banquet Hall, Bangalore',
    time: new Date('2025-07-22T10:30:00'),
  },
  {
    id: '3',
    type: 'checked-in',
    title: 'Royal Orchid, Delhi',
    time: new Date('2025-07-23T12:00:00'),
  },
  {
    id: '4',
    type: 'cancelled',
    title: 'Skyline Venue, Pune',
    time: new Date('2025-07-24T09:15:00'),
  },
  {
    id: '5',
    type: 'cancelled',
    title: 'Mayfair Lagoon, Bhubaneswar',
    time: new Date('2025-07-24T09:15:00'),
  },
];



export default function DashboardView() {
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const theme = useTheme();
  const { user } = useUser();
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [dashboardData, setDashboardData] = useState({
  });

  const loadDashboardData = async () => {
    try {
      const response = await adminDashboardService.find({
        query: {
          $populate: ['cityWiseVendors._id','topCities._id'],
        },
      });

      setDashboardData(response);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const handleUserClick = () => {
    router.push('/admin/users');
  };

  const handleVendorClick = () => {
    router.push('/admin/vendors');
  };

  const handleVenueClick = () => {
    router.push('/admin/venue');
  };

  const handleBatchClick = () => {
    router.push('/admin/requested-vendors');
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  return (
    <Box sx={{ mt: 3, mx: 5, mb: 5 }}>
      <Box
        sx={{
          position: 'relative',
          borderRadius: 3,
          px: 3,
          py: 4,
          background: 'linear-gradient(90deg, #dc2626 0%, #ef4444 50%, #f87171 100%)',
          boxShadow: 3,
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold">
            Welcome back,{user?.firstName} 👋
          </Typography>

          <Typography variant="subtitle1" sx={{ mt: 1, opacity: 0.9 }}>
            ✨ You're in control — from vendors to venues, make every action count.
          </Typography>
        </Box>
        <Box
          component="img"
          src="/logo/logo-icon.png"
          alt="Banner Illustration"
          sx={{
            position: 'absolute',
            top: '50%',
            right: 24,
            transform: 'translateY(-50%) rotate(5deg)',
            height: { xs: 60, sm: 70, md: 130 },
            width: 'auto',
            objectFit: 'contain',
          }}
        />
      </Box>

      <Grid container spacing={3} sx={{ pt: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            cursor: 'pointer',
            '&:hover': {
              bgcolor: 'background.neutral',
              transition: 'background-color 0.3s',
            },
          }}
            onClick={handleUserClick}>
            <CardContent>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
                    Booking This Month
                  </Typography>
                  <Typography variant="h3">{dashboardData?.totalBookings || 0}</Typography>
                </Box>
                <Box sx={{ color: 'primary.main' }}>
                  <Iconify icon="mdi:account-group" width={32} height={32} />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Skyone Employees Card */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              cursor: 'pointer',
              '&:hover': {
                bgcolor: 'background.neutral',
                transition: 'background-color 0.3s',
              },
            }}
            onClick={handleVendorClick}
          >
            <CardContent>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
                    Total Vendors
                  </Typography>
                  <Typography variant="h3">
                    {dashboardData?.verifiedVendors || 0}
                  </Typography>
                </Box>
                <Box sx={{ color: 'info.main' }}>
                  <Iconify icon="mdi:factory" width={32} height={32} />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Dealer Employees Card */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              cursor: 'pointer',
              '&:hover': {
                bgcolor: 'background.neutral',
                transition: 'background-color 0.3s',
              },
            }}
            onClick={handleVenueClick}
          >
            <CardContent>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
                    Total Venues
                  </Typography>
                  <Typography variant="h3">{dashboardData?.totalVenues || 0}</Typography>
                </Box>
                <Box sx={{ color: 'success.main' }}>
                  <Iconify icon="mdi:store" width={32} height={32} />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Total Batches Card */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              cursor: 'pointer',
              '&:hover': {
                bgcolor: 'background.neutral',
                transition: 'background-color 0.3s',
              },
            }}
            onClick={handleBatchClick}
          >
            <CardContent>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
                    Pending Vendor Requests
                  </Typography>
                  <Typography variant="h3">{dashboardData?.appliedVendors || 0}</Typography>
                </Box>
                <Box sx={{ color: 'warning.main' }}>
                  <Iconify icon="octicon:feed-pull-request-draft-16" width={32} height={32} />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid xs={12} md={6} lg={8} item>
          <AnalyticsWebsiteVisits
            title="Registration report"
            subheader="Insights from the past 6 months"
            chart={{
              categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
              series: [
                { name: 'User', data: [43, 33, 22, 37, 67, 68, 37, 24, 55] },
                { name: 'Vendor', data: [51, 70, 47, 67, 40, 37, 24, 70, 24] },
              ],
            }}
          />
        </Grid>
        <Grid xs={12} md={6} lg={4} item>
          <AnalyticsOrderTimeline
            title="Upcoming Bookings"
            // subheader="Upcoming 5 bookings"
            list={VENUE_BOOKING_LIST}
          />

        </Grid>
        <Grid xs={12} md={12} lg={12} item>
          <Card sx={{ mb: { xs: 3, md: 5 } }}>
            <Scrollbar sx={{ minHeight: 108 }}>
              <Stack
                direction="row"
                divider={<Divider orientation="vertical" flexItem sx={{ borderStyle: 'dashed' }} />}
                sx={{ py: 2 }}
              >
                <InvoiceAnalytic
                  title="Total Revenue"
                  percent={100}
                  price={dashboardData?.totalRevenue || 0}
                  icon="fa:inr"
                  color={theme.vars.palette.info.main}
                />


                <InvoiceAnalytic
                  title="Total Country"
                  percent={100}
                  price={dashboardData?.totalCountries || 0}
                  icon="solar:file-check-bold-duotone"
                  color={theme.vars.palette.success.main}
                />

                <InvoiceAnalytic
                  title="Total State"
                  percent={100}
                  price={dashboardData?.totalStates || 0}
                  icon="solar:sort-by-time-bold-duotone"
                  color={theme.vars.palette.warning.main}
                />

                <InvoiceAnalytic
                  title="Total Cities"
                  percent={100}
                  price={dashboardData?.totalCities}
                  icon="solar:bell-bing-bold-duotone"
                  color={theme.vars.palette.error.main}
                />
              </Stack>
            </Scrollbar>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
