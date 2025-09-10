import {CONFIG} from 'src/config-global';

import { RequestedVendorView } from 'src/sections/vendors/requested-vendor';

// ----------------------------------------------------------------------

export const metadata = {title: `Requested Vendors - ${CONFIG.appName}`};

export default function Page() {
  return <RequestedVendorView/>;
}


