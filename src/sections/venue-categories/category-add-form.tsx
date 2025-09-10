import useHandleError from 'src/hooks/useHandleError';

import { uploadService, venueCategoryService } from 'src/request';

import { useSnackbar } from 'src/components/snackbar';
import SideDrawerForm from 'src/components/SideDrawerForm';
import { FormElementTypes } from 'src/components/FormElementV2/types/FormElementTypes';

type Props = {
  open: boolean;
  onSubmit: VoidFunction;
  onClose: VoidFunction;
  data?: any;
};

export default function CategoryAddForm({ data, open, onClose, onSubmit }: Props) {
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();

  const handleSubmit = async (formData: any) => {
    try {
      if (!formData.description?.trim()) {
        enqueueSnackbar('Description is required', { variant: 'error' });
        return;
      }

      if (!formData.slug?.trim()) {
        enqueueSnackbar('Slug is required', { variant: 'error' });
        return;
      }

      let imageKey = formData.image;

      // ✅ Only upload if new image is selected
      if (formData.image instanceof File) {
        const imageFormData = new FormData();
        imageFormData.append('file', formData.image);
        imageFormData.append('type', 'category');

        const response = await uploadService.createMultiPart(imageFormData);

        if (response?.key) {
          imageKey = response.key;
        } else {
          enqueueSnackbar('Image upload failed', { variant: 'error' });
          return;
        }
      }

      const payload = {
        ...formData,
        image: imageKey,
      };

      if (data?._id) {
        await venueCategoryService.patch(data._id, payload);
        enqueueSnackbar('Category updated successfully', { variant: 'success' });
      } else {
        await venueCategoryService.create(payload);
        enqueueSnackbar('Category created successfully', { variant: 'success' });
      }

      onClose();
      onSubmit();
    } catch (error) {
      handleError()(error);
    }
  };

  const fields = [
    {
      name: 'image',
      type: FormElementTypes.FLD_TYPE_FILE,
      label: 'Image',
    },
    {
      name: 'name',
      type: FormElementTypes.FLD_TYPE_TEXT,
      label: 'Name',
    },
    {
      name: 'description',
      type: FormElementTypes.FLD_TYPE_TEXT,
      label: 'Description',
      required: true,
    },
    {
      name: 'slug',
      type: FormElementTypes.FLD_TYPE_SLUG,
      label: 'Slug',
      required: true,
    },
  ];

  return (
    <SideDrawerForm
      open={open}
      onClose={onClose}
      title={data ? 'Edit Venue Category' : 'Add Venue Category'}
      buttonLabel="Submit"
      fields={fields}
      onSubmit={handleSubmit}
      defaultValue={data}
    />
  );
}
