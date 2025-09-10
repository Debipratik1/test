import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Box,
  Grid,
  Typography,
  Slider,
  Switch,
} from '@mui/material';
import { useForm, Controller, FormProvider } from 'react-hook-form';
import { useEffect, useState } from 'react';
import VenueAutocomplete from 'src/components/autocompletes/venue-auto-complete';
import MenuAutocomplete from 'src/components/autocompletes/menu-auto-complete';
import { useUser } from 'src/contexts/user-context';
import DecorAutocomplete from 'src/components/autocompletes/decor-auto-complete';
import AddOnsAutocomplete from 'src/components/autocompletes/addOns-auto-complete';
import { packageService, uploadService } from 'src/request';
import { useSnackbar } from 'notistack';
import useHandleError from 'src/hooks/useHandleError';
import { LoadingButton } from '@mui/lab';
import { FileUploadMultiple } from 'src/components/FormElementV2/CustomFields/file-upload';
import config from 'src/lib';

interface PackageFormValues {
  name: string;
  venue: string;
  description: string;
  basePrice: number;
  perPlatePrice: number;
  capacity: [number, number];
  media: (File | string)[];
  allowCustomisation: boolean;
  menu: string;
  decors: string[];
  addOns: string[];
}

interface AddPackageDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: PackageFormValues) => void;
  data?: any;
  venue?: any;
}

export default function AddPackageDialog({ open, onClose, onSubmit, data, venue }: AddPackageDialogProps) {
  const methods = useForm<PackageFormValues>({
    defaultValues: {
      name: '',
      venue: '',
      description: '',
      basePrice: 0,
      perPlatePrice: 0,
      capacity: [0,],
      media: [],
      allowCustomisation: false,
      menu: '',
      decors: [],
      addOns: [],
    },
  });

  const { control, handleSubmit, reset } = methods;
  const { user } = useUser();
  const { enqueueSnackbar } = useSnackbar();
  const handleError = useHandleError();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onFormSubmit = async (formData: PackageFormValues) => {
    setIsSubmitting(true);
    try {
      const trimmedName = formData.name.trim();

      const mediaKeys: string[] = [];
      if (venue?.venue?.capacity?.max && formData.capacity[1] > venue.venue.capacity.max) {
        enqueueSnackbar(`Capacity exceeds venue max limit of ${venue.venue.capacity.max}`, { variant: 'error' });
        setIsSubmitting(false);
        return;
      }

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
        venue: venue?.venue?._id || formData.venue,
        description: formData.description,
        basePrice: formData.basePrice,
        perPlatePrice: formData.perPlatePrice,
        capacity: {
          min: String(formData.capacity[0]),
          max: String(formData.capacity[1]),
        },
        media: mediaKeys,
        allowCustomisation: formData.allowCustomisation,
        menu: formData.menu,
        decors: formData.decors,
        addOns: formData.addOns,
        vendor: user?.vendor?._id,
      };

      if (data?._id) {
        await packageService.patch(data._id, payload);
        enqueueSnackbar('Package updated successfully', { variant: 'success' });
      } else {
        await packageService.create(payload);
        enqueueSnackbar('Package created successfully', { variant: 'success' });
      }

      onClose();
      onSubmit(payload);
    } catch (error) {
      handleError()(error);
    } finally {
      setIsSubmitting(false);
    }
  };


  useEffect(() => {
    if (data) {
      reset({
        name: data.name || '',
        venue: data.venue || '',
        description: data.description || '',
        basePrice: data.basePrice || 0,
        perPlatePrice: data.perPlatePrice || 0,
        capacity: [
          Number(data.capacity?.min || 0),
          Number(data.capacity?.max || 0)
        ],
        allowCustomisation: data.allowCustomisation || false,
        menu: data.menu || '',
        decors: data.decors || [],
        addOns: data.addOns || [],
      });

      const formattedMedia =
        data.media?.length > 0
          ? data.media.map((imgPath: string) => ({
            path: imgPath,
            preview: `${config?.cdnUrl}${imgPath}`,
            file: null,
          }))
          : [];

      methods.setValue('media', formattedMedia);
    } else {
      reset();
      methods.setValue('media', []);
    }

    if (venue?._id) {
      methods.setValue('venue', venue._id);
    }
  }, [data, reset, open, venue, methods]);

  const onFormError = (errors: any) => {
    const firstErrorField = Object.keys(errors)[0];
    const firstError = errors[firstErrorField];
    const message = firstError?.message || 'Please correct the form.';
    enqueueSnackbar(message, { variant: 'error' });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" TransitionProps={{
      onExited: () => {
        reset();
      },
    }}
    >
      <FormProvider {...methods}>
        <DialogTitle>
          <Box display="flex" alignItems="center" justifyContent="space-between" mt={2}>
            {data ? 'Edit Package' : 'Add Package'}
            <FormControlLabel
              label="Allow Customisation"
              control={
                <Controller
                  name="allowCustomisation"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      {...field}
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                      color="primary"
                      size="small"
                    />
                  )}
                />
              }
            />
          </Box>
        </DialogTitle>

        <DialogContent dividers>
          <Box component="form" noValidate sx={{ mt: 1 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FileUploadMultiple name="media" label="Upload Media" />
              </Grid>

              <Grid item xs={12} md={6}>
                <Controller
                  name="name"
                  control={control}
                  rules={{
                    required: 'Package Name is required',
                    minLength: { value: 2, message: 'Please enter package name' },
                  }}
                  render={({ field, fieldState }) => (
                    <TextField
                      label="Package Name"
                      fullWidth
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      {...field}
                    />
                  )}
                />

              </Grid>

              {!venue && (
                <Grid item xs={12} md={6}>
                  <Controller
                    name="venue"
                    control={control}
                    rules={{ required: 'Please select venue before proceed' }}
                    render={({ field, fieldState }) => (
                      <VenueAutocomplete
                        value={field.value}
                        onChange={field.onChange}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                        vendor={user?.vendor?._id}
                      />
                    )}
                  />
                </Grid>
              )}


              <Grid item xs={12} md={6}>
                <Controller
                  name="menu"
                  control={control}
                  rules={{ required: 'Menu is required' }}
                  render={({ field, fieldState }) => (
                    <MenuAutocomplete
                      value={field.value}
                      onChange={field.onChange}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      vendor={user?.vendor?._id}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} md={venue ? 12 : 6}>
                <Controller
                  name="decors"
                  control={control}
                  // rules={{ required: 'Decor is required' }}
                  render={({ field, fieldState }) => (
                    <DecorAutocomplete
                      value={field.value}
                      onChange={field.onChange}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      vendor={user?.vendor?._id}
                      showChips
                    />
                  )}
                />
              </Grid>

              {/* <Grid item xs={12}>
                <Controller
                  name="addOns"
                  control={control}
                  rules={{ required: 'Add-Ons is required' }}
                  render={({ field, fieldState }) => (
                    <AddOnsAutocomplete
                      value={field.value}
                      onChange={field.onChange}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      vendor={user?.vendor?._id}
                      showChips
                    />
                  )}
                />
              </Grid> */}

              <Grid item xs={12} md={6}>
                <Controller
                  name="basePrice"
                  control={control}
                  rules={{
                    required: 'Base Price is required',
                    min: { value: 0, message: 'Base Price cannot be negative' },
                  }}
                  render={({ field, fieldState }) => (
                    <TextField
                      label="Base Price"
                      type="number"
                      fullWidth
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      {...field}
                    />
                  )}
                />

              </Grid>

              <Grid item xs={12} md={6}>
                <Controller
                  name="perPlatePrice"
                  control={control}
                  rules={{
                    required: 'Per Plate Price is required',
                    min: { value: 0, message: 'Per Plate Price cannot be negative' },
                  }}
                  render={({ field, fieldState }) => (
                    <TextField
                      label="Per Plate Price"
                      type="number"
                      fullWidth
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      {...field}
                    />
                  )}
                />

              </Grid>

              <Grid item xs={12}>
                <Controller
                  name="description"
                  control={control}
                  rules={{
                    required: 'Description is required',
                  }}
                  render={({ field, fieldState }) => (
                    <TextField
                      label="Description"
                      multiline
                      rows={2}
                      fullWidth
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      {...field}
                    />
                  )}
                />

              </Grid>

              <Grid item xs={12}>
                <Controller
                  name="capacity"
                  control={control}
                  defaultValue={[0, '']}
                  rules={{
                    validate: ([, max]) => {
                      if (!max) return 'Guest count is required';
                      if (max <= 0) return 'Guest count must be greater than 0';
                      if (venue?.capacity?.max && max > venue.capacity.max) {
                        return `Guest count cannot exceed venue limit of ${venue.capacity.max}`;
                      }
                      return true;
                    },
                  }}
                  render={({ field, fieldState }) => {
                    const [, max] = field.value || [0, ''];
                    const maxLimit = venue?.capacity?.max || 5000;

                    return (
                      <Box>
                        <TextField
                          type="number"
                          label="Guest Count"
                          value={max === 0 ? '' : max}
                          onChange={(e) => {
                            const newMax = e.target.value === '' ? '' : Number(e.target.value);
                            field.onChange([0, newMax]);
                          }}
                          inputProps={{ min: 1, max: maxLimit }}
                          fullWidth
                        />
                        {fieldState.error && (
                          <Typography variant="caption" color="error">
                            {fieldState.error.message}
                          </Typography>
                        )}
                      </Box>
                    );
                  }}
                />

              </Grid>
            </Grid>
          </Box>
        </DialogContent>

        <DialogActions>
          <LoadingButton
            variant="contained"
            loading={isSubmitting}
            onClick={handleSubmit(onFormSubmit, onFormError)}
            color="primary"
          >
            {data ? 'Update' : 'Submit'}
          </LoadingButton>
        </DialogActions>
      </FormProvider>
    </Dialog>
  );
}
