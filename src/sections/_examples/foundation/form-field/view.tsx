'use client';


import {Stack, Container} from '@mui/material';

import {paths} from 'src/routes/paths';

import FormElementV2 from 'src/components/FormElementV2';
import {CustomBreadcrumbs} from 'src/components/custom-breadcrumbs';
import {FormElementTypes} from 'src/components/FormElementV2/types/FormElementTypes';

import {ComponentHero} from '../../component-hero';
// import { FormElementTypes } from 'src/components/FormElementV2/types/FormElementTypes';


// ----------------------------------------------------------------------

export function FomrFieldsView() {


  return (
    <>
      <ComponentHero>
        <CustomBreadcrumbs
          heading="Form Fields"
          links={[{name: 'Components', href: paths.components}, {name: 'Form Fields'}]}
        />
      </ComponentHero>

      <Container sx={{py: 5}}>
        <Stack spacing={3}>
          <FormElementV2
            fields={[
              {
                name: 'name',
                type: FormElementTypes.FLD_TYPE_AVATAR,
                label: 'Number',
                required: true,
                autoFocus: true,
              },
              {
                name: 'text',
                type: FormElementTypes.FLD_TYPE_TEXT,
                label: 'Text',
                required: true,
                autoFocus: true,
              },
              {
                name: 'phone',
                type: FormElementTypes.FLD_TYPE_PHONE,
                label: 'Phone',
                defaultValue: ''
              },
              {
                name: 'Text Area',
                type: FormElementTypes.FLD_TYPE_TEXTAREA,
                label: 'Text Area',
                required: true,
                autoFocus: true,
              },
              {
                name: 'pwd',
                type: FormElementTypes.FLD_TYPE_PASSWORD,
                label: 'Password',
                required: true,
                autoFocus: true,
              },
              {
                name: 'password_option',
                type: FormElementTypes.FLD_TYPE_OPTION,
                label: 'Options',
                required: true,
                autoFocus: true,
                options: [
                  {label: 'Option 1', value: 'option1'},
                  {label: 'Option 2', value: 'option2'},
                  {label: 'Option 3', value: 'option3'},
                ],
              },
              {
                name: 'password_option',
                type: FormElementTypes.FLD_TYPE_SWITCH,
                label: 'Switch',
                required: true,
                autoFocus: true,
                options: [
                  {label: 'Option 1', value: 'option1'},
                  {label: 'Option 2', value: 'option2'},
                  {label: 'Option 3', value: 'option3'},
                ],
              },
              {
                name: 'file',
                type: FormElementTypes.FLD_TYPE_FILE,
                label: 'File',
                required: true,
              },

              {
                name: 'datePicker',
                type: FormElementTypes.FLD_TYPE_DATE,
                label: 'Date Picker',
                required: true,
                defaultValue: new Date(),
              },
              // {
              //   name: 'endTime',
              //   type: FormElementTypes.FLD_TYPE_TIME,
              //   label: 'End Time',
              //   defaultValue: new Date(),
              // },
              {
                name: 'dateTimePicker',
                type: FormElementTypes.FLD_TYPE_DATE_TIME,
                label: 'Date Time Picker',
                required: true,
                defaultValue: new Date(),
              },


            ]}
          />
        </Stack>
      </Container>
    </>

  );
}
