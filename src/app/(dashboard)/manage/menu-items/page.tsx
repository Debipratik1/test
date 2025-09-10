import {CONFIG} from 'src/config-global';

import { MenuItemsView } from 'src/sections/menu-items/menu-items-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Menu Items - ${CONFIG.appName}`};

export default function Page() {
  return <MenuItemsView/>;
}


