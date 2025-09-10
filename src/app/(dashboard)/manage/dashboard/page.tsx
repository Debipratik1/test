import { CONFIG } from 'src/config-global';

import DashboardView from 'src/sections/main-dashboard/dashboard-view';
import VendorDashboardView from 'src/sections/vendor-dashboard/dashboard-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Dashboard - ${CONFIG.appName}` };

export default function Dashboard() {
  return <VendorDashboardView />;
}
