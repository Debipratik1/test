'use client';

import { useSnackbar } from 'notistack';
import { useState, useEffect } from 'react';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { useForm, useWatch, Controller, FormProvider } from 'react-hook-form';

import { LoadingButton } from '@mui/lab';
import {
    Box,
    Paper,
    Button,
    Slider,
    Skeleton,
    MenuItem,
    Container,
    TextField,
    Typography,
    Grid,
} from '@mui/material';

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
import AmenityAutocomplete from 'src/components/autocompletes/amenities-auto-complete';
import { FileUploadMultiple } from 'src/components/FormElementV2/CustomFields/file-upload';
import EventCategoryAutocomplete from 'src/components/autocompletes/event-category-auto-complete';
import VenueCategoryAutocomplete from 'src/components/autocompletes/venue-category-auto-complete';

import PickLocationDialog from '../venue-location-picker';
import DecorAutocomplete from 'src/components/autocompletes/decor-auto-complete';


export default function SubVenueEditPage() {
    const [step, setStep] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(false);
    const [location, setLocation] = useState(null);
    const [categories, setCategories] = useState([]);
    const [countries, setCountries] = useState([]);
    const [states, setStates] = useState([]);
    const [cities, setCities] = useState([]);
    const [showMapDialog, setShowMapDialog] = useState(false);
    const { enqueueSnackbar } = useSnackbar();
    const { user } = useUser();
    const params = useParams();
    const stepDescription = ['Fill venue details', 'Provide your complete location details.', 'Upload photos showcasing your venue.', 'Specify the terms and conditions for this venue.', 'Set location'];
    const BOOKING_TYPES = ['on-request', 'instant'];
    const pathname = usePathname();
    const isSubVenue = pathname.includes('add-sub-venue');
    const venueId = params?.venueId;

    const steps = [
        `Basic Sub Venue Detail`,
        `Share Sub venue images`,
        'Terms & Conditions',
    ];

    const [formData, setFormData] = useState({
        termsAndConditions: ['']
    });

    const methods = useForm({
        mode: 'onChange',
        shouldUnregister: false,
        defaultValues: {
            name: '',
            category: '',
            eventCategories: [],
            shortDescription: '',
            about: '',
            landMark: '',
            addressLine1: '',
            addressLine2: '',
             perPlatePrice: '',
            country: null,
            state: null,
            city: null,
            location: null,
            amenities: [],
            images: [],
            googleMapsLink: '',
            appleMapsLink: '',
            termsAndConditions: [''],
            bookingType: 'on-request',
            capacity: [50, 200],
            fullDayAllowed: '',
            decors: []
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
        0: ['name', 'eventCategories', 'category', 'shortDescription', 'about', 'amenities', 'fullDayAllowed', 'basePrice', 'decors',' perPlatePrice'],
        1: ['images'],
        2: ['bookingType', 'capacity'],
    };
    let title = 'Add Sub Venue';

    if (pathname.includes('add-sub-venue')) {
        title = 'Add Sub Venue';
    } else if (pathname.includes('edit-sub-venue')) {
        title = 'Edit Sub Venue';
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

            return (
                !!name &&
                Array.isArray(eventCategories) && eventCategories.length > 0 &&
                !!shortDescription &&
                !!about
            );
        }
        if (step === 1) {
            const images = watch('images');
            return Array.isArray(images) && images.length > 0;
        }

        if (step === 2) {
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

            const uploadedImageKeys = [];

            for (const image of data.images) {
                if (image instanceof File) {
                    const formData = new FormData();
                    formData.append('file', image);
                    formData.append('type', 'venue');

                    const uploadResponse = await uploadService.createMultiPart(formData);
                    if (uploadResponse?.key) uploadedImageKeys.push(uploadResponse.key);
                } else if (typeof image === 'string') {
                    uploadedImageKeys.push(image);
                } else if (image?.path) {
                    uploadedImageKeys.push(image.path);
                }
            }
            const parentVenue = await venueServices.get(venueId);
            const formatted = {
                ...data,
                images: uploadedImageKeys,
                category: isSubVenue ? parentVenue?.category : data.category,
                country: isSubVenue ? parentVenue?.country : data.country?._id,
                capacity: { min: data.capacity[0], max: data.capacity[1] },
                state: isSubVenue ? parentVenue?.state : data.state?._id,
                city: isSubVenue ? parentVenue?.city : data.city?._id,
                landMark: isSubVenue ? parentVenue?.landMark : data.landMark,
                addressLine1: isSubVenue ? parentVenue?.addressLine1 : data.addressLine1,
                termsAndConditions: Array.isArray(data?.termsAndConditions)
                    ? data.termsAndConditions
                    : typeof data?.termsAndConditions === 'string'
                        ? data.termsAndConditions.split('\n')
                        : [''],
                location: isSubVenue
                    ? parentVenue?.location
                    : (location ? { type: 'Point', coordinates: location } : undefined),
            };

            if (venueId) {
                await venueServices.patch(venueId, formatted);
                enqueueSnackbar('Sub Venue updated successfully!', { variant: 'success' });
            } else {
                await venueServices.create(formatted);
                enqueueSnackbar('Sub Venue added successfully!', { variant: 'success' });
            }
            router.push(`/manage/venue`);
        } catch (error) {
            const message =
                error?.response?.data?.message || error?.message || 'Venue submission failed';
            enqueueSnackbar(message, { variant: 'error' });
        } finally {
            setSubmitting(false);
        }
    };

    useEffect(() => {
        const fetchVenueDetails = async () => {
            if (!pathname.includes('edit-sub-venue') || !venueId) return;
            setLoading(true);

            try {
                const venueData = await venueServices.get(venueId);
                const capacityRange = [
                    venueData?.capacity?.min || 0,
                    venueData?.capacity?.max || 0,
                ];

                if (venueData?.location?.coordinates?.length === 2) {
                    setLocation(venueData.location.coordinates);
                    setValue('location', venueData.location.coordinates);
                }

                setValue('name', venueData.name || '');

                if (venueData?.category) {
                    const categoryObject = await venueCategoryService.get(venueData.category);
                    setValue('category', categoryObject);
                }

                if (venueData.decors?.length) {
                    const amenityObjects = await Promise.all(
                        venueData.decors.map((id: string) =>
                            decorService.get(id)
                        )
                    );
                    setValue('decors', amenityObjects);
                }
                if (venueData?.eventCategories?.length) {
                    const eventCategoryObjects = await Promise.all(
                        venueData?.eventCategories.map((id: string) =>
                            eventCategoryService.get(id)
                        )
                    );
                    setValue('eventCategories', eventCategoryObjects);
                }

                if (venueData?.amenities?.length) {
                    const amenityObjects = await Promise.all(
                        venueData?.amenities.map((id: string) =>
                            amenitiesService.get(id)
                        )
                    );
                    setValue('amenities', amenityObjects);
                }

                if (venueData?.country) {
                    const countryObj = await countryService.get(venueData?.country);
                    setValue('country', countryObj);
                }

                if (venueData?.state) {
                    const stateObj = await stateService.get(venueData?.state);
                    setValue('state', stateObj);
                }

                if (venueData?.city) {
                    const cityObj = await cityService.get(venueData?.city);
                    setValue('city', cityObj);
                }
                setValue('shortDescription', venueData?.shortDescription || '');
                setValue('about', venueData?.about || '');
                setValue('landMark', venueData?.landMark || '');
                setValue('addressLine1', venueData?.addressLine1 || '');
                setValue('addressLine2', venueData?.addressLine2 || '');
                setValue('googleMapsLink', venueData?.googleMapsLink || '');
                setValue('appleMapsLink', venueData?.appleMapsLink || '');
                setValue('fullDayAllowed', venueData?.fullDayAllowed ?? '');
        setValue('perPlatePrice', venueData?.perPlatePrice || '');

                setValue(
                    'images',
                    (venueData?.images || []).map((imgPath: string) => ({
                        path: imgPath,
                        preview: `${config?.cdnUrl}${imgPath}`,
                    }))
                );
                setValue('termsAndConditions', venueData?.termsAndConditions || ['']);
                setValue('bookingType', venueData?.bookingType || 'on-request');
                setValue('capacity', capacityRange);
            } catch (error) {
                enqueueSnackbar('Failed to fetch venue data', { variant: 'error' });
            } finally {
                setLoading(false);
            }
        };

        fetchVenueDetails();
    }, [venueId, pathname, setValue, enqueueSnackbar]);


    const renderStepFor = (stepNum) => {
        switch (stepNum) {
            case 0:
                return (
                    <Box display="flex" flexDirection="column" gap={2}>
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


                                {!isSubVenue && (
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
                                )}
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

                                <Grid item xs={12} md={6}>
                                    <Controller
                                        name="basePrice"
                                        control={control}
                                        rules={{ required: true }}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                type="number"
                                                label="Base Price"
                                                fullWidth
                                            />
                                        )}
                                    />
                                </Grid>

                                   <Grid item xs={12} md={6}>
                                                  <Controller
                                                    name="perPlatePrice"
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field }) => (
                                                      <TextField
                                                        {...field}
                                                        type="number"
                                                        label="Per Plate Price"
                                                        fullWidth
                                                      />
                                                    )}
                                                  />
                                                </Grid>


                                <Grid item xs={12} md={6}>
                                    <Controller
                                        name="fullDayAllowed"
                                        control={control}
                                        rules={{
                                            validate: (value) =>
                                                typeof value === 'boolean' || 'Please select Yes or No',
                                        }}
                                        render={({ field, fieldState }) => (
                                            <TextField
                                                select
                                                fullWidth
                                                label="Does this sub-venue allow for full day booking ?"
                                                value={
                                                    field.value === true
                                                        ? 'true'
                                                        : field.value === false
                                                            ? 'false'
                                                            : ''
                                                }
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
                                            <DecorAutocomplete
                                                {...field}
                                                label="Decors"
                                                showChips
                                                 vendor={user?.vendor?._id}
                                            />
                                        )}
                                    />
                                </Grid>

                                <Grid item xs={12} md={12}>
                                    <Controller
                                        name="shortDescription"
                                        control={control}
                                        rules={{ required: true }}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                label="Short Description"
                                                fullWidth
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} md={12}>

                                    <Controller
                                        name="about"
                                        control={control}
                                        rules={{ required: true }}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                label="About"
                                                fullWidth
                                                multiline
                                                rows={3}
                                            />
                                        )}
                                    />
                                </Grid>

                            </Grid>
                        )}
                    </Box>
                );

            case 1:
                return <FileUploadMultiple name="images" required />;
            case 2:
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
                            rules={{ required: true }}
                            render={({ field }) => {
                                const [min, max] = field.value || ['', ''];

                                const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                                    const val = e.target.value;
                                    const newMin = val === '' ? '' : Number(val);
                                    field.onChange([newMin, max]);
                                };

                                const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                                    const val = e.target.value;
                                    const newMax = val === '' ? '' : Number(val);
                                    field.onChange([min, newMax]);
                                };

                                return (
                                    <Box>
                                        <Typography>Capacity: {min || 0} - {max || 0}</Typography>
                                        <Slider
                                            min={0}
                                            max={5000}
                                            value={[Number(min) || 0, Number(max) || 0]}
                                            valueLabelDisplay="auto"
                                            onChange={(_, val) => field.onChange(val)}
                                        />

                                        <Box display="flex" gap={2} mt={1}>
                                            <TextField
                                                type="number"
                                                size="small"
                                                label="Min"
                                                value={min === '' ? '' : min}
                                                onChange={handleMinChange}
                                                inputProps={{ min: 0, max: max || 5000 }}
                                            />
                                            <TextField
                                                type="number"
                                                size="small"
                                                label="Max"
                                                value={max === '' ? '' : max}
                                                onChange={handleMaxChange}
                                                inputProps={{ min: min || 0, max: 5000 }}
                                            />
                                        </Box>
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
                                    <Button
                                        variant="outlined"
                                        onClick={() => setStep(step - 1)}
                                    >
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
