import { CONFIG } from 'src/config-global';

import { QueryForm } from 'src/sections/query-form/query-form-view';


//-----------------------------------------------

export const metadata = { title: `Query Form - ${CONFIG.appName}` };

export default function Page() {
  return <QueryForm />;
}
