import {CONFIG} from 'src/config-global';

import { CountryView } from 'src/sections/country/state-view';

// import {AdminView} from 'src/sections/users/user-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Country - ${CONFIG.appName}`};

export default function Page() {
  return <CountryView/>;
}


