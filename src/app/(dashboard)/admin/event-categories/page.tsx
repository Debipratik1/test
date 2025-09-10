import {CONFIG} from 'src/config-global';

import { EventCategoryView } from 'src/sections/event-categories/category-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Event Categories - ${CONFIG.appName}`};

export default function Page() {
  return <EventCategoryView/>;
}


