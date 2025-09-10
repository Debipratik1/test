import {CONFIG} from 'src/config-global';
import FormFieldListView from 'src/sections/formField/form-field-list-view';


// ----------------------------------------------------------------------

export const metadata = {title: `Service Categories - ${CONFIG.appName}`};


export default function KycFormFieldSection() {
  return <FormFieldListView/>;
}
