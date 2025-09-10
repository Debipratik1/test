import {CONFIG} from 'src/config-global';
import SubVenueEditPage from 'src/sections/admin-venue/sub-venue/sub-venue-edit.form';

import VenueAddPage from 'src/sections/venue/venue-add-dialog';

// ----------------------------------------------------------------------

export const metadata = {title: `Edit Sub Venue - ${CONFIG.appName}`};

export default function Page() {
  return <SubVenueEditPage/>;
}


