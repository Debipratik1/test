import type { MuiOtpInputProps } from 'mui-one-time-password-input';

import { useState } from 'react';
import { MuiOtpInput } from 'mui-one-time-password-input';
import { Controller, useFormContext } from 'react-hook-form';

import FormHelperText from '@mui/material/FormHelperText';

type RHFCodesProps = MuiOtpInputProps & {
  name: string;
};

export function RHFCode({ name, ...other }: RHFCodesProps) {
  const { control, setValue, trigger } = useFormContext();
  const [localValue, setLocalValue] = useState('');

  return (
    <Controller
      name={name}
      control={control}
      render={({ fieldState: { error } }) => (
        <div>
          <MuiOtpInput
            value={localValue}
            onChange={(newValue) => {
              setLocalValue(newValue);
              setValue(name, newValue, { shouldValidate: false });
            }}
            onBlur={() => trigger(name)}
            length={6}
            gap={1.5}
            TextFieldsProps={{
              error: !!error,
              placeholder: '-',
            }}
            {...other}
          />

          {error && (
            <FormHelperText sx={{ px: 2 }} error>
              {error.message}
            </FormHelperText>
          )}
        </div>
      )}
    />
  );
}
