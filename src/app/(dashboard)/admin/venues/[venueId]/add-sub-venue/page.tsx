import {CONFIG} from 'src/config-global';

import SubVenueAddPage from 'src/sections/venue/sub-venue/sub-venue-add.form';

// ----------------------------------------------------------------------

export const metadata = {title: `Add Sub Venue - ${CONFIG.appName}`};

export default function Page() {
  return <SubVenueAddPage/>;
}


