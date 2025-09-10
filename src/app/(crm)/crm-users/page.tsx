import {CONFIG} from 'src/config-global';
import { AdminView } from 'src/sections/crm/dashboard/admins/admin-view';
import { CrmView } from 'src/sections/crm/dashboard/crm-users/admin-view';

// ----------------------------------------------------------------------

export const metadata = {title: `CRM Users - ${CONFIG.appName}`};

export default function Page() {
  return <CrmView/>;
}


