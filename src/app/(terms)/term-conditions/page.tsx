
import {CONFIG} from 'src/config-global';
import { TermView } from 'src/sections/terms/kyc-view';
// ----------------------------------------------------------------------

export const metadata = {title: `Terms & Conditions - ${CONFIG.appName}`};

export default function Page() {
  return <TermView/>;
}


