import {CONFIG} from 'src/config-global';

import { CityView } from 'src/sections/city/city-view';
import { ContactView } from 'src/sections/contact-form/contact-view';

// import {AdminView} from 'src/sections/users/user-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Contact Form - ${CONFIG.appName}`};

export default function Page() {
  return <ContactView/>;
}


