import {CONFIG} from 'src/config-global';
import { LogInView } from 'src/sections/web/login/login-view';

// ----------------------------------------------------------------------

export const metadata = {title: `Sign in | ${CONFIG.appName}`};

export default function Page() {
  return <LogInView/>;
}
