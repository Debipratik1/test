import useHandleError from 'src/hooks/useHandleError';

import { uploadService, bannerServices } from 'src/request';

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

export default function BannerAddForm({ data, open, onClose, onSubmit }: Props) {
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();

  const handleSubmit = async (formData: any) => {
    try {
      let bannerImageKey = formData.image;

      if (formData.image instanceof File) {
        const imageFormData = new FormData();
        imageFormData.append('file', formData.image);
        imageFormData.append('type', 'contest');

        const response = await uploadService.createMultiPart(imageFormData);

        if (response?.key) {
          bannerImageKey = response.key;
        } else {
          enqueueSnackbar('Banner upload failed', { variant: 'error' });
          return;
        }
      }
 const { description, path } = formData;
      const payload = {
        description,
        path,
        image: bannerImageKey,
      };

      if (data?._id) {
        await bannerServices.patch(data._id, payload);
        enqueueSnackbar('Banner updated successfully', { variant: 'success' });
      } else {
        await bannerServices.create(payload);
        enqueueSnackbar('Banner created successfully', { variant: 'success' });
      }

      onClose();
      onSubmit();
    } catch (error) {
      handleError()(error);
    }
  };

  return (
    <SideDrawerForm
      open={open}
      onClose={onClose}
      title={data ? 'Edit Banner' : 'Add Banner'}
      buttonLabel="Submit"
      defaultValue={data}
      onSubmit={handleSubmit}
      fields={[
        {
          name: 'image',
          type: FormElementTypes.FLD_TYPE_FILE,
          label: 'Image',
          autoFocus: true,
        },
        {
          name: 'description',
          type: FormElementTypes.FLD_TYPE_TEXT,
          label: 'Description',
          required: true,
        },
        {
          name: 'path',
          type: FormElementTypes.FLD_TYPE_TEXT,
          label: 'Path',
          required: true,
        },
      ]}
    />
  );
}
