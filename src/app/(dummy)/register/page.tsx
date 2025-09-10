import {CONFIG} from 'src/config-global';
import { HomeView } from 'src/sections/web/HomeView';
import { LogInView } from 'src/sections/web/login/login-view';
// import { HomeView } from 'src/sections/home/view';

// ----------------------------------------------------------------------

export const metadata = {title: `Sign in | ${CONFIG.appName}`};

export default function Page() {
  return <LogInView/>;
}
