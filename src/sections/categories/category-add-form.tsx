import useHandleError from 'src/hooks/useHandleError';

import { uploadService, categoryService, eventCategoryService, venueCategoryService } from 'src/request';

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
      if (!formData.type && !data?._id) {
        enqueueSnackbar('Category type is required', { variant: 'error' });
        return;
      }

      if (!formData.description?.trim()) {
        enqueueSnackbar('Description is required', { variant: 'error' });
        return;
      }

      if (!formData.slug?.trim()) {
        enqueueSnackbar('Slug is required', { variant: 'error' });
        return;
      }

      let imageKey = formData.image;

      // ✅ Upload only if it's a new File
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



      const service =
        formData.type === 'SERVICE'
          ? categoryService
          : formData.type === 'VENUE'
            ? venueCategoryService
            : eventCategoryService;

      const { type, ...rest } = formData;

      const payload = {
        ...rest,
        image: imageKey,
      };

      if (data?._id) {
        await service.patch(data._id, payload);
        enqueueSnackbar(`Category updated successfully`, { variant: 'success' });
      } else {
        await service.create(payload);
        enqueueSnackbar(`Category created successfully`, { variant: 'success' });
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
    ...(!data
      ? [
        {
          name: 'type',
          type: FormElementTypes.FLD_TYPE_OPTION,
          label: 'Category Type',
          required: true,
          options: [
            { label: 'Service', value: 'SERVICE' },
            { label: 'Venue', value: 'VENUE' },
            { label: 'Event', value: 'EVENT' },
          ],

        },
      ]
      : []),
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
      title={data ? 'Edit Category' : 'Add Category'}
      buttonLabel="Submit"
      fields={fields}
      onSubmit={handleSubmit}
      defaultValue={data}
    />
  );
}
