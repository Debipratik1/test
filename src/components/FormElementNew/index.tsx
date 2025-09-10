// import {GridProps} from "@mui/material/Grid/Grid";
import type { StackProps } from '@mui/material/Stack/Stack';
import type { Grid2Props as GridProps } from '@mui/material/Unstable_Grid2';

import React, { useEffect } from 'react';
import { useForm, useFormContext } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';

import useFormSchema from './useFormSchema';
import FormInputElement from './FormInputElement';
import { FormElementTypes } from './types/FormElementTypes';
import { Form as FormProvider } from '../hook-form/form-provider';

import type FormElement from './types/FormElement';

declare type FormElementProps = {
  fields: FormElement[];
  defaultValue?: { [key: string]: any };
  onSubmit?: (values: { [key: string]: any }, { reset }: { reset: any }) => Promise<any>;
  grid?:
    | boolean
    | {
        container?: GridProps;
        item?: GridProps;
      };
};


const FormElementNew = ({ fields, defaultValue = {} }: FormElementProps) => {
  const { control, setValue } = useFormContext();

  useEffect(() => {
    if (!fields || !defaultValue) return;

    fields.forEach(f => {
      if (defaultValue[f.key] !== undefined) {
        setValue(f.key, defaultValue[f.key]);
      }
    });
  }, [fields, defaultValue, setValue]);

  
  return (
    <Box width="100%">
      <Grid container spacing={2}>
        {fields.map(({ required, ...each }) => (
          <FormInputElement
            gridConfig={{ item: { xs: 12 } }}
            {...each}
            key={each.name}
            control={control}
          />
        ))}
      </Grid>
    </Box>
  );
};

export default React.memo(FormElementNew);
