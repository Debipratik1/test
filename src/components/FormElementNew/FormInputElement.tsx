import * as React from 'react';
import dynamic from 'next/dynamic';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';

import { RHFSwitch } from '../hook-form/rhf-switch';
// import {RHFSelect} from "../hook-form/rhf-select";
import SelectInput from './CustomFields/select-input';
import { RHFCheckbox } from '../hook-form/rhf-checkbox';
// import RichCKEditor from '../hook-form/rhf-ckeditor';
import AvatarUpload from './CustomFields/avatar-upload';
import { RHFMultiSelect } from '../hook-form/rhf-select';
import PasswordInput from './CustomFields/password-input';
import { RHFTextField } from '../hook-form/rhf-text-field';
import { FormElementTypes } from './types/FormElementTypes';
import { RHFPhoneInput } from '../hook-form/rhf-phone-input';
import { FileUploadSingle, FileUploadMultiple } from './CustomFields/file-upload';
import { RHFDatePicker, RHFMobileDateTimePicker } from '../hook-form/rhf-date-picker';

import type FormElement from './types/FormElement';

const RichCKEditor = dynamic(() => import('../hook-form/rhf-ckeditor').then((mod) => mod.default), {
  ssr: false,
});

const FormInputElement = ({ type, name, gridConfig, grid, ...props }: FormElement) => {
  const renderElement = () => {
    if (
      type === FormElementTypes.FLD_TYPE_TEXT ||
      type === FormElementTypes.FLD_TYPE_EMAIL ||
      type === FormElementTypes.FLD_TYPE_SLUG
    )
      return <RHFTextField  name={name} {...props} />;

    if (type === FormElementTypes.FLD_TYPE_PASSWORD)
      return <PasswordInput name={name} {...props} />;

    if (type === FormElementTypes.FLD_TYPE_NUMBER)
      return <RHFTextField name={name} {...props} type="number" />;

    if (type === FormElementTypes.FLD_TYPE_PHONE) return <RHFPhoneInput name={name} {...props} />;

    if (type === FormElementTypes.FLD_TYPE_TEXTAREA)
      return <RHFTextField name={name} {...props} multiline rows={4} />;

    if (type === FormElementTypes.FLD_TYPE_AVATAR) return <AvatarUpload name={name} {...props} />;

    if (type === FormElementTypes.FLD_TYPE_OPTION) return <SelectInput name={name} {...props} />;

    if (type === FormElementTypes.FLD_TYPE_OPTION_MULTI)
      return <RHFMultiSelect name={name} {...props} />;

    if (type === FormElementTypes.FLD_TYPE_CHECK_BOX) return <RHFCheckbox name={name} {...props} />;

    if (type === FormElementTypes.FLD_TYPE_SWITCH) return <RHFSwitch name={name} {...props} />;

    if (type === FormElementTypes.FLD_TYPE_FILE) return <FileUploadSingle name={name} {...props} />;

    if (type === FormElementTypes.FLD_TYPE_FILE_MULTI)
      return <FileUploadMultiple name={name} {...props} />;

    if (type === FormElementTypes.FLD_TYPE_DATE) return <RHFDatePicker name={name} {...props} />;

    // if (type === FormElementTypes.FLD_TYPE_RICH_TEXT) return <RHFEditor name={name} {...props} />;

    if (type === FormElementTypes.FLD_TYPE_CK_EDITOR) {
      return <RichCKEditor name={name} {...props} />;
    }

    if (type === FormElementTypes.FLD_TYPE_DATE_TIME)
      return <RHFMobileDateTimePicker name={name} {...props} />;

    // if (type === FormElementTypes.FLD_TYPE_TIME) return <RHFTimePicker name={name} {...props} />;

    if (type === FormElementTypes.FLD_TYPE_SECTION_LABEL)
      return (
        <Box>
          <Typography variant="h6">{name}</Typography>
          {props?.description && <Typography variant="caption">{props?.description}</Typography>}
        </Box>
      );

    return <div>{props.label}</div>;
  };

  if (!gridConfig) {
    return renderElement();
  }

  return <Grid {...(grid || gridConfig.item || { xs: 6, sm: 6, md: 6 })}>{renderElement()}</Grid>;
};

export default FormInputElement;
