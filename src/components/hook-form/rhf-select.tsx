import type {ChipProps} from '@mui/material/Chip';
import type {SelectProps} from '@mui/material/Select';
import type {Theme, SxProps} from '@mui/material/styles';
import type {CheckboxProps} from '@mui/material/Checkbox';
import type {TextFieldProps} from '@mui/material/TextField';
import type {InputLabelProps} from '@mui/material/InputLabel';
import type {FormControlProps} from '@mui/material/FormControl';
import type {FormHelperTextProps} from '@mui/material/FormHelperText';

import {Controller, useFormContext} from 'react-hook-form';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';

// ----------------------------------------------------------------------

type RHFSelectProps = TextFieldProps & {
  name: string;
  native?: boolean;
  children: React.ReactNode;
  slotProps?: {
    paper?: SxProps<Theme>;
  };
};

export function RHFSelect({
                            name,
                            native,
                            children,
                            slotProps,
                            helperText,
                            inputProps,
                            InputLabelProps,
                            ...other
                          }: RHFSelectProps) {
  const {control} = useFormContext();

  const labelId = `${name}-select-label`;

  return (
    <Controller
      name={name}
      control={control}
      render={({field, fieldState: {error}}) => (
        <TextField
          {...field}
          select
          fullWidth
          SelectProps={{
            native,
            MenuProps: {PaperProps: {sx: {maxHeight: 220, ...slotProps?.paper}}},
            sx: {textTransform: 'capitalize'},
          }}
          InputLabelProps={{htmlFor: labelId, ...InputLabelProps}}
          inputProps={{id: labelId, ...inputProps}}
          error={!!error}
          helperText={error ? error?.message : helperText}
          {...other}
        >
          {children}
        </TextField>
      )}
    />
  );
}

// ----------------------------------------------------------------------

type RHFMultiSelectProps = FormControlProps & {
  name: string;
  label?: string;
  chip?: boolean;
  checkbox?: boolean;
  placeholder?: string;
  helperText?: React.ReactNode;
  options: {
    label: string;
    value: string;
  }[];
  slotProps?: {
    chip?: ChipProps;
    select: SelectProps;
    checkbox?: CheckboxProps;
    inputLabel?: InputLabelProps;
    formHelperText?: FormHelperTextProps;
  };
};



export function RHFMultiSelect({
  name,
  chip,
  label,
  options,
  checkbox,
  placeholder,
  slotProps,
  helperText,
  ...other
}: RHFMultiSelectProps) {
  const { control } = useFormContext();
  const labelId = `${name}-select-label`;

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={[]}
      render={({ field, fieldState: { error } }) => (
        <FormControl error={!!error} fullWidth {...other}>
          {/* Always show label if provided */}
          {label && (
            <InputLabel id={labelId} shrink>
              {label}
            </InputLabel>
          )}

          <Select
            {...field}
            value={field.value || []}
            fullWidth
            multiple
            displayEmpty
            label={label}
            labelId={labelId}
            renderValue={(selected) => {
              const selectedItems = options.filter((item) =>
                (selected as string[]).includes(item.value)
              );

              // Show placeholder if nothing selected
              if (!selectedItems.length && placeholder) {
                return (
                  <Box sx={{ color: 'text.disabled', fontStyle: 'italic' }}>
                    {placeholder}
                  </Box>
                );
              }

              // Show chips if chip=true
              if (chip) {
                return (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selectedItems.map((item) => (
                      <Chip
                        key={item.value}
                        size="small"
                        label={item.label}
                        variant="outlined"
                        {...slotProps?.chip}
                      />
                    ))}
                  </Box>
                );
              }

              // Default: comma separated labels
              return selectedItems.map((item) => item.label).join(', ');
            }}
            {...slotProps?.select}
            inputProps={{ id: labelId, ...slotProps?.select?.inputProps }}
          >
            {options.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {checkbox && (
                  <Checkbox
                    size="small"
                    disableRipple
                    checked={(field.value || []).includes(option.value)}
                    {...slotProps?.checkbox}
                  />
                )}
                {option.label}
              </MenuItem>
            ))}
          </Select>

          {(!!error || helperText) && (
            <FormHelperText error={!!error} {...slotProps?.formHelperText}>
              {error ? error.message : helperText}
            </FormHelperText>
          )}
        </FormControl>
      )}
    />
  );
}

