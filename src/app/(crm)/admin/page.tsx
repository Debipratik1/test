import {CONFIG} from 'src/config-global';
import { AdminView } from 'src/sections/crm/dashboard/admins/admin-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Admins - ${CONFIG.appName}`};

export default function Page() {
  return <AdminView/>;
}


