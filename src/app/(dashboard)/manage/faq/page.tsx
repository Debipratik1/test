import {CONFIG} from 'src/config-global';

import { CityView } from 'src/sections/city/city-view';
import { ContactView } from 'src/sections/contact-form/contact-view';
import { FaqView } from 'src/sections/faq/faq-view';

// import {AdminView} from 'src/sections/users/user-view';

// ----------------------------------------------------------------------

export const metadata = {title: `FAQ - ${CONFIG.appName}`};

export default function Page() {
  return <FaqView/>;
}


