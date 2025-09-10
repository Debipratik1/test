import {CONFIG} from 'src/config-global';

import { VenueCategoryView } from 'src/sections/venue-categories/category-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Venue Categories - ${CONFIG.appName}`};

export default function Page() {
  return <VenueCategoryView/>;
}


