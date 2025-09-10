import type { ISalesPersons } from 'src/types/sales-persons';

import { useState } from 'react';
import { enqueueSnackbar } from 'notistack';

import useHandleError from 'src/hooks/useHandleError';

import { uploadService, appUserService } from 'src/request';

import SideDrawerForm from 'src/components/SideDrawerForm';
import { FormElementTypes } from 'src/components/FormElementV2/types/FormElementTypes';

type Props = {
  open: boolean;
  onSubmit: VoidFunction;
  onClose: VoidFunction;
  data?: ISalesPersons;
};

export default function UserAddForm({ open, onClose, onSubmit, data }: Props) {
  const handleError = useHandleError();
  const profileUrl = data?.profile
    ? `${process.env.NEXT_PUBLIC_S3_URL}/${data.profile}`
    : null;

  const [loading, setLoading] = useState(false);


  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files ? event.target.files[0] : null;
    if (!file) {
      data.profile = "";
    }
  };
  const formatFieldName = (str: string) => {
    if (str === 'firstName') {
      return 'First Name';
    } if (str === 'lastName') {
      return 'Last Name';
    } if (str === 'phone') {
      return 'Phone Number';
    }
    return str; // Default case
  };

  const handleSubmit = async (formData: any) => {
    try {
      const requiredFields = ['firstName', 'lastName', 'phone'];
      for (const field of requiredFields) {
        if (!formData[field] || formData[field].trim() === '') {
          enqueueSnackbar(`${formatFieldName(field)} is required and cannot be blank`, { variant: 'error' });
          return;
        }
      }
  
      let imageUrl = data?.profile; 
      const file = formData.profile;
  
      if (file === null || file === undefined) {
        imageUrl = ""; 
      } else if (file instanceof File) {
        if (!file.type?.startsWith('image/')) {
          enqueueSnackbar('Please upload an image file', { variant: 'error' });
          return;
        }
        setLoading(true);
        const imageFormData = new FormData();
        imageFormData.append('file', file);
        imageFormData.append('type', 'appUser');
        const response = await uploadService.createMultiPart(imageFormData);
        if (response?.key) {
          imageUrl = response.key;
        }
        setLoading(false);
      }
  
      const updatedData = {
        ...formData,
        profile: imageUrl,
      };
  
      if (data) {
        await appUserService.patch(data._id, updatedData);
        enqueueSnackbar('Employee details updated successfully', { variant: 'success' });
      } else {
        enqueueSnackbar('No user data found to update', { variant: 'error' });
      }
      onSubmit();
      onClose();
    } catch (error) {
      handleError()(error);
    }
  };

  
  return (
    <SideDrawerForm
      open={open}
      onClose={onClose}
      title={data ? 'Edit User' : 'Add User'}
      buttonLabel="Submit"
      defaultValue={{
        ...data,
        profile: data?.profile ? `${process.env.NEXT_PUBLIC_S3_URL}${data.profile}` : null,
      }}
      fields={[
        {
          type: FormElementTypes.FLD_TYPE_FILE,
          label: 'Profile Image',
          name: 'profile',
          preview: data?.profile ? `${process.env.NEXT_PUBLIC_S3_URL}${data.profile}` : null,
          accept: 'image/*',
          onChange: handleFileChange,
        },
        {
          name: 'firstName',
          type: FormElementTypes.FLD_TYPE_TEXT,
          label: 'First Name',
          required: true,
          autoFocus: true,
        },
        {
          name: 'middleName',
          type: FormElementTypes.FLD_TYPE_TEXT,
          label: 'Middle Name',
        },
        {
          name: 'lastName',
          type: FormElementTypes.FLD_TYPE_TEXT,
          label: 'Last Name',
          required: true,
        },
        {
          name: 'email',
          type: FormElementTypes.FLD_TYPE_EMAIL,
          label: 'Email',
          required: true,
        },
        {
          name: 'dateOfBirth',
          type: FormElementTypes.FLD_TYPE_DATE,
          label: 'Date of Birth',
        },
        {
          name: 'gender',
          type: FormElementTypes.FLD_TYPE_OPTION,
          label: 'Gender',
          options: [
            { label: 'Male', value: 'M' },
            { label: 'Female', value: 'F' },
            { label: 'Other', value: 'O' },
          ],
        },
        {
          name: 'phone',
          type: FormElementTypes.FLD_TYPE_PHONE,
          label: 'Phone Number',
          required: true,
        },
        {
          name: 'jacketSize',
          type: FormElementTypes.FLD_TYPE_OPTION,
          label: 'Jacket Size', 
          options: [
            { label: 'XS', value: 'XS' },
            { label: 'S', value: 'S' },
            { label: 'M', value: 'M' },
            { label: 'L', value: 'L' },
            { label: 'XL', value: 'XL' },
            { label: 'XXL', value: 'XXL' },
            { label: 'XXXL', value: 'XXXL' },
          ],
        },
        {
          name: 'tShirtSize',
          type: FormElementTypes.FLD_TYPE_OPTION,
          label: 'T-Shirt Size',
          options: [
            { label: 'XS', value: 'XS' },
            { label: 'S', value: 'S' },
            { label: 'M', value: 'M' },
            { label: 'L', value: 'L' },
            { label: 'XL', value: 'XL' },
            { label: 'XXL', value: 'XXL' },
            { label: 'XXXL', value: 'XXXL' },
          ],
        },
      ]}
      onSubmit={handleSubmit}
    />
  );
}
