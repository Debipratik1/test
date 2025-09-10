import {CONFIG} from 'src/config-global';

import {UserView} from 'src/sections/users/user-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Users - ${CONFIG.appName}`};

export default function Page() {
  return <UserView/>;
}


