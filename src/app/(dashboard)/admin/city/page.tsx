import {CONFIG} from 'src/config-global';

import { CityView } from 'src/sections/city/city-view';

// import {AdminView} from 'src/sections/users/user-view';

// ----------------------------------------------------------------------

export const metadata = {title: `City - ${CONFIG.appName}`};

export default function Page() {
  return <CityView/>;
}


