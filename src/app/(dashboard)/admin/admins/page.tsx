import {CONFIG} from 'src/config-global';

import { AdminView } from 'src/sections/admins/admin-view';

// import {AdminView} from 'src/sections/users/user-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Admins - ${CONFIG.appName}`};

export default function Page() {
  return <AdminView/>;
}


