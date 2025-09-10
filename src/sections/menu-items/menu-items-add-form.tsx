import type { FieldErrors } from "react-hook-form";

import { useEffect } from "react";
import { useSnackbar } from "notistack";
import { useForm, Controller, FormProvider } from "react-hook-form";

import { Stack, Button, MenuItem, TextField } from "@mui/material";

import useHandleError from "src/hooks/useHandleError";

import { useUser } from "src/contexts/user-context";
import { uploadService, menuItemService } from "src/request";

import SideDrawer from "src/components/SideDrawer";
import { FileUploadSingle } from "src/components/FormElementV2/CustomFields/file-upload";
import EventCategoryAutocomplete from "src/components/autocompletes/event-category-auto-complete";

type Props = {
  open: boolean;
  onSubmit: VoidFunction;
  onClose: VoidFunction;
  data?: any;
};

export default function MenuItemsAddForm({ open, onClose, onSubmit, data }: Props) {
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useUser();

  const methods = useForm<FormValues>({
    defaultValues: {
      name: '',
      dietType: '',
      price: '',
      description: '',
      image: null,
      eventCategories: [],
    },
    mode: 'onSubmit',
  });

  const { handleSubmit, reset, control } = methods;

  const onError = (errors: FieldErrors<FormValues>) => {
    const firstError = Object.values(errors)[0];
    if (firstError?.message) {
      enqueueSnackbar(firstError.message, { variant: 'error' });
    } else {
      enqueueSnackbar('Please fill all required fields', { variant: 'error' });
    }
  };

  useEffect(() => {
    if (data && open) {
      reset({
        name: data.name || '',
        dietType: data.dietType || '',
        price: data.price || '',
        description: data.description || '',
        image: data.image || null,
        eventCategories: data.eventCategories || [],
      });
    } else if (open) {
      reset();
    }
  }, [data, open, reset]);

  const onFormSubmit = async (formData: FormValues) => {
    try {
      const trimmedName = formData.name.trim();
   if (!formData.image) {
        enqueueSnackbar('Image is required', { variant: 'error' });
        return;
      }
      let imageKey = formData.image;

      if (formData.image instanceof File) {
        const form = new FormData();
        form.append('file', formData.image);
        form.append('type', 'contest');

        const response = await uploadService.createMultiPart(form);
        if (response?.key) {
          imageKey = response.key;
        } else {
          enqueueSnackbar('Image upload failed', { variant: 'error' });
          return;
        }
      }

      const payload = {
        ...formData,
        name: trimmedName,
        image: imageKey,
        vendor: user?.vendor?._id,
      };

      if (data?._id) {
        await menuItemService.patch(data._id, payload);
        enqueueSnackbar('Item updated successfully', { variant: 'success' });
      } else {
        await menuItemService.create(payload);
        enqueueSnackbar('Item created successfully', { variant: 'success' });
      }

      onClose();
      onSubmit();
    } catch (error) {
      handleError()(error);
    }
  };

  return (
    <SideDrawer
      open={open}
      onClose={onClose}
      title=  {data?._id ? 'Edit Item' : 'Add Item'}
      footer={
        <Button
          color="primary"
          variant="contained"
          fullWidth
          onClick={handleSubmit(onFormSubmit, onError)}
        >
          {data?._id ? 'Update' : 'Create'}
        </Button>
      }
    >
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onFormSubmit, onError)}>
          <Stack spacing={2} mt={1}>
            <FileUploadSingle name="image" label="Image" />

            <Controller
              name="name"
              control={control}
              rules={{ required: 'Item name is required' }}
              render={({ field }) => (
                <TextField label="Item Name" fullWidth {...field} autoFocus />
              )}
            />

            <Controller
              name="dietType"
              control={control}
              rules={{ required: 'Diet type is required' }}
              render={({ field }) => (
                <TextField select label="Diet Type" fullWidth {...field}>
                  <MenuItem value="VEG">Veg</MenuItem>
                  <MenuItem value="NON_VEG">Non-Veg</MenuItem>
                </TextField>
              )}
            />

            <Controller
              name="price"
              control={control}
              rules={{ required: 'Price is required' }}
              render={({ field }) => (
                <TextField type="number" label="Price" fullWidth {...field} />
              )}
            />

            <Controller
              name="description"
              control={control}
              rules={{ required: 'Description is required' }}
              render={({ field }) => (
                <TextField label="Description" fullWidth multiline rows={3} {...field} />
              )}
            />

            {/* <Controller
              name="eventCategories"
              control={control}
              render={({ field }) => (
                <EventCategoryAutocomplete {...field} label="Event Category" showChips />
              )}
            /> */}
          </Stack>
        </form>
      </FormProvider>
    </SideDrawer>
  );
}
