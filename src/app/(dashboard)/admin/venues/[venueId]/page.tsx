import {CONFIG} from 'src/config-global';

import VenueDetailsPage from 'src/sections/admin-venue/venue-details-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Venue Details- ${CONFIG.appName}`};

export default function Page() {
  return <VenueDetailsPage/>;
}


