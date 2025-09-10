import {CONFIG} from 'src/config-global';

import { AmenitiesView } from 'src/sections/amenities/amenities-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Amenities - ${CONFIG.appName}`};

export default function Page() {
  return <AmenitiesView/>;
}


