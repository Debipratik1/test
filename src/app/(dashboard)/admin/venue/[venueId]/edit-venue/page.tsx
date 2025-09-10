import {CONFIG} from 'src/config-global';

import VenueAddPage from 'src/sections/venue/venue-add-dialog';

// ----------------------------------------------------------------------

export const metadata = {title: `Add Sub Venue - ${CONFIG.appName}`};

export default function Page() {
  return <VenueAddPage/>;
}


