import * as React from "react";

import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";

import {Iconify} from "../../iconify";
import {useBoolean} from "../../../hooks/use-boolean";
import {RHFTextField} from "../../hook-form/rhf-text-field";

const PasswordInput = ({name, ...props}) => {
  const password = useBoolean();
  return (
    <RHFTextField
      name={name}
      type={password.value ? 'text' : 'password'}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton onClick={password.onToggle} edge="end">
              <Iconify
                icon={password.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'}
              />
            </IconButton>
          </InputAdornment>
        ),
      }}
      {...props}
    />
  );
};


export default PasswordInput;
