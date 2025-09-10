'use client';

import { Box, Container } from '@mui/material';
import { BannerView } from './homePage/banner';
import { AddOnView } from './homePage/add-ons';
import VenueView from './homePage/venues';

export function HomeView() {
  return <Container maxWidth="lg">

    <BannerView/>
    <AddOnView/>
    <VenueView/>
  </Container>;
}
