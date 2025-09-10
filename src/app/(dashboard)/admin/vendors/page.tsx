import {CONFIG} from 'src/config-global';

import { VendorView } from 'src/sections/vendors/vendor-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Vendors - ${CONFIG.appName}`};

export default function Page() {
  return <VendorView/>;
}


