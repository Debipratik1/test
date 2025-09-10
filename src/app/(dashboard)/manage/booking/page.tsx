import {CONFIG} from 'src/config-global';
import { BookingView } from 'src/sections/bookings/contact-view';
import { ContactView } from 'src/sections/contact-form/contact-view';
// ----------------------------------------------------------------------

export const metadata = {title: `Bookings - ${CONFIG.appName}`};

export default function Page() {
  return <BookingView/>;
}


