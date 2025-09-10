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
import { useDropzone } from 'react-dropzone';
import CloseIcon from '@mui/icons-material/Close';
import { UploadPlaceholder } from 'src/components/upload/components/placeholder';


export default function SubVenueEditPage() {
    const [step, setStep] = useState(0);
    const [submitting, setSubmitting] = useState(false);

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
        `Add Sub venue images`,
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
            country: null,
            state: null,
            city: null,
            location: null,
            perPlatePrice: '',
            amenities: [],
            images: [],
            googleMapsLink: '',
            appleMapsLink: '',
            termsAndConditions: [''],
            bookingType: 'on-request',
            capacity: [50, 200],
            fullDayAllowed: '',
            decors: [],
            basePrice: '',
            isInHouseDecorIncluded: '',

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
        0: ['name', 'eventCategories', 'category', 'perPlatePrice', 'shortDescription', 'about', 'amenities', 'fullDayAllowed', 'basePrice', 'decors', 'isInHouseDecorIncluded'],
        // 1: ['landMark', 'addressLine1', 'country', 'state', 'city', 'googleMapsLink', 'appleMapsLink', 'location'],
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
            const isInHouseDecorIncluded = watch('isInHouseDecorIncluded');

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
            const parentVenue = await venueServices.get(venueId);
            const formatted = {
                ...data,
                images: formattedImages,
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

                if (venueData?.eventCategories?.length) {
                    const eventCategoryObjects = await Promise.all(
                        venueData?.eventCategories.map((id: string) =>
                            eventCategoryService.get(id)
                        )
                    );
                    setValue('eventCategories', eventCategoryObjects);
                }
                if (venueData?.decors?.length) {
                    const amenityObjects = await Promise.all(
                        venueData?.decors.map((id: string) =>
                            decorService.get(id)
                        )
                    );
                    setValue('decors', amenityObjects);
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

                if (venueData?.images?.length) {
                    const imageObjects = await Promise.all(
                        venueData.images.map(async (img: any) => {
                            // Fetch event category objects for this image
                            let eventCategoryObjects: any[] = [];
                            if (img.eventCategories?.length) {
                                eventCategoryObjects = await Promise.all(
                                    img.eventCategories.map((id: string) => eventCategoryService.get(id))
                                );
                            }

                            return {
                                path: img.image, // ✅ correct field
                                preview: `${config?.cdnUrl}${img.image}`, // ✅ show image
                                eventCategories: eventCategoryObjects, // ✅ prefilled categories
                                _id: img._id, // keep reference if needed
                            };
                        })
                    );

                    setValue('images', imageObjects);
                }
                setValue('shortDescription', venueData?.shortDescription || '');
                setValue('about', venueData?.about || '');
                setValue('landMark', venueData?.landMark || '');
                setValue('addressLine1', venueData?.addressLine1 || '');
                setValue('addressLine2', venueData?.addressLine2 || '');
                setValue('googleMapsLink', venueData?.googleMapsLink || '');
                setValue('appleMapsLink', venueData?.appleMapsLink || '');
                setValue('fullDayAllowed', venueData.fullDayAllowed ?? '');
                setValue('basePrice', venueData?.basePrice ?? '');
                setValue('isInHouseDecorIncluded', venueData.isInHouseDecorIncluded ?? '');
                setValue('perPlatePrice', venueData?.perPlatePrice || '');

                setValue('termsAndConditions', venueData?.termsAndConditions || ['']);
                setValue('bookingType', venueData?.bookingType || 'on-request');
                setValue('capacity', capacityRange);
            } catch (error) {
                enqueueSnackbar('Failed to fetch venue data', { variant: 'error' });
            }
        };

        fetchVenueDetails();
    }, [venueId, pathname, setValue, enqueueSnackbar]);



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
                    <Box display="flex" flexDirection="column" gap={2}>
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
                                            label="Sub Venue Name"
                                            variant="outlined"
                                            value={field.value || ''}
                                        />
                                    )}
                                />

                            </Grid>

                            {/* 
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
                            )} */}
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
                                    name="isInHouseDecorIncluded"
                                    control={control}
                                    rules={{
                                        validate: (value) =>
                                            typeof value === 'boolean' || 'Please select Yes or No',
                                    }}
                                    render={({ field, fieldState }) => (
                                        <TextField
                                            select
                                            fullWidth
                                            label="Does this venue included in house decoration ?"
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
                                        <DecorAutocomplete
                                            {...field}
                                            label="Decors"
                                            showChips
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
                    </Box>
                );
            case 1:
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
                                                        value={Array.isArray(field.value) ? field.value : []}
                                                        onChange={(newValue: any) => {
                                                            field.onChange(newValue);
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

                        <Box>
                            <Controller
                                name="capacity"
                                control={control}
                                rules={{
                                    required: 'Capacity is required',
                                    validate: ([min, max]) => {
                                        const minVal = Number(min);
                                        const maxVal = Number(max);

                                        if (!min && !max) return 'Both Min and Max are required';
                                        if (isNaN(minVal) || isNaN(maxVal)) return 'Capacity must be a number';
                                        if (minVal < 0 || maxVal < 0) return 'Capacity cannot be negative';
                                        if (minVal > maxVal) return 'Min should be less than or equal to Max';
                                        return true;
                                    },
                                }}
                                render={({ field, fieldState }) => {
                                    const [min, max] = field.value ?? ["", ""];

                                    const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                                        field.onChange([e.target.value, max]);
                                    };

                                    const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                                        field.onChange([min, e.target.value]);
                                    };

                                    return (
                                        <Box>
                                            <Typography>
                                                Capacity: {min || 0} - {max || 0}
                                            </Typography>

                                            <Slider
                                                min={0}
                                                max={5000}
                                                value={[Number(min) || 0, Number(max) || 0]}
                                                onChange={(_, val) => field.onChange(val)}
                                                valueLabelDisplay="auto"
                                            />

                                            <Box display="flex" gap={2} mt={1}>
                                                <TextField
                                                    type="number"
                                                    size="small"
                                                    label="Min"
                                                    value={min}
                                                    onChange={handleMinChange}
                                                    inputProps={{ min: 0, max: Number(max) || 5000 }}
                                                    error={!!fieldState.error}
                                                />
                                                <TextField
                                                    type="number"
                                                    size="small"
                                                    label="Max"
                                                    value={max}
                                                    onChange={handleMaxChange}
                                                    inputProps={{ min: Number(min) || 0, max: 5000 }}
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
