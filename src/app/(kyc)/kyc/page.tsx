import {CONFIG} from 'src/config-global';

import { KycView } from 'src/sections/kyc/kyc-view';

// import {AdminView} from 'src/sections/users/user-view';

// ----------------------------------------------------------------------

export const metadata = {title: `KYC Verfication - ${CONFIG.appName}`};

export default function Page() {
  return <KycView/>;
}


