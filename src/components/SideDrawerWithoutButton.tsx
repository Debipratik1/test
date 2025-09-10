import type FormElement from 'src/components/FormElementV2/types/FormElement';

import {useState, useEffect} from 'react';

import FormElementV2 from 'src/components/FormElementV2';

import SideDrawer from './SideDrawer';
// import FormElement, { FormFields } from './FormElement';

const SideDrawerV2 = ({
                        title,
                        defaultValue,
                        fields,
                        onSubmit,
                        buttonLabel,
                        open,
                        onClose,
                      }: {
  title: string;
  defaultValue: any;
  fields: FormElement[];
  onSubmit?: (values: { [key: string]: any }, {reset}: { reset: any }) => Promise<any>;
  buttonLabel?: string;
  open: boolean;
  onClose: VoidFunction;
}) => {
  const [render, setRender] = useState(false);

  useEffect(() => {
    if (open) {
      const timeId = setTimeout(() => {
        setRender(true);
      }, 150);

      return () => clearTimeout(timeId);
    }
    setRender(false);

  }, [open]);

  return (
    <SideDrawer title={title} open={open} onClose={onClose} width={320}>
      {render && (
        <FormElementV2
          // defaultValue={defaultValue}
          // fields={fields}
          // onSubmit={onSubmit}
          // submit={{ label: buttonLabel, variant: 'contained', color: 'primary' }}
        />
      )}
    </SideDrawer>
  );
};

export default SideDrawerV2;
