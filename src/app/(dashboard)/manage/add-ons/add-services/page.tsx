import {CONFIG} from 'src/config-global';
import AddOnsAddPage from 'src/sections/add-ons/service-add-page';


// ----------------------------------------------------------------------

export const metadata = {title: `Add Services - ${CONFIG.appName}`};

export default function Page() {
  return <AddOnsAddPage/>;
}


