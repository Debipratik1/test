import {CONFIG} from 'src/config-global';
import { AddOnView } from 'src/sections/add-ons/add-on-view';

import { MenuItemsView } from 'src/sections/menu-items/menu-items-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Services - ${CONFIG.appName}`};

export default function Page() {
  return <AddOnView/>;
}


