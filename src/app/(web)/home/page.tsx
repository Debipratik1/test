import { Box } from '@mui/material';
import { CONFIG } from 'src/config-global';
import { bannerServices, categoryService, venueServices } from 'src/request';
import { AddOnView } from 'src/sections/web/homePage/add-ons';
import BannerView from 'src/sections/web/homePage/banner';
// import { VenueView } from 'src/sections/web/homePage/venues';

// ----------------------------------------------------------------------

export const metadata = { title: `Home | ${CONFIG.appName}` };

export default async function Page() {
  const [banners, addOns, venues] = await Promise.all([
    fetchBanners(),
    fetchCategories(),
    fetchVenues(),
  ]);

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <BannerView banners={banners} />
      <AddOnView addOns={addOns} />
      {/* <VenueView venues={venues} /> */}
    </Box>
  );
}

async function fetchBanners() {
  try {
    const res = await bannerServices.find();
    return res?.data || [];
  } catch (err) {
    console.error('Failed to fetch banners', err);
    return [];
  }
}

async function fetchCategories() {
  try {
    const res = await categoryService.find();
    return res?.data || res || [];
  } catch (err) {
    console.error('Failed to fetch categories', err);
    return [];
  }
}

async function fetchVenues() {
  try {
    const res = await venueServices.find({
      $limit: 8,
      $skip: 0,
      parent: null,
      $sort: { createdAt: -1 },
    });
    return res?.data || [];
  } catch (err) {
    console.error('Failed to fetch venues', err);
    return [];
  }
}
