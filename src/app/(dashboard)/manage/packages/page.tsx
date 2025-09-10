import {CONFIG} from 'src/config-global';
import { PackageView } from 'src/sections/packages/package-view';

import { VenueView } from 'src/sections/venue/venue-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Packages - ${CONFIG.appName}`};

export default function Page() {
  return <PackageView/>;
}


