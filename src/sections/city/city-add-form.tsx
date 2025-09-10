import useHandleError from 'src/hooks/useHandleError';

import { cityService } from 'src/request';

import { useSnackbar } from 'src/components/snackbar';
import SideDrawerForm from 'src/components/SideDrawerForm';
import { FormElementTypes } from 'src/components/FormElementV2/types/FormElementTypes';


// ----------------------------------------------------------------------



type Props = {
  open: boolean;
  onSubmit: VoidFunction;
  onClose: VoidFunction;
  data?: any;
  stateId?: string;
};

export default function CityAddForm({ data, open, onClose, onSubmit, stateId }: Props) {
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();

  const handleSubmit = async (formData: any) => {
    try {
      // formData.role = UserRole.VENDOR;

      if (!data && stateId) {
        formData.state = stateId;
      }

      if (data) {
        if (formData?.name?.trim() === '') {
          enqueueSnackbar('City name cannot be empty', { variant: 'error' });
          return;
        }

        await cityService.patch(data?._id, formData);
        enqueueSnackbar('City details updated successfully', { variant: 'success' });
        onClose();
        onSubmit();
      } else {
        if (formData?.name?.trim() === '') {
          enqueueSnackbar('City name cannot be blank', { variant: 'error' });
          return;
        }

        await cityService.create(formData);
        enqueueSnackbar('City Created successfully', { variant: 'success' });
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
      label: 'City Name',
      required: true,
      autoFocus: true,
    }
  ];



  return (
    <SideDrawerForm
      open={open}
      onClose={onClose}
      title={data ? 'Edit City' : 'Add City'}
      buttonLabel="Submit"
      fields={fields}
      onSubmit={handleSubmit}
      defaultValue={data}
    />
  );
}
