import { CONFIG } from 'src/config-global';

import { NotificationView } from 'src/sections/notifications/notification-view';
// ----------------------------------------------------------------------

export const metadata = { title: `Notification - ${CONFIG.appName}` };

export default function Notification() {
  return <NotificationView />;
}
