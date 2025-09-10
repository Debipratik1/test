import {CONFIG} from 'src/config-global';
import { DecorView } from 'src/sections/decors/decors-view';
import { PackageView } from 'src/sections/packages/package-view';

import { VenueView } from 'src/sections/venue/venue-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Decors - ${CONFIG.appName}`};

export default function Page() {
  return <DecorView/>;
}


