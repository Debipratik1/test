import type {ZodTypeAny} from "zod/lib/types";
import type {GridProps} from "@mui/material/Grid/Grid";
import type {TextFieldProps} from "@mui/material/TextField";

import type {PhoneInputProps} from "../../phone-input";
import type {FormElementTypes} from "./FormElementTypes";
import type SelectInput from "../CustomFields/select-input";
import type {RHFMultiSelectProps} from "../../hook-form/rhf-select";
import type {RHFUploadProps, RHFUploadAvatarProps} from "../../hook-form/rhf-upload";

type RHFTextFieldProps = TextFieldProps;

type RHFPhoneFieldProps = Omit<PhoneInputProps, 'value' | 'onChange'>;

export declare type FormInputElementProps =
  | ({
  type:
    | FormElementTypes.FLD_TYPE_TEXT
    | FormElementTypes.FLD_TYPE_SLUG
    | FormElementTypes.FLD_TYPE_EMAIL
    | FormElementTypes.FLD_TYPE_PASSWORD
    | FormElementTypes.FLD_TYPE_NUMBER
    | FormElementTypes.FLD_TYPE_TEXTAREA
} & RHFTextFieldProps)
  | ({
  type: FormElementTypes.FLD_TYPE_PHONE
} & RHFPhoneFieldProps)
  | ({
  type: FormElementTypes.FLD_TYPE_OPTION;
} & SelectInput)
  | ({
  type: FormElementTypes.FLD_TYPE_AVATAR;
} & RHFUploadAvatarProps)
  | ({
  type: FormElementTypes.FLD_TYPE_OPTION_MULTI;
} & RHFMultiSelectProps)
  | ({
  type: FormElementTypes.FLD_TYPE_FILE;
} & RHFUploadProps)
//   | ({
//   type: FormElementTypes.FLD_TYPE_AVATAR;
// } & FormInputAvatarProps)
  | ({
  type: FormElementTypes.FLD_TYPE_SECTION_LABEL;
  name: string;
  description?: string;
})
  ;

declare type FormElement = {
  name: string;
  label: string;
  required?: boolean;
  gridConfig: boolean | {
    container?: GridProps;
    item?: GridProps;
  };
  grid: GridProps;
  fieldValidator?: (zod: typeof zod) => ZodTypeAny;
} & FormInputElementProps;

export default FormElement;
