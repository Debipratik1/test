import { Box } from '@mui/material';
import { CONFIG } from 'src/config-global';
import { bannerServices, categoryService, venueServices } from 'src/request';
import { AddOnView } from 'src/sections/web/homePage/add-ons';
import BannerView from 'src/sections/web/homePage/banner';
import { HighestRatedVenueView } from 'src/sections/web/homePage/highest-rated-venue-view';
import { HomeBanner } from 'src/sections/web/homePage/home-banner';
import { HomeBannerBottom } from 'src/sections/web/homePage/home-banner-bottom';
import { HomeBannerMid } from 'src/sections/web/homePage/home-banner-mid';
import { VenueView } from 'src/sections/web/homePage/venues';

// ----------------------------------------------------------------------

export const metadata = { title: `Home | ${CONFIG.appName}` };

export default async function Page() {
  const [banners, addOns, venues] = await Promise.all([
    fetchBanners(),
    fetchCategories(),
    fetchVenues(),
  ]);

  return (
    <Box>
      <BannerView banners={banners} />
      <AddOnView addOns={addOns} />
      <VenueView venues={venues} />
      <HomeBanner />
      <HighestRatedVenueView venues={venues} />
      <HomeBannerMid />
      <HomeBannerBottom />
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
    const res = await categoryService.find({
      $sort: { createdAt: -1 },
    });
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
      $populate: ['amenities', 'state']
    });
    return res?.data || [];
  } catch (err) {
    console.error('Failed to fetch venues', err);
    return [];
  }
}
