import {CONFIG} from 'src/config-global';

import ItemViewPage from 'src/sections/menu/item-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Items - ${CONFIG.appName}`};

export default function Page() {
  return <ItemViewPage/>;
}


