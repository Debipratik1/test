import {CONFIG} from 'src/config-global';

import { MenuView } from 'src/sections/menu/menu-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Menu - ${CONFIG.appName}`};

export default function Page() {
  return <MenuView/>;
}


