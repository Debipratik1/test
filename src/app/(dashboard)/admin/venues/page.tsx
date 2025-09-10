import {CONFIG} from 'src/config-global';

import { VenueView } from 'src/sections/admin-venue/venue-view';
// import { VenueView } from 'src/sections/venue/venue-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Venue - ${CONFIG.appName}`};

export default function Page() {
  return <VenueView/>;
}


