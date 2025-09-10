import {CONFIG} from 'src/config-global';

import SubVenueEditPage from 'src/sections/venue/sub-venue/sub-venue-edit.form';

// ----------------------------------------------------------------------

export const metadata = {title: `Edit Sub Venue - ${CONFIG.appName}`};

export default function Page() {
  return <SubVenueEditPage/>;
}


