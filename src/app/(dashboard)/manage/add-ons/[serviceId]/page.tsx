import {CONFIG} from 'src/config-global';
import { AddOnView } from 'src/sections/add-ons/add-on-view';
import { ServiceDetails } from 'src/sections/add-ons/service-details';

// ----------------------------------------------------------------------

export const metadata = {title: `Service Details - ${CONFIG.appName}`};

export default function Page() {
  return <ServiceDetails/>;
}


