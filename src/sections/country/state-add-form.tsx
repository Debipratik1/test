import useHandleError from 'src/hooks/useHandleError';

import { countryService } from 'src/request';

import { useSnackbar } from 'src/components/snackbar';
import SideDrawerForm from 'src/components/SideDrawerForm';
import { FormElementTypes } from 'src/components/FormElementV2/types/FormElementTypes';


// ----------------------------------------------------------------------



type Props = {
  open: boolean;
  onSubmit: VoidFunction;
  onClose: VoidFunction;
  data?: any;
};

export default function StateAddForm({ data, open, onClose, onSubmit }: Props) {
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();

  const handleSubmit = async (formData: any) => {
    try {
      // formData.role = UserRole.VENDOR_ADMIN;
      if (data) {
        if (formData?.name?.trim() === '') {
          enqueueSnackbar('Country name cannot be empty', { variant: 'error' });
          return;
        }

        await countryService.patch(data?._id, formData);
        enqueueSnackbar('Country details updated successfully', { variant: 'success' });
        onClose();
        onSubmit();
      } else {
        if (formData?.name?.trim() === '') {
          enqueueSnackbar('Country name cannot be blank', { variant: 'error' });
          return;
        }

        await countryService.create(formData);
        enqueueSnackbar('Country Created successfully', { variant: 'success' });
        onClose();
        onSubmit();
      }
    } catch (error) {
      handleError()(error);
    }
  };


  const fields = [
    {
      name: 'name',
      type: FormElementTypes.FLD_TYPE_TEXT,
      label: 'Country Name',
      required: true,
      autoFocus: true,
    }
  ];



  return (
    <SideDrawerForm
      open={open}
      onClose={onClose}
      title={data ? 'Edit Country' : 'Add Country'}
      buttonLabel="Submit"
      fields={fields}
      onSubmit={handleSubmit}
      defaultValue={data}
    />
  );
}
