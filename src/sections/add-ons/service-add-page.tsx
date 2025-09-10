'use client';

import { useEffect, useState } from 'react';
import { useSnackbar } from 'notistack';
import { useForm, Controller, FormProvider } from 'react-hook-form';
import { useSearchParams } from 'next/navigation';
import {
  Stack,
  Button,
  TextField,
  Box,
  Typography,
  Slider,
  Container,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { Iconify } from 'src/components/iconify';

import useHandleError from 'src/hooks/useHandleError';
import { useUser } from 'src/contexts/user-context';
import {
  addOnsService,
  categoryService,
  cityService,
  countryService,
  eventCategoryService,
  formFieldService,
  stateService,
  uploadService,
} from 'src/request';
import EventCategoryAutocomplete from 'src/components/autocompletes/event-category-auto-complete';
import ServiceCategoryAutocomplete from 'src/components/autocompletes/service-category-auto-complete';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';
import { FileUploadMultiple } from 'src/components/FormElementV2/CustomFields/file-upload';
import FormElementNew from 'src/components/FormElementNew';
import { FormElementTypes } from 'src/components/FormElementV2/types/FormElementTypes';
import CountryAutocomplete from 'src/components/autocompletes/country-auto-complete';
import StateAutocomplete from 'src/components/autocompletes/state-auto-complete';
import CityAutocomplete from 'src/components/autocompletes/city-auto-complete';
import PickLocationDialog from '../venue/venue-location-picker';
import config from 'src/lib';

export default function AddOnsAddPage() {
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useUser();

  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [formFieldListData, setFormFieldListData] = useState<FormField[]>([]);
  const [allEventCategories, setAllEventCategories] = useState<{ _id: string; name: string }[]>([]);
  const [allServiceCategories, setAllServiceCategories] = useState<{ _id: string; name: string }[]>([]);
  const [editData, setEditData] = useState<any>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [showMapDialog, setShowMapDialog] = useState(false);
  const [pickedLocation, setPickedLocation] = useState<{ type: 'Point'; coordinates: [number, number] } | null>(null);

  const steps = ['Basic Information', 'Service Address', 'Additional Fields'];
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  const methods = useForm<FormValues>({
    defaultValues: {
      name: '',
      description: '',
      eventCategories: [],
      serviceType: null,
      priceRange: { from: 100, to: 1000 },
      images: [],
      price: '',
      landMark: '',
      addressLine1: '',
      addressLine2: '',
      country: null,
      state: null,
      city: null,
      googleMapsLink: '',
      appleMapsLink: '',
      location: null,
    },
    mode: 'onSubmit',
  });

  const { handleSubmit, reset, control, watch, setValue, getValues } = methods;
  const serviceType = watch('serviceType');

  const onError = (errors: any) => {
    const firstError = Object.values(errors)[0];
    enqueueSnackbar(firstError?.message || 'Please fill all required fields', { variant: 'error' });
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [eventRes, serviceRes] = await Promise.all([
          eventCategoryService.find({ $limit: 1000 }),
          categoryService.find({ $limit: 1000 }),
        ]);

        setAllEventCategories(eventRes.data || []);
        setAllServiceCategories(serviceRes.data || []);

        if (id) {
          const res = await addOnsService.get(id);
          const mappedServiceType =
            typeof res.serviceType === 'string'
              ? (serviceRes.data || []).find((cat) => cat._id === res.serviceType) || { _id: res.serviceType, name: '' }
              : res.serviceType || null;

          const mappedEventCategories = (res.eventCategories || []).map((catId: string) => {
            const found = (eventRes.data || []).find((cat) => cat._id === catId);
            return found || { _id: catId, name: '' };
          });

          const mappedImages = (res.images || []).map((img: string) => ({
            path: img,
            preview: `${config?.cdnUrl || ''}${img}`,
          }));

          const combinedValues = {
            name: res.name || '',
            description: res.description || '',
            serviceType: mappedServiceType,
            eventCategories: mappedEventCategories,
            priceRange: res.priceRange || { from: 0, to: 1000 },
            images: mappedImages,
            price: res.price ?? '',
            landMark: res.landMark || '',
            addressLine1: res.addressLine1 || '',
            addressLine2: res.addressLine2 || '',
            location: res.location || null,
            googleMapsLink: res.googleMapsLink || '',
            appleMapsLink: res.appleMapsLink || '',
            ...res.data,
          };
          reset(combinedValues);

          if (res.location) setPickedLocation(res.location);
          if (res.country) {
            const countryObj = await countryService.get(res.country);
            setValue('country', countryObj);
          }

          if (res.state) {
            const stateObj = await stateService.get(res.state);
            setValue('state', stateObj);
          }

          if (res.city) {
            const cityObj = await cityService.get(res.city);
            setValue('city', cityObj);
          }
        }
      } catch (error) {
        handleError()(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, reset, setValue]);



  const loadFields = async (serviceTypeId?: string, limit = 8, skip = 0) => {
    const idToUse = serviceTypeId || serviceType?._id;
    if (!idToUse) return;

    setLoading(true);
    try {
      const res = await formFieldService.find({
        serviceCategory: idToUse,
        module: 'serviceCategory',
        $limit: limit,
        $skip: skip,
      });
      setFormFieldListData(res.data || res);
    } catch (error) {
      handleError()(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (serviceType?._id) loadFields(serviceType._id);
  }, [serviceType]);

  const onFormSubmit = async (formData: FormValues) => {
    setLoading(true);
    try {
      if (!formData.serviceType?._id) {
        enqueueSnackbar('Please select a service type', { variant: 'error' });
        setActiveStep(0);
        return;
      }

      const uploadedImageKeys: string[] = [];
      for (const image of formData.images || []) {
        if (image instanceof File) {
          const fd = new FormData();
          fd.append('file', image);
          fd.append('type', 'venue');
          const uploadResponse = await uploadService.createMultiPart(fd);
          if (uploadResponse?.key) uploadedImageKeys.push(uploadResponse.key);
        } else if (typeof image === 'string') {
          uploadedImageKeys.push(image);
        } else if (image?.path) {
          uploadedImageKeys.push(image.path);
        }
      }

      const dynamicData: Record<string, any> = {};
      for (const f of formFieldListData) {
        let value = formData[f.key];
        if (
          f.type === FormElementTypes.FLD_TYPE_FILE ||
          f.type === FormElementTypes.FLD_TYPE_AVATAR ||
          f.type === FormElementTypes.FLD_TYPE_FILE_MULTI
        ) {
          const uploadedKeys: string[] = [];
          const files = Array.isArray(value) ? value : [value];

          for (const file of files) {
            if (file instanceof File) {
              const fd = new FormData();
              fd.append('file', file);
              fd.append('type', 'customField');
              const uploadResponse = await uploadService.createMultiPart(fd);
              if (uploadResponse?.key) uploadedKeys.push(uploadResponse.key);
            } else if (file?.path) {
              uploadedKeys.push(file.path);
            } else if (typeof file === 'string') {
              uploadedKeys.push(file);
            }
          }

          dynamicData[f.key] =
            f.type === FormElementTypes.FLD_TYPE_FILE_MULTI ? uploadedKeys : uploadedKeys[0];
        } else if (value !== undefined) {
          dynamicData[f.key] = value;
        }
      }

      const { images, ...rest } = formData;
      const cleanedFormData = { ...rest };
      formFieldListData.forEach((f) => delete cleanedFormData[f.key]);

      const payload = {
        ...cleanedFormData,
        name: formData.name.trim(),
        vendor: user?.vendor?._id,
        serviceType: formData.serviceType._id,
        images: uploadedImageKeys,
        data: dynamicData,
        location: pickedLocation,
      };

      if (id) {
        await addOnsService.patch(id, payload);
        enqueueSnackbar('Services updated successfully', { variant: 'success' });
      } else {
        await addOnsService.create(payload);
        enqueueSnackbar('Services created successfully', { variant: 'success' });
      }

      window.location.href = '/manage/add-ons';
    } catch (error) {
      handleError()(error);
    } finally {
      setLoading(false);
    }
  };

  const validateStep = async () => {
    let valid = true;

    if (activeStep === 0) {
      const step1Fields = ['name', 'serviceType', 'description', 'price', 'images'];
      for (const field of step1Fields) {
        const value = getValues(field);
        if (!value || (Array.isArray(value) && value.length === 0)) {
          enqueueSnackbar(`${field} is required`, { variant: 'error' });
          valid = false;
          break;
        }
      }
    } else if (activeStep === 1) {
      const step2Fields = ['landMark', 'addressLine1', 'country', 'state', 'city', 'location'];
      for (const field of step2Fields) {
        const value = getValues(field);
        if (!value) {
          enqueueSnackbar(`${field} is required`, { variant: 'error' });
          valid = false;
          break;
        }
      }
    }
    return valid;
  };

  const handleNext = async () => {
    const isValid = await validateStep();
    if (isValid) setActiveStep((prev) => prev + 1);
  };
  const handleBack = () => setActiveStep((prev) => prev - 1);

  return (
    <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
      <CustomBreadcrumbs
        heading={id ? 'Edit Services' : 'Add Services'}
        links={[
          { name: 'Dashboard', href: '/manage/dashboard' },
          { name: 'Services', href: '/manage/add-ons' },
          { name: id ? 'Edit Services' : '' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Container maxWidth="md">
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onFormSubmit, onError)}>
            <Box mb={3}>
              <Typography variant="body2" color="error">
                Step {activeStep + 1}/{steps.length}
              </Typography>
              <Typography variant="h6" fontWeight={700}>
                {activeStep === 0 && 'Basic Service Details'}
                {activeStep === 1 && 'Service Address & Location'}
                {activeStep === 2 && 'Additional Informations'}
              </Typography>
            </Box>

            {activeStep === 0 && (
              <Stack spacing={3}>
                <Controller
                  name="images"
                  control={control}
                  render={({ field }) => (
                    <FileUploadMultiple {...field} value={field.value || []} onChange={field.onChange} required />
                  )}
                />
                <Controller
                  name="name"
                  control={control}
                  rules={{ required: 'Service name is required' }}
                  render={({ field }) => <TextField label="Service Name" fullWidth {...field} autoFocus />}
                />
                <Controller
                  name="serviceType"
                  control={control}
                  rules={{ required: 'Service Category is required' }}
                  render={({ field }) => (
                    <ServiceCategoryAutocomplete {...field} value={field.value} onChange={field.onChange} label="Service Category" />
                  )}
                />
                {/* <Controller
                  name="eventCategories"
                  control={control}
                  render={({ field }) => <EventCategoryAutocomplete {...field} label="Event Categories" showChips />}
                /> */}
                <Controller
                  name="description"
                  control={control}
                  rules={{ required: 'Description is required' }}
                  render={({ field }) => <TextField label="Description" fullWidth multiline rows={3} {...field} />}
                />
                <Controller
                  name="price"
                  control={control}
                  rules={{ required: 'Price is required' }}
                  render={({ field }) => <TextField label="Price" type="number" fullWidth {...field} />}
                />
                <Controller
                  name="priceRange"
                  control={control}
                  render={({ field }) => {
                    const value = field.value || { from: 0, to: 0 };
                    const [min, max] = [value.from, value.to];
                    return (
                      <Box>
                        <Typography>Price Range: ₹{min} - ₹{max}</Typography>
                        <Slider
                          value={[min, max]}
                          onChange={(_, newValue) =>
                            field.onChange({ from: (newValue as number[])[0], to: (newValue as number[])[1] })
                          }
                          valueLabelDisplay="auto"
                          min={0}
                          max={50000}
                        />
                        <Box display="flex" gap={2} mt={1}>
                          <TextField
                            type="number"
                            size="small"
                            label="Min Price"
                            value={min}
                            onChange={(e) => field.onChange({ from: +e.target.value, to: max })}
                          />
                          <TextField
                            type="number"
                            size="small"
                            label="Max Price"
                            value={max}
                            onChange={(e) => field.onChange({ from: min, to: +e.target.value })}
                          />
                        </Box>
                      </Box>
                    );
                  }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                  {/* <Button variant="outlined" disabled>Back</Button> */}
                  <Button variant="contained" onClick={handleNext} startIcon={<Iconify icon="weui:arrow-filled" />}>Next</Button>
                </Box>
              </Stack>
            )}

            {activeStep === 1 && (
              <Stack spacing={3}>
                <TextField
                  label="Landmark"
                  defaultValue={methods.getValues('landMark') || ''}
                  {...methods.register('landMark', { required: 'Landmark is required' })}
                  fullWidth
                />
                <TextField
                  label="Address Line 1"
                  defaultValue={methods.getValues('addressLine1') || ''}
                  {...methods.register('addressLine1', { required: 'Address Line 1 is required' })}
                  fullWidth
                />
                <TextField
                  label="Address Line 2"
                  defaultValue={methods.getValues('addressLine2') || ''}
                  {...methods.register('addressLine2')}
                  fullWidth
                />


                <Stack direction="row" spacing={2}>
                  <Controller
                    name="country"
                    control={control}
                    rules={{ required: 'Country is required' }}
                    render={({ field }) => (
                      <CountryAutocomplete
                        value={field.value || null}
                        onChange={(val) => {
                          field.onChange(val);
                          setValue('state', null);
                          setValue('city', null);
                        }}
                        label="Country"
                        fullWidth
                      />
                    )}
                  />
                  <Controller
                    name="state"
                    control={control}
                    rules={{ required: 'State is required' }}
                    render={({ field }) => (
                      <StateAutocomplete
                        value={field.value || null}
                        onChange={(val) => {
                          field.onChange(val);
                          setValue('city', null);
                        }}
                        countryId={watch('country')?._id}
                        label="State"
                        options={states}
                        fullWidth
                        disabled={!watch('country')}
                      />
                    )}
                  />
                  <Controller
                    name="city"
                    control={control}
                    rules={{ required: 'City is required' }}
                    render={({ field }) => (
                      <CityAutocomplete
                        value={field.value || null}
                        onChange={field.onChange}
                        stateId={watch('state')?._id}
                        label="City"
                        options={cities}
                        fullWidth
                        disabled={!watch('state')}
                      />
                    )}
                  />
                </Stack>

                <Box>
                  <Typography variant="subtitle1" fontWeight={600} mb={1}>
                    Choose Service Location
                  </Typography>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Button
                      variant="outlined"
                      onClick={() => setShowMapDialog(true)}
                      startIcon={<Iconify icon="tabler:location-filled" />}
                    >
                      Pick on Map
                    </Button>
                    {pickedLocation && (
                      <Box display="flex" alignItems="center" gap={1} p={1.2} borderRadius={2} bgcolor="#f5f5f5" border="1px solid #ccc">
                        <LocationOnIcon color="primary" />
                        <Box>
                          <Typography variant="body2"><strong>Lat:</strong> {pickedLocation.coordinates[1].toFixed(4)}</Typography>
                          <Typography variant="body2"><strong>Lng:</strong> {pickedLocation.coordinates[0].toFixed(4)}</Typography>
                        </Box>
                      </Box>
                    )}
                  </Box>
                </Box>

                <TextField
                  label="Google Maps Link"
                  fullWidth
                  {...methods.register('googleMapsLink')}
                  InputLabelProps={{ shrink: true }}
                  value={methods.getValues('googleMapsLink') || ''}
                  onChange={(e) => methods.setValue('googleMapsLink', e.target.value)}
                />
                <TextField
                  label="Apple Maps Link"
                  fullWidth
                  {...methods.register('appleMapsLink')}
                  InputLabelProps={{ shrink: true }}
                  value={methods.getValues('appleMapsLink') || ''}
                  onChange={(e) => methods.setValue('appleMapsLink', e.target.value)}
                />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                  <Button variant="outlined" onClick={handleBack}>Back</Button>
                  <Button variant="contained" onClick={handleNext} startIcon={<Iconify icon="weui:arrow-filled" />}>Next</Button>
                </Box>
              </Stack>
            )}

            {activeStep === 2 && (
              <Stack spacing={3}>
                {formFieldListData.length > 0 && (
                  <FormElementNew fields={formFieldListData.map((f) => ({ ...f, name: f.key }))} onChange={setFormValues} control={control} />
                )}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                  <Button variant="outlined" onClick={handleBack}>Back</Button>
                  <LoadingButton type="submit" color="primary" variant="contained" loading={loading} startIcon={<Iconify icon="weui:arrow-filled" />}>
                    {id ? 'Update' : 'Create'}
                  </LoadingButton>
                </Box>
              </Stack>
            )}

          </form>
        </FormProvider>
      </Container>

      <PickLocationDialog
        open={showMapDialog}
        onClose={() => setShowMapDialog(false)}
        initialPosition={pickedLocation ? { lat: pickedLocation.coordinates[1], lng: pickedLocation.coordinates[0] } : undefined}
        onSelect={(lat, lng) => {
          const newLocation = { type: 'Point', coordinates: [lng, lat] };
          setPickedLocation(newLocation);
          setValue('location', newLocation);
          setValue('googleMapsLink', `https://www.google.com/maps?q=${lat},${lng}`);
          setValue('appleMapsLink', `https://maps.apple.com/?ll=${lat},${lng}`);
          setShowMapDialog(false);
        }}
      />
    </Box>
  );
}
