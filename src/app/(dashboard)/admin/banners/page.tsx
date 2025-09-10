import {CONFIG} from 'src/config-global';

import { BannerView } from 'src/sections/banners/banner-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Banners - ${CONFIG.appName}`};

export default function Page() {
  return <BannerView/>;
}


