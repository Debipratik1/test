
import { FormElementTypes } from "src/components/FormElementV2/types/FormElementTypes";

export const FormFieldOptions = [
  {value: FormElementTypes.FLD_TYPE_TEXT, label: 'Text'},
  {value: FormElementTypes.FLD_TYPE_SLUG, label: 'Slug'},
  {value: FormElementTypes.FLD_TYPE_AVATAR, label: 'Avatar'},
  {value: FormElementTypes.FLD_TYPE_EMAIL, label: 'Email'},
  {value: FormElementTypes.FLD_TYPE_NUMBER, label: 'Number'},
  {value: FormElementTypes.FLD_TYPE_PHONE, label: 'Phone'},
  {value: FormElementTypes.FLD_TYPE_TEXTAREA, label: 'Long Text'},
  {value: FormElementTypes.FLD_TYPE_PASSWORD, label: 'Password'},
  {value: FormElementTypes.FLD_TYPE_OPTION, label: 'Option (Single Select)'},
  {value: FormElementTypes.FLD_TYPE_OPTION_MULTI, label: 'Option (Multi Select)'},
  {value: FormElementTypes.FLD_TYPE_SWITCH, label: 'Switch'},
  {value: FormElementTypes.FLD_TYPE_FILE, label: 'File (Single File)'},
  {value: FormElementTypes.FLD_TYPE_FILE_MULTI, label: 'File (Multi Files)'},
  // {value: FormElementTypes.FLD_TYPE_RICH_TEXT, label: 'Rich Text Editor'},
  {value: FormElementTypes.FLD_TYPE_DATE, label: 'Date Picker'},
  {value: FormElementTypes.FLD_TYPE_TIME, label: 'Time Picker'},
  {value: FormElementTypes.FLD_TYPE_DATE_TIME, label: 'Date Time Picker'},
];
