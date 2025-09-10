// import {GridProps} from "@mui/material/Grid/Grid";
import type { StackProps } from '@mui/material/Stack/Stack';
import type { ButtonProps } from '@mui/material/Button/Button';
import type { Grid2Props as GridProps } from '@mui/material/Unstable_Grid2';

import React, { Fragment } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import { LoadingButton } from '@mui/lab';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';

import useFormSchema from './useFormSchema';
import FormInputElement from './FormInputElement';
import { FormElementTypes } from './types/FormElementTypes';
import { Form as FormProvider } from '../hook-form/form-provider';

import type FormElement from './types/FormElement';

declare type FormElementProps = {
  fields: FormElement[];
  defaultValue?: {
    [key: string]: any;
  };
  submit?: {
    label?: string;
    grid?: GridProps;
  } & ButtonProps;
  onSubmit?: (values: { [key: string]: any }, { reset }: { reset: any }) => Promise<any>;
  grid?:
    | boolean
    | {
        container?: GridProps;
        item?: GridProps;
      };
};

const modifyDefaultValues = (fields: FormElement[], defaultValue: any) => {
  const defaultValues = { ...defaultValue };

  fields.map(({ name, type }) => {
    if (type === FormElementTypes.FLD_TYPE_PHONE) {
      if (defaultValues[name]) {
        // if dont have country code then add default country code
        if (defaultValues[name].length === 10) {
          defaultValues[name] = `+91${defaultValues[name]}`;
        }
      }
    }
  });

  return defaultValues;
};

const useFormElement = ({
  fields,
  defaultValue = {},
  submit = {},
  onSubmit,
  grid,
}: FormElementProps) => {
  const shapeObj = useFormSchema(fields);

  const methods = useForm<any>({
    resolver: zodResolver(shapeObj),
    defaultValues: modifyDefaultValues(fields, defaultValue),
  });

  // const NewUserSchema = Yup.object().shape(shapeObj);

  // const methods = useForm({
  //   resolver: yupResolver(NewUserSchema),
  //   defaultValues: defaultValue,
  // });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const submitHandler = handleSubmit(async (values) => {
    return onSubmit?.(values, { reset }).catch((error) => {
      throw error;
    });
  });

  const { label: submitLabel, grid: submitGrid = { xs: 12 }, ...buttonProps } = submit;

  const MainContainer = (props: GridProps | StackProps) =>
    grid ? (
      <Grid
        {...(typeof grid === 'object' ? grid.container : {})}
        {...props}
        container
        spacing={2}
      />
    ) : (
      <Stack gap={2} {...props} />
    );

  const ButtonContainer = (props: any) =>
    grid ? <Stack direction="row" justifyContent="end" {...props} /> : <Fragment {...props} />;

  return {
    Provider: ({ children }: { children: React.ReactNode }) => (
      <FormProvider methods={methods} onSubmit={submitHandler}>
        {children}
      </FormProvider>
    ),
    Form: () => (
      <MainContainer>
        {/* eslint-disable-next-line @typescript-eslint/no-unused-vars */}
        {fields.map(({ required, ...each }) => (
          <FormInputElement gridConfig={grid} {...each} key={each.name} />
        ))}
      </MainContainer>
    ),
    Submit: () => (
      <ButtonContainer>
        <LoadingButton
          fullWidth={!grid}
          variant="contained"
          size="large"
          {...buttonProps}
          type="submit"
          loading={isSubmitting}
          color="primary"
        >
          {submitLabel || 'Submit'}
        </LoadingButton>
      </ButtonContainer>
    ),
  };
};

const FormElementV2 = (props: FormElementProps): React.ReactNode => {
  const { Provider, Form, Submit } = useFormElement(props);

  return (
    <Box width="100%">
      <Box mb={2} />
      <Provider>
        <Form />
        <Box mb={2} />
        <Submit />
        <Box mb={2} />
      </Provider>
    </Box>
  );
};

export default React.memo(FormElementV2);