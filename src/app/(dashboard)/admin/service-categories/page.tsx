import {CONFIG} from 'src/config-global';

import { ServiceCategoryView } from 'src/sections/service-categories/category-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Service Categories - ${CONFIG.appName}`};

export default function Page() {
  return <ServiceCategoryView/>;
}


