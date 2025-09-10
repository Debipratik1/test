import useHandleError from 'src/hooks/useHandleError';

import { uploadService, amenitiesService } from 'src/request';

import { useSnackbar } from 'src/components/snackbar';
import SideDrawerForm from 'src/components/SideDrawerForm';
import { FormElementTypes } from 'src/components/FormElementV2/types/FormElementTypes';

import { UserRole } from '../../constants/UserRole';

// ----------------------------------------------------------------------



type Props = {
  open: boolean;
  onSubmit: VoidFunction;
  onClose: VoidFunction;
  data?: any;
};

export default function AmenitiesAddForm({ data, open, onClose, onSubmit }: Props) {
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();

const handleSubmit = async (formData: any) => {
  try {
    formData.role = UserRole.VENDOR;

    const name = formData?.name?.trim();
    if (!name) {
      enqueueSnackbar('Amenities name cannot be blank', { variant: 'error' });
      return;
    }

    let logoKey = formData.logo;

    if (formData.logo instanceof File) {
      const imageFormData = new FormData();
      imageFormData.append('file', formData.logo);
      imageFormData.append('type', 'contest');

      const response = await uploadService.createMultiPart(imageFormData);
      if (response?.key) {
        logoKey = response.key;
      } else {
        enqueueSnackbar('Logo upload failed', { variant: 'error' });
        return;
      }
    }

    const payload = {
      ...formData,
      logo: logoKey,
    };

    if (data?._id) {
      await amenitiesService.patch(data._id, payload);
      enqueueSnackbar('Amenities details updated successfully', { variant: 'success' });
    } else {
      await amenitiesService.create(payload);
      enqueueSnackbar('Amenities created successfully', { variant: 'success' });
    }

    onClose();
    onSubmit();
  } catch (error) {
    handleError()(error);
  }
};


  const fields = [
    {
      name: 'logo',
      type: FormElementTypes.FLD_TYPE_FILE,
      label: 'Logo',
      autoFocus: true,
    },
    {
      name: 'name',
      type: FormElementTypes.FLD_TYPE_TEXT,
      label: 'Amenity Name',
      required: true,
      autoFocus: true,
    }
  ];



  return (
    <SideDrawerForm
      open={open}
      onClose={onClose}
      title={data ? 'Edit Amenities' : 'Add Amenities'}
      buttonLabel="Submit"
      fields={fields}
      onSubmit={handleSubmit}
      defaultValue={data}
    />
  );
}
