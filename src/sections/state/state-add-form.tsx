import useHandleError from 'src/hooks/useHandleError';

import { stateService } from 'src/request';

import { useSnackbar } from 'src/components/snackbar';
import SideDrawerForm from 'src/components/SideDrawerForm';
import { FormElementTypes } from 'src/components/FormElementV2/types/FormElementTypes';


// ----------------------------------------------------------------------



type Props = {
  open: boolean;
  onSubmit: VoidFunction;
  onClose: VoidFunction;
  data?: any;
  countryId?: string;
};

export default function StateAddForm({ data, open, onClose, onSubmit, countryId }: Props) {
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();

  const handleSubmit = async (formData: any) => {
    try {
      // formData.role = UserRole.VENDOR;

       if (!data && countryId) {
        formData.country = countryId;
      }

      if (data) {
        if (formData?.name?.trim() === '') {
          enqueueSnackbar('State name cannot be empty', { variant: 'error' });
          return;
        }

        await stateService.patch(data?._id, formData);
        enqueueSnackbar('State details updated successfully', { variant: 'success' });
        onClose();
        onSubmit();
      } else {
        if (formData?.name?.trim() === '') {
          enqueueSnackbar('State name cannot be blank', { variant: 'error' });
          return;
        }

        await stateService.create(formData);
        enqueueSnackbar('State Created successfully', { variant: 'success' });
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
      label: 'State Name',
      required: true,
      autoFocus: true,
    }
  ];



  return (
    <SideDrawerForm
      open={open}
      onClose={onClose}
      title={data ? 'Edit State' : 'Add State'}
      buttonLabel="Submit"
      fields={fields}
      onSubmit={handleSubmit}
      defaultValue={data}
    />
  );
}
