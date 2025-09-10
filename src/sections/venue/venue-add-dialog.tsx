'use client';

import { useSnackbar } from 'notistack';
import React, { useState, useEffect } from 'react';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { useForm, useWatch, Controller, FormProvider } from 'react-hook-form';

import { LoadingButton } from '@mui/lab';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import {
  Box,
  Grid,
  Paper,
  Button,
  Slider,
  Skeleton,
  MenuItem,
  Container,
  TextField,
  Typography,
  FormControl,
  CircularProgress,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

import config from 'src/lib';
import { useUser } from 'src/contexts/user-context';
import {
  cityService,
  stateService,
  uploadService,
  venueServices,
  countryService,
  amenitiesService,
  eventCategoryService,
  venueCategoryService,
  decorService,
} from 'src/request';

import { Iconify } from 'src/components/iconify';
import CityAutocomplete from 'src/components/autocompletes/city-auto-complete';
import StateAutocomplete from 'src/components/autocompletes/state-auto-complete';
import CountryAutocomplete from 'src/components/autocompletes/country-auto-complete';
import AmenityAutocomplete from 'src/components/autocompletes/amenities-auto-complete';
import { FileUploadMultiple } from 'src/components/FormElementV2/CustomFields/file-upload';
import EventCategoryAutocomplete from 'src/components/autocompletes/event-category-auto-complete';
import VenueCategoryAutocomplete from 'src/components/autocompletes/venue-category-auto-complete';
// import { Grid } from '@mui/material'
import PickLocationDialog from './venue-location-picker';
import DecorAutocomplete from 'src/components/autocompletes/decor-auto-complete';
import { InputLabel } from '@mui/material';
import { Select } from '@mui/material';
import { useDropzone } from 'react-dropzone';
import { UploadPlaceholder } from 'src/components/upload/components/placeholder';

export default function VenueAddPage() {
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);

  const [location, setLocation] = useState(null);
  const [categories, setCategories] = useState([]);
  const [eventCategories, setEventCategories] = useState([]);

  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [showMapDialog, setShowMapDialog] = useState(false);
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useUser();
  const params = useParams();
  const stepDescription = [
    'Fill venue details',
    'Provide your complete location details.',
    'Upload photos showcasing your venue.',
    'Specify the terms and conditions for this venue.',
    'Set location',
  ];
  const BOOKING_TYPES = ['on-request', 'instant'];
  const pathname = usePathname();
  const isSubVenue = pathname.includes('add-sub-venue');
  const venueId = params?.venueId;
  const label = pathname.includes('add-sub-venue') ? 'Sub Venue' : 'Venue';
  const [imagesWithCategories, setImagesWithCategories] = useState<
    { file: File; categories: string[] }[]
  >([]);
  const handleFileChange = (files: File[]) => {
    const updated = files.map((file) => ({
      file,
      categories: [],
    }));
    setImagesWithCategories((prev) => [...prev, ...updated]);
  };

  const steps = [
    `Basic ${label} Detail`,
    'Address Information',
    `Add ${label.toLowerCase()} images`,
    'Terms & Conditions',
  ];

  const [formData, setFormData] = useState({
    termsAndConditions: [''],
  });

  const methods = useForm({
    mode: 'onChange',
    shouldUnregister: false,
    defaultValues: {
      name: '',
      category: '',
      eventCategories: [],
      shortDescription: '',
      basePrice: '',
      perPlatePrice: '',
      about: '',
      landMark: '',
      addressLine1: '',
      addressLine2: '',
      country: null,
      isSubVenueAllowed: '',
      fullDayAllowed: '',
      isInHouseDecorIncluded: '',
      state: null,
      city: null,
      location: null,
      amenities: [],
      decors: [],
      images: [],
      googleMapsLink: '',
      appleMapsLink: '',
      termsAndConditions: [''],
      bookingType: 'on-request',
      capacity: ['', ''],
    },
  });

  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,

    formState: { errors },
  } = methods;

  const stepFieldsMap = {
    0: [
      'name',
      'eventCategories',
      'category',
      'isSubVenueAllowed',
      'shortDescription',
      'about',
      'amenities',
      'fullDayAllowed',
      'basePrice',
      'perPlatePrice',
      'decors',
      'isInHouseDecorIncluded',
    ],
    1: [
      'landMark',
      'addressLine1',
      'country',
      'state',
      'city',
      'googleMapsLink',
      'appleMapsLink',
      'location',
    ],
    2: ['images'],
    3: ['bookingType', 'capacity'],
  };
  let title = 'Add Venue';

  if (pathname.includes('add-sub-venue')) {
    title = 'Add Sub Venue';
  } else if (pathname.includes('edit-venue')) {
    title = 'Edit Venue';
  }

  const watchedFields = useWatch({ control, name: stepFieldsMap[step] || [] });
  const router = useRouter();
  const handleNext = async () => {
    const currentFields = stepFieldsMap[step];
    const isStepValid = await trigger(currentFields);

    if (isStepValid) {
      if (step === steps.length - 1) {
        handleSubmit(onSubmit)();
      } else {
        setStep((prev) => prev + 1);
      }
    } else {
      enqueueSnackbar('Please fill all required fields correctly.', { variant: 'error' });
    }
  };
  const watchedLocation = useWatch({ control, name: 'location' });
  const areFieldsFilled = (() => {
    if (step === 0) {
      const name = watch('name');
      const eventCategories = watch('eventCategories');
      const shortDescription = watch('shortDescription');
      const about = watch('about');
      const isSubVenueAllowed = watch('isSubVenueAllowed');
      const fullDayAllowed = watch('fullDayAllowed');
      const isInHouseDecorIncluded = watch('isInHouseDecorIncluded');

      return (
        !!name &&
        Array.isArray(eventCategories) &&
        eventCategories.length > 0 &&
        shortDescription?.trim() &&
        about?.trim() &&
        typeof isSubVenueAllowed === 'boolean'
      );
    }

    if (step === 1) {
      const landMark = watch('landMark');
      const addressLine1 = watch('addressLine1');
      const googleMapsLink = watch('googleMapsLink');
      const appleMapsLink = watch('appleMapsLink');
      const country = watch('country');
      const state = watch('state');
      const city = watch('city');
      const location = watch('location');

      return (
        !!landMark &&
        !!addressLine1 &&
        !!googleMapsLink &&
        !!appleMapsLink &&
        country &&
        country._id &&
        state &&
        state._id &&
        city &&
        city._id &&
        Array.isArray(location) &&
        location.length === 2
      );
    }

    if (step === 2) {
      const images = watch('images');
      return Array.isArray(images) && images.length > 0;
    }

    if (step === 3) {
      const bookingType = watch('bookingType');
      const capacity = watch('capacity');
      return !!bookingType && Array.isArray(capacity) && capacity.length === 2;
    }

    return false;
  })();

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [countryRes, categoryRes] = await Promise.all([
          countryService.find(),
          venueCategoryService.find(),
        ]);
        setCountries(countryRes?.data || []);
        setCategories(categoryRes?.data || []);
      } catch {
        enqueueSnackbar('Failed to load initial data', { variant: 'error' });
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name === 'country') {
        const countryId = value?.country || value?._id;
        if (!countryId) return;

        stateService.find({ country: countryId }).then((res) => {
          setStates(res?.data || []);

          const currentState = watch('state');
          if (currentState) setValue('state', null);
          const currentCity = watch('city');
          if (currentCity) setValue('city', null);

          setCities([]);
        });
      }

      if (name === 'state') {
        const stateId = value?.state || value?._id;
        if (!stateId) return;

        cityService.find({ state: stateId }).then((res) => {
          setCities(res?.data || []);

          const currentCity = watch('city');
          if (currentCity) setValue('city', null);
        });
      }
    });

    return () => subscription.unsubscribe?.();
  }, [watch, setValue]);


  const onSubmit = async (data) => {
    try {
      setSubmitting(true);

      const formattedImages = [];

      for (const image of data.images) {
        let imageUrl = '';

        if (image.file instanceof File) {
          const formData = new FormData();
          formData.append('file', image.file);
          formData.append('type', 'venue');

          const uploadResponse = await uploadService.createMultiPart(formData);
          if (uploadResponse?.key) imageUrl = uploadResponse.key;
        }

        else if (typeof image === 'string') {
          imageUrl = image;
        } else if (image?.path) {
          imageUrl = image.path;
        }

        formattedImages.push({
          image: imageUrl,
          eventCategories: Array.isArray(image.eventCategories)
            ? image.eventCategories.map((cat) => (typeof cat === 'string' ? cat : cat._id))
            : [],
        });
      }

      const formatted = {
        ...data,
        ...(venueId ? {} : { vendor: user?._id }),
        images: formattedImages,
        capacity: { min: data.capacity[0], max: data.capacity[1] },
        amenities: data.amenities.map((a) => a._id),
        location: location ? { type: 'Point', coordinates: location } : undefined,
        termsAndConditions: Array.isArray(data?.termsAndConditions)
          ? data.termsAndConditions
          : typeof data?.termsAndConditions === 'string'
            ? data.termsAndConditions.split('\n')
            : [''],
        ...(isSubVenue && data?.parent ? { parent: data.parent } : {}),
      };

      if (venueId) {
        await venueServices.patch(venueId, formatted);
        enqueueSnackbar('Venue updated successfully!', { variant: 'success' });
      } else {
        await venueServices.create(formatted);
        enqueueSnackbar('Venue added successfully!', { variant: 'success' });
      }

      router.push('/manage/venue');
    } catch (error) {
      const message = error?.response?.data?.message || error?.message || 'Venue submission failed';
      enqueueSnackbar(message, { variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };



  useEffect(() => {
    const fetchVenueDetails = async () => {
      if (!pathname.includes('edit-venue') || !venueId) return;
      setLoading(true);
      try {
        const venueData = await venueServices.get(venueId);
        const capacityRange = [venueData?.capacity?.min || 0, venueData?.capacity?.max || 0];

        if (venueData?.location?.coordinates?.length === 2) {
          setLocation(venueData.location.coordinates);
          setValue('location', venueData.location.coordinates);
        }

        setValue('name', venueData.name || '');

        if (venueData.category) {
          const categoryObject = await venueCategoryService.get(venueData.category);
          setValue('category', categoryObject);
        }

        if (venueData.eventCategories?.length) {
          const eventCategoryObjects = await Promise.all(
            venueData.eventCategories.map((id: string) => eventCategoryService.get(id))
          );
          setValue('eventCategories', eventCategoryObjects);
        }

        if (venueData.amenities?.length) {
          const amenityObjects = await Promise.all(
            venueData.amenities.map((id: string) => amenitiesService.get(id))
          );
          setValue('amenities', amenityObjects);
        }

        if (venueData.decors?.length) {
          const amenityObjects = await Promise.all(
            venueData.decors.map((id: string) => decorService.get(id))
          );
          setValue('decors', amenityObjects);
        }

        if (venueData.country) {
          const countryObj = await countryService.get(venueData.country);
          setValue('country', countryObj);
          await new Promise((r) => setTimeout(r, 50));
        }

        if (venueData.state) {
          const stateObj = await stateService.get(venueData.state);
          setValue('state', stateObj);
          await new Promise((r) => setTimeout(r, 50));
        }

        if (venueData.city) {
          const cityObj = await cityService.get(venueData.city);
          setValue('city', cityObj);
        }
        if (venueData?.images?.length) {
          const imageObjects = await Promise.all(
            venueData.images.map(async (img: any) => {
              let eventCategoryObjects: any[] = [];
              if (img.eventCategories?.length) {
                eventCategoryObjects = await Promise.all(
                  img.eventCategories.map((id: string) => eventCategoryService.get(id))
                );
              }

              return {
                path: img.image,
                preview: `${config?.cdnUrl}${img.image}`,
                eventCategories: eventCategoryObjects,
                _id: img._id,
              };
            })
          );

          setValue('images', imageObjects);
        }


        setValue('shortDescription', venueData.shortDescription || '');
        setValue('basePrice', venueData.basePrice || '');
        setValue('perPlatePrice', venueData.perPlatePrice || '');

        setValue('about', venueData.about || '');
        setValue('landMark', venueData.landMark || '');
        setValue('addressLine1', venueData.addressLine1 || '');
        setValue('addressLine2', venueData.addressLine2 || '');
        setValue('googleMapsLink', venueData.googleMapsLink || '');
        setValue('appleMapsLink', venueData.appleMapsLink || '');
        setValue('isSubVenueAllowed', venueData.isSubVenueAllowed ?? '');
        setValue('fullDayAllowed', venueData.fullDayAllowed ?? '');
        setValue('isInHouseDecorIncluded', venueData.isInHouseDecorIncluded ?? '');
        setValue('termsAndConditions', venueData.termsAndConditions || ['']);
        setValue('bookingType', venueData.bookingType || 'on-request');
        setValue('capacity', capacityRange);
      } catch (error) {
        enqueueSnackbar('Failed to fetch venue data', { variant: 'error' });
      } finally {
        setLoading(false);
      }
    };

    fetchVenueDetails();
  }, [venueId, pathname, setValue, enqueueSnackbar]);

  useEffect(() => {
    if (location) {
      const [lng, lat] = location;

      const googleLink = `https://www.google.com/maps?q=${lat},${lng}`;
      const appleLink = `http://maps.apple.com/?ll=${lat},${lng}`;

      const currentGoogle = watch('googleMapsLink');
      const currentApple = watch('appleMapsLink');

      if (!currentGoogle) {
        setValue('googleMapsLink', googleLink);
      }

      if (!currentApple) {
        setValue('appleMapsLink', appleLink);
      }
    }
  }, [location]);

  const files = watch('images') || [];
  const [previews, setPreviews] = useState<string[]>([]);

  useEffect(() => {
    const urls = files.map((item: any) => {
      if (item.file instanceof File) {
        return URL.createObjectURL(item.file);
      }
      if (item.file?.path) return item.file.path;
      return '';
    });
    setPreviews(urls);

    return () => {
      urls.forEach((url) => {
        if (url.startsWith('blob:')) URL.revokeObjectURL(url);
      });
    };
  }, [files]);


  const handleFilesChange = (acceptedFiles: File[]) => {
    const updatedFiles = [
      ...files,
      ...acceptedFiles.map((file) => ({
        file,
        preview: URL.createObjectURL(file),
        eventCategories: null,
      })),
    ];
    setValue('images', updatedFiles, { shouldValidate: true, shouldDirty: true });
  };


  const { getRootProps, getInputProps, isDragActive, acceptedFiles, fileRejections } = useDropzone({
    accept: { 'image/*': [] },
    multiple: true,
    onDrop: handleFilesChange,
  });



  const renderStepFor = (stepNum) => {
    switch (stepNum) {
      case 0:
        return (
          <Box>
            {loading ? (
              <Box p={2}>
                <Skeleton variant="text" width="60%" height={40} />
                <Skeleton variant="rectangular" height={56} sx={{ mt: 2 }} />
                <Skeleton variant="rectangular" height={56} sx={{ mt: 2 }} />
                <Skeleton variant="rectangular" height={120} sx={{ mt: 2 }} />
              </Box>
            ) : (
              <Grid container spacing={2}>
                <Grid item xs={12} md={12}>
                  <Controller
                    name="name"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        autoFocus
                        label="Venue Name"
                        variant="outlined"
                        value={field.value || ''}
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <Controller
                    name="category"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <VenueCategoryAutocomplete
                        label="Category"
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <Controller
                    name="basePrice"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <TextField {...field} type="number" label="Base Price" fullWidth />
                    )}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Controller
                    name="perPlatePrice"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <TextField {...field} type="number" label="Per Plate Price" fullWidth />
                    )}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <Controller
                    name="isSubVenueAllowed"
                    control={control}
                    rules={{
                      validate: (value) => typeof value === 'boolean' || 'Please select Yes or No',
                    }}
                    render={({ field, fieldState }) => (
                      <TextField
                        select
                        fullWidth
                        label="Does this venue have sub-venues?"
                        value={field.value === true ? 'true' : field.value === false ? 'false' : ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          field.onChange(val === 'true' ? true : val === 'false' ? false : '');
                        }}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      >
                        <MenuItem value="" disabled>
                          Select an option
                        </MenuItem>
                        <MenuItem value="true">Yes</MenuItem>
                        <MenuItem value="false">No</MenuItem>
                      </TextField>
                    )}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <Controller
                    name="isInHouseDecorIncluded"
                    control={control}
                    rules={{
                      validate: (value) => typeof value === 'boolean' || 'Please select Yes or No',
                    }}
                    render={({ field, fieldState }) => (
                      <TextField
                        select
                        fullWidth
                        label="Does this venue included in house decoration ?"
                        value={field.value === true ? 'true' : field.value === false ? 'false' : ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          field.onChange(val === 'true' ? true : val === 'false' ? false : '');
                        }}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      >
                        <MenuItem value="" disabled>
                          Select an option
                        </MenuItem>
                        <MenuItem value="true">Yes</MenuItem>
                        <MenuItem value="false">No</MenuItem>
                      </TextField>
                    )}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <Controller
                    name="fullDayAllowed"
                    control={control}
                    rules={{
                      validate: (value) => typeof value === 'boolean' || 'Please select Yes or No',
                    }}
                    render={({ field, fieldState }) => (
                      <TextField
                        select
                        fullWidth
                        label="Does this venue allow for full day booking ?"
                        value={field.value === true ? 'true' : field.value === false ? 'false' : ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          field.onChange(val === 'true' ? true : val === 'false' ? false : '');
                        }}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      >
                        <MenuItem value="" disabled>
                          Select an option
                        </MenuItem>
                        <MenuItem value="true">Yes</MenuItem>
                        <MenuItem value="false">No</MenuItem>
                      </TextField>
                    )}
                  />
                </Grid>

                <Grid item xs={12} md={12}>
                  <Controller
                    name="eventCategories"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <EventCategoryAutocomplete {...field} label="Event Category" showChips />
                    )}
                  />
                </Grid>

                <Grid item xs={12} md={12}>
                  <Controller
                    name="amenities"
                    control={control}
                    render={({ field }) => (
                      <AmenityAutocomplete
                        value={field.value || []}
                        onChange={field.onChange}
                        label="Amenities"
                        placeholder="Select amenities"
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12} md={12}>
                  <Controller
                    name="decors"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <DecorAutocomplete {...field} label="Decors" showChips
                        vendor={user?.vendor?._id}
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Controller
                    name="shortDescription"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <TextField {...field} label="Short Description" fullWidth />
                    )}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Controller
                    name="about"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <TextField {...field} label="About" fullWidth multiline rows={3} />
                    )}
                  />
                </Grid>
              </Grid>
            )}
          </Box>
        );

      case 1:
        return (
          <Box display="flex" flexDirection="column" gap={2}>
            <TextField
              label="Address Line 1"
              {...register('addressLine1', { required: true })}
              fullWidth
            />
            <TextField label="Address Line 2" {...register('addressLine2')} fullWidth />
            <TextField
              label="Landmark"
              {...register('landMark', { required: true })}
              fullWidth
              variant="outlined"
              placeholder="Landmark"
            />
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
                    setStates([]);
                    setCities([]);
                  }}
                  label="Country"
                  placeholder="Select a country"
                  fullWidth
                  error={!!errors.country}
                  helperText={errors.country?.message}
                />
              )}
            />

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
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
                        setCities([]);
                      }}
                      countryId={watch('country')?._id}
                      label="State"
                      placeholder="Select a state"
                      fullWidth
                      disabled={!watch('country')}
                      error={!!errors.state}
                      helperText={errors.state?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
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
                      placeholder="Select a city"
                      fullWidth
                      disabled={!watch('state')}
                      error={!!errors.city}
                      helperText={errors.city?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>

            <TextField
              label="Google Maps Link"
              {...register('googleMapsLink', { required: true })}
              fullWidth
              placeholder="Google Maps Link"
              InputLabelProps={{ shrink: true }}
              InputProps={{
                sx: {
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                },
              }}
            />

            <TextField
              label="Apple Maps Link"
              {...register('appleMapsLink', { required: true })}
              fullWidth
              placeholder="Apple Maps Link"
              InputLabelProps={{ shrink: true }}
              InputProps={{
                sx: {
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                },
              }}
            />

            <Box>
              <Typography variant="subtitle1" fontWeight={600} mb={1}>
                Choose Venue Location
              </Typography>

              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                flexWrap="wrap"
                gap={2}
                mb={2}
              >
                <Button
                  variant="outlined"
                  onClick={() => setShowMapDialog(true)}
                  startIcon={<Iconify icon="tabler:location-filled" />}
                >
                  Pick on Map
                </Button>

                {location && (
                  <Box
                    display="flex"
                    alignItems="center"
                    gap={1}
                    p={1.2}
                    borderRadius={2}
                    bgcolor="#f5f5f5"
                    border="1px solid #ccc"
                  >
                    <LocationOnIcon color="primary" />
                    <Box>
                      <Typography variant="body2">
                        <strong>Lat:</strong> {location[1].toFixed(4)}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Lng:</strong> {location[0].toFixed(4)}
                      </Typography>
                    </Box>
                  </Box>
                )}
              </Box>
            </Box>
          </Box>
        );
      case 2:
        return (
          <>
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid item xs={12}>
                <Box
                  {...getRootProps()}
                  sx={{
                    p: 5,
                    outline: 'none',
                    borderRadius: 1,
                    cursor: 'pointer',
                    overflow: 'hidden',
                    position: 'relative',
                    bgcolor: (theme) => 'rgba(0,0,0,0.05)',
                    border: '1px dashed rgba(0,0,0,0.2)',
                    transition: (theme) => theme.transitions.create(['opacity', 'padding']),
                    '&:hover': { opacity: 0.72 },
                    ...(isDragActive && { opacity: 0.72 }),
                  }}
                >
                  <input {...getInputProps()} />
                  <Box sx={{ textAlign: 'center', color: 'text.secondary' }}>
                    <UploadPlaceholder />
                  </Box>
                </Box>
              </Grid>
            </Grid>
            <Grid container spacing={2} sx={{ mt: 2 }}>
              {files.map((item: any, index: number) => (
                <Grid item xs={12} md={4} key={index}>
                  <Box sx={{ border: '1px solid #ccc', p: 2, borderRadius: 2, position: 'relative' }}>
                    {item.preview && (
                      <Box sx={{ position: 'relative' }}>
                        <img
                          src={item.preview}
                          alt="preview"
                          style={{
                            width: '100%',
                            maxHeight: 80,
                            height: 80,
                            objectFit: 'cover',
                            borderRadius: 4,
                            paddingBottom: 2,
                          }}
                        />
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 4,
                            right: 4,
                            bgcolor: 'rgba(0,0,0,0.6)',
                            borderRadius: '50%',
                            width: 20,
                            height: 20,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            const newFiles = [...files];
                            newFiles.splice(index, 1);
                            setValue('images', newFiles, { shouldValidate: true, shouldDirty: true });
                          }}
                        >
                          <CloseIcon sx={{ fontSize: 14, color: 'white' }} />
                        </Box>
                      </Box>
                    )}

                    <Box sx={{ mt: 2 }}>
                      <Controller
                        name={`images.${index}.eventCategories`}
                        control={control}
                        render={({ field }) => (
                          <EventCategoryAutocomplete
                            {...field}
                            value={Array.isArray(field.value) ? field.value : []} // already objects
                            onChange={(newValue: any) => {
                              field.onChange(newValue); // store objects directly
                              const updatedFiles = [...files];
                              updatedFiles[index].eventCategories = newValue;
                              setValue('images', updatedFiles, { shouldValidate: true, shouldDirty: true });
                            }}
                            label="Event Category"
                            showChips
                          />
                        )}
                      />
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </>
        );

      case 3:
        return (
          <Box display="flex" flexDirection="column" gap={2}>
            <Controller
              name="termsAndConditions"
              control={control}
              rules={{
                validate: (terms) => {
                  if (!terms || terms.length === 0) return true;
                },
              }}
              render={({ field, fieldState }) => {
                const terms = field.value || [];

                const handleChange = (index: number, value: string) => {
                  const updatedTerms = [...terms];
                  updatedTerms[index] = value;
                  field.onChange(updatedTerms);
                };

                const handleAddTerm = () => {
                  field.onChange([...terms, '']);
                };

                const handleRemoveTerm = (index: number) => {
                  if (terms.length <= 1) return;
                  const updatedTerms = terms.filter((_, i) => i !== index);
                  field.onChange(updatedTerms);
                };

                return (
                  <>
                    {terms.map((term, i) => (
                      <Box key={i} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <TextField
                          label={`Term ${i + 1}`}
                          value={term}
                          onChange={(e) => handleChange(i, e.target.value)}
                          fullWidth
                        />
                        <Box sx={{ ml: 1, display: 'flex' }}>
                          {i !== 0 && (
                            <Iconify
                              icon="mdi:bin"
                              color="red"
                              fontSize="small"
                              onClick={() => handleRemoveTerm(i)}
                              sx={{ cursor: 'pointer', mr: 1 }}
                            />
                          )}
                          {i === terms.length - 1 && (
                            <Iconify
                              icon="ic:baseline-plus"
                              color="primary"
                              fontSize="small"
                              onClick={handleAddTerm}
                              sx={{ cursor: 'pointer' }}
                            />
                          )}
                        </Box>
                      </Box>
                    ))}

                    {!!fieldState.error && (
                      <Typography color="error" variant="caption">
                        {fieldState.error.message}
                      </Typography>
                    )}
                  </>
                );
              }}
            />

            <Controller
              name="bookingType"
              control={control}
              render={({ field }) => (
                <TextField select label="Booking Type" fullWidth {...field}>
                  {BOOKING_TYPES.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type === 'on-request' ? 'On Request' : 'Instant'}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <Controller
              name="capacity"
              control={control}
              rules={{
                required: 'Capacity is required',
                validate: ([min, max]) => {
                  const minVal = min === 'N/A' ? 0 : Number(min);
                  const maxVal = max === 'N/A' ? 0 : Number(max);

                  if ((!min || min === '') && (!max || max === ''))
                    return 'Both Min and Max are required';
                  if (isNaN(minVal) || isNaN(maxVal)) return 'Capacity must be a number';
                  if (minVal < 0 || maxVal < 0) return 'Capacity cannot be negative';
                  if (minVal > maxVal) return 'Min should be less than or equal to Max';
                  return true;
                },
              }}
              render={({ field, fieldState }) => {
                const [min, max] = field.value ?? ['', ''];

                const getNormalizedValue = (val: string) => (val === 'N/A' ? 0 : Number(val) || 0);

                const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                  field.onChange([e.target.value, max]);
                };

                const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                  field.onChange([min, e.target.value]);
                };

                return (
                  <Box>
                    <Typography>
                      Capacity: {getNormalizedValue(min)} - {getNormalizedValue(max)}
                    </Typography>

                    <Slider
                      min={0}
                      max={5000}
                      value={[getNormalizedValue(min), getNormalizedValue(max)]}
                      onChange={(_, val) => field.onChange(val)}
                      valueLabelDisplay="auto"
                    />

                    <Box display="flex" gap={2} mt={1}>
                      <TextField
                        type="text"
                        size="small"
                        label="Min"
                        value={min}
                        onChange={handleMinChange}
                        inputProps={{ inputMode: 'numeric' }}
                        error={!!fieldState.error}
                      />
                      <TextField
                        type="text"
                        size="small"
                        label="Max"
                        value={max}
                        onChange={handleMaxChange}
                        inputProps={{ inputMode: 'numeric' }}
                        error={!!fieldState.error}
                      />
                    </Box>

                    {!!fieldState.error && (
                      <Typography color="error" variant="caption" mt={1}>
                        {fieldState.error.message}
                      </Typography>
                    )}
                  </Box>
                );
              }}
            />
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ mx: 5, mb: 15 }}>
      <Box sx={{ my: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          {title}
        </Typography>
        <Typography variant="body1" color="grey" maxWidth={650} mt={1}>
          Provide detailed venue information to get started with event bookings on our platform.
        </Typography>
      </Box>
      <Container maxWidth="md">
        <FormProvider {...methods}>
          <Paper sx={{ mt: 4 }}>
            <Box mb={4}>
              <Typography variant="caption2" color="error">
                Step {step + 1} / {steps.length}
              </Typography>
              <Box mb={2} />
              <Typography variant="h5">{steps[step]}</Typography>
              <Typography variant="subtitle2" color="grey">
                {stepDescription[step]}
              </Typography>
            </Box>
            <Box mt={2}>
              <Box display={step === 0 ? 'block' : 'none'}>
                {step === 0 || step > 0 ? renderStepFor(0) : null}
              </Box>
              <Box display={step === 1 ? 'block' : 'none'}>
                {step === 1 || step > 1 ? renderStepFor(1) : null}
              </Box>
              <Box display={step === 2 ? 'block' : 'none'}>
                {step === 2 || step > 2 ? renderStepFor(2) : null}
              </Box>
              <Box display={step === 3 ? 'block' : 'none'}>
                {step === 3 ? renderStepFor(3) : null}
              </Box>
            </Box>

            <Box display="flex" justifyContent="space-between" mt={4}>
              <Box>
                {step > 0 && (
                  <Button variant="outlined" onClick={() => setStep(step - 1)}>
                    Back
                  </Button>
                )}
              </Box>
              <Box>
                <LoadingButton
                  variant="contained"
                  onClick={handleNext}
                  disabled={!areFieldsFilled || submitting}
                  loading={submitting}
                  color="primary"
                  endIcon={<Iconify icon="weui:arrow-filled" />}
                >
                  {step === steps.length - 1 ? 'Finish' : 'Continue'}
                </LoadingButton>
              </Box>
            </Box>
          </Paper>

          <PickLocationDialog
            open={showMapDialog}
            onClose={() => setShowMapDialog(false)}
            initialPosition={location ? { lat: location[1], lng: location[0] } : undefined}
            onSelect={(lat, lng) => {
              const newLocation = [lng, lat];
              setLocation(newLocation);
              setValue('location', newLocation, { shouldValidate: true });
              setShowMapDialog(false);
            }}
          />
        </FormProvider>
      </Container>
    </Box>
  );
}
