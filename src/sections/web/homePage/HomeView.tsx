'use client';

import { Box, Container } from '@mui/material';
import { BannerView } from './banner';
import { AddOnView } from './add-ons';
import VenueView from './venues';

export function HomeView() {
  return <>
    <BannerView/>
    <AddOnView/>
    <VenueView/>
  </>;
}
