import {Divider} from "@mui/material";
import MenuItem from "@mui/material/MenuItem";

import {RHFSelect} from "../../hook-form/rhf-select";

import type {RHFSelectProps} from "../../hook-form/rhf-select";

export type SelectInputProps = RHFSelectProps & {
  options: ({ value: string; label?: string, disabled: boolean } | { isDivider: Boolean })[];
};

const SelectInput = ({options, ...props}: SelectInputProps) => (
  <RHFSelect {...props}>
    {
      options.map((option, index) => {
        if (option?.isDivider) {
          return <Divider key={`option-${props.name}-${index}`} sx={{borderStyle: 'dashed'}}/>;
        }
        return <MenuItem key={`option-${props.name}-${index}`} value={option.value}
                         disabled={option.disabled}>{typeof option.label !== "undefined" ? option.label : option.value}</MenuItem>;
      })
    }
    {/* <MenuItem value="">None</MenuItem> */}
    {/* <Divider sx={{ borderStyle: 'dashed' }} /> */}
    {/* {OPTIONS.map((option) => ( */}
    {/*  <MenuItem key={option.value} value={option.label}> */}
    {/*    {option.label} */}
    {/*  </MenuItem> */}
    {/* ))} */}
    {/* { */}
    {/*  options.map((option, index) => { */}
    {/*    if (option?.isDivider) { */}
    {/*      return <Divider key={`option-${props.name}-${index}`} sx={{ borderStyle: 'dashed' }} />; */}
    {/*    } */}
    {/*    return <MenuItem key={`option-${props.name}-${index}`} value={option.value}>{option.label}</MenuItem>; */}
    {/*  }) */}
    {/* } */}
  </RHFSelect>
);

export default SelectInput;
