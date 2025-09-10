import {CONFIG} from 'src/config-global';
import VenueAddPage from 'src/sections/venue/venue-add-dialog';

import VenueDetailsPage from 'src/sections/venue/venue-details-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Edit Venue- ${CONFIG.appName}`};

export default function Page() {
  return <VenueAddPage/>;
}


