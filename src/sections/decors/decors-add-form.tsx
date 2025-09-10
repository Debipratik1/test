import type { FieldErrors } from "react-hook-form";
import { useEffect, useState } from "react";
import { useSnackbar } from "notistack";
import { useForm, Controller, FormProvider } from "react-hook-form";
import {
  Button,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
} from "@mui/material";
import useHandleError from "src/hooks/useHandleError";
import { useUser } from "src/contexts/user-context";
import { uploadService, decorService } from "src/request";
import { FileUploadMultiple } from "src/components/FormElementV2/CustomFields/file-upload";
import EventCategoryAutocomplete from "src/components/autocompletes/event-category-auto-complete";
import { FileUploadSingle, FileUploadMultiple } from 'src/components/FormElementV2/CustomFields/file-upload';
import { LoadingButton } from '@mui/lab';
import config from "src/lib";
import AvatarUpload from "src/components/FormElementV2/CustomFields/avatar-upload";

type FormValues = {
  name: string;
  description: string;
  eventCategories: string[];
  price: string;
  thumbnail: File | { path: string; preview: string } | null;
  media: (File | { path: string; preview: string })[];
  beforeImage: File | { path: string; preview: string } | null;
  afterImage: File | { path: string; preview: string } | null;
};

type Props = {
  open: boolean;
  onSubmit: VoidFunction;
  onClose: VoidFunction;
  data?: any;
};

export default function DecorAddForm({ open, onClose, onSubmit, data }: Props) {
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const methods = useForm<FormValues>({
    defaultValues: {
      name: '',
      description: '',
      eventCategories: [],
      price: '',
      thumbnail: null,
      media: [],
      beforeImage: null,
      afterImage: null,
    },
    mode: 'onSubmit',
  });

  const { handleSubmit, reset, control } = methods;

  const onError = (errors: FieldErrors<FormValues>) => {
    const firstError = Object.values(errors)[0];
    enqueueSnackbar(firstError?.message || 'Please fill all required fields', { variant: 'error' });
  };

  useEffect(() => {
    if (data && open) {
      reset({
        name: data.name || '',
        description: data.description || '',
        eventCategories: data.eventCategories || [],
        price: data.price || '',
      });

      if (data?.thumbnail) {
        methods.setValue('thumbnail', {
          path: data.thumbnail,
          preview: `${config?.cdnUrl}${data.thumbnail}`,
        });
      }

      if (data?.media?.length > 0) {
        methods.setValue(
          'media',
          data.media.map((imgPath: string) => ({
            path: imgPath,
            preview: `${config?.cdnUrl}${imgPath}`,
          }))
        );
      }

      if (data?.beforeImage) {
        methods.setValue('beforeImage', {
          path: data.beforeImage,
          preview: `${config?.cdnUrl}${data.beforeImage}`,
        });
      }

      if (data?.afterImage) {
        methods.setValue('afterImage', {
          path: data.afterImage,
          preview: `${config?.cdnUrl}${data.afterImage}`,
        });
      }
    } else if (open) {
      reset();
    }
  }, [data, open, reset, methods]);

  const uploadSingleImage = async (image: any) => {
    if (image instanceof File) {
      const form = new FormData();
      form.append('file', image);
      form.append('type', 'decor');
      const res = await uploadService.createMultiPart(form);
      return res?.key || '';
    } else if (typeof image === 'object' && image?.path) {
      return image.path;
    }
    return '';
  };

  const onFormSubmit = async (formData: FormValues) => {
    setIsSubmitting(true);
    try {
      const trimmedName = formData.name.trim();

      if (trimmedName === '') {
        enqueueSnackbar('Name is required', { variant: 'error' });
        return;
      }

      if (!formData.thumbnail) {
        enqueueSnackbar('Thumbnail is required', { variant: 'error' });
        return;
      }

      // if (!formData.media || formData.media.length === 0) {
      //   enqueueSnackbar('At least one media file is required', { variant: 'error' });
      //   return;
      // }

      const thumbnailKey = await uploadSingleImage(formData.thumbnail);
      const beforeImageKey = await uploadSingleImage(formData.beforeImage);
      const afterImageKey = await uploadSingleImage(formData.afterImage);

      const mediaKeys: string[] = [];
      if (Array.isArray(formData.media)) {
        for (const media of formData.media) {
          if (media instanceof File) {
            const mediaForm = new FormData();
            mediaForm.append('file', media);
            mediaForm.append('type', 'decor');
            const res = await uploadService.createMultiPart(mediaForm);
            if (res?.key) {
              mediaKeys.push(res.key);
            }
          } else if (typeof media === 'object' && media.path && !media.file) {
            mediaKeys.push(media.path);
          }
        }
      }

      const payload = {
        name: trimmedName,
        description: formData.description,
        price: formData.price,
        eventCategories: formData.eventCategories,
        thumbnail: thumbnailKey,
        media: mediaKeys,
        beforeImage: beforeImageKey,
        afterImage: afterImageKey,
        vendor: user?.vendor?._id,
      };

      if (data?._id) {
        await decorService.patch(data._id, payload);
        enqueueSnackbar('Decor updated successfully', { variant: 'success' });
      } else {
        await decorService.create(payload);
        enqueueSnackbar('Decor created successfully', { variant: 'success' });
      }

      onClose();
      onSubmit();
    } catch (error) {
      handleError()(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{data?._id ? 'Edit Decor' : 'Add Decor'}</DialogTitle>
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onFormSubmit, onError)}>
          <DialogContent dividers>
            <Grid container spacing={2} mt={1}>
              <Grid item xs={12}>
                <Typography gutterBottom>Thumbnail</Typography>
                <AvatarUpload name="thumbnail" label="Image" />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography gutterBottom>Before Image</Typography>
                <FileUploadSingle name="beforeImage" label="Before Image" />
              </Grid>

              <Grid item xs={12} sm={6} >
                <Typography gutterBottom>After Image</Typography>
               <FileUploadSingle name="afterImage" label="After Image" />
              </Grid>

              <Grid item xs={12} md={6}>
                <Controller
                  name="name"
                  control={control}
                  rules={{ required: 'Decor name is required' }}
                  render={({ field }) => (
                    <TextField label="Decor Name" fullWidth {...field} autoFocus />
                  )}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <Controller
                  name="price"
                  control={control}
                  rules={{ required: 'Price is required' }}
                  render={({ field }) => (
                    <TextField label="Price" fullWidth {...field} type="number" />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Controller
                  name="eventCategories"
                  control={control}
                  render={({ field }) => (
                    <EventCategoryAutocomplete {...field} label="Event Categories" showChips />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <TextField label="Description" fullWidth multiline rows={3} {...field} />
                  )}
                />
              </Grid>

              {/* <Grid item xs={12}>
                <Typography gutterBottom>Media</Typography>
                <FileUploadMultiple name="media" required />
              </Grid> */}
            </Grid>
          </DialogContent>

          <DialogActions>
            <Button onClick={onClose}>Cancel</Button>
            <LoadingButton
              type="submit"
              variant="contained"
              color="primary"
              loading={isSubmitting}
            >
              {data?._id ? 'Update' : 'Create'}
            </LoadingButton>
          </DialogActions>
        </form>
      </FormProvider>
    </Dialog>
  );
}
