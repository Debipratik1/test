import {CONFIG} from 'src/config-global';

import {AmplifySignInView} from 'src/auth/view/amplify';

// ----------------------------------------------------------------------

export const metadata = {title: `Sign in | ${CONFIG.appName}`};

export default function Page() {
  return <AmplifySignInView/>;
}
