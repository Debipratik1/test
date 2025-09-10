import {CONFIG} from 'src/config-global';

import { StateView } from 'src/sections/state/state-view';

// import {AdminView} from 'src/sections/users/user-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Country - ${CONFIG.appName}`};

export default function Page() {
  return <StateView/>;
}


