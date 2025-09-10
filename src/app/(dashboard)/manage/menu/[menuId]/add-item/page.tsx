import {CONFIG} from 'src/config-global';

import ItemAddPage from 'src/sections/menu/item-add-form';

// ----------------------------------------------------------------------

export const metadata = {title: `Add Items - ${CONFIG.appName}`};

export default function Page() {
  return <ItemAddPage/>;
}


