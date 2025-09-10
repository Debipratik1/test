'use client';

import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

import { useTheme } from '@emotion/react';
import { useState, useEffect } from 'react';
import SwipeableViews from 'react-swipeable-views';

import {
    Box,
    Grid,
    Stack,
    Button,
    MenuItem,
    TextField,
    Typography,
    InputAdornment,
} from '@mui/material';

import { useRouter } from 'src/routes/hooks';

import { UserRole } from 'src/constants/UserRole';
import { VendorTypes } from 'src/constants/Vendor';
import { useUser } from 'src/contexts/user-context';
import { vendorService, vendorKycService } from 'src/request';
import { SignOutButton } from 'src/layouts/components/sign-out-button';

import { useSnackbar } from 'src/components/snackbar';
import CityAutocomplete from 'src/components/autocompletes/city-auto-complete';
import StateAutocomplete from 'src/components/autocompletes/state-auto-complete';
import CountryAutocomplete from 'src/components/autocompletes/country-auto-complete';
import { Iconify } from 'src/components/iconify';
import { Label } from 'src/components/label';

export const VENDOR_TYPE_OPTIONS = [
    { label: 'Venue Owners', value: VendorTypes.BUSINESS },
    { label: 'Service Providers', value: VendorTypes.PERSONAL },
];
const carouselImages = [
    '/caraousel/1.png',
    '/caraousel/2.png',
    '/caraousel/3.png',
];
const steps = ['Business Details', 'Tax & Bank Details'];

export function KycView() {
    const router = useRouter();
    const { user } = useUser();
    const { enqueueSnackbar } = useSnackbar();
    const theme = useTheme();
    const [activeStep, setActiveStep] = useState(0);
    const maxSteps = carouselImages.length;
    const handleNextCar = () => setActiveStep((prev) => prev + 1);
    const handleBackCar = () => setActiveStep((prev) => prev - 1);
    const handleStepChange = (step: number) => setActiveStep(step);

    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [kycStatus, setKycStatus] = useState<string | null>(null);
    const [vendorChecked, setVendorChecked] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
    const [selectedState, setSelectedState] = useState<Country | null>(null);
    const [selectedCity, setSelectedCity] = useState<Country | null>(null);


    const [formData, setFormData] = useState({
        businessName: '',
        businessType: '',
        businessAddress: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        pan: '',
        gst: '',
        bankName: '',
        accountNumber: '',
        ifscCode: '',
    });
    const [showAccountNumber, setShowAccountNumber] = useState(false);
    const [reAccountNumber, setReAccountNumber] = useState('');

    const validateForm = () => {
        const requiredFields: { [key: string]: string } = {
            businessName: 'Business name is required',
            businessType: 'Business type is required',
            addressLine1: 'Address Line 1 is required',
            addressLine2: 'Address Line 2 is required',
            country: 'Country is required',
            city: 'City is required',
            state: 'State is required',
            bankName: 'Bank name is required',
            accountNumber: 'Account Number is required',
            ifscCode: 'IFSC code is required',
        };

        if (formData.businessType === VendorTypes.BUSINESS) {
            requiredFields.pan = 'PAN number is required';
            requiredFields.gst = 'GST number is required';
        }

        for (const field in requiredFields) {
            const value = formData[field as keyof typeof formData];
            if (typeof value === 'string' && !value.trim()) {
                enqueueSnackbar(requiredFields[field], { variant: 'error' });
                return false;
            }
        }

        if (formData.pan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(formData.pan)) {
            enqueueSnackbar('Invalid PAN format (e.g., ABCDE1234F)', { variant: 'error' });
            return false;
        }

        if (formData.gst && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}[Z]{1}[0-9A-Z]{1}$/.test(formData.gst)) {
            enqueueSnackbar('Invalid GST number format', { variant: 'error' });
            return false;
        }

        if (formData.accountNumber && !/^\d{9,18}$/.test(formData.accountNumber)) {
            enqueueSnackbar('Account Number must be 9 to 18 digits', { variant: 'error' });
            return false;
        }

        if (formData.ifscCode && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifscCode)) {
            enqueueSnackbar('Invalid IFSC code (e.g., ABCD0001234)', { variant: 'error' });
            return false;
        }

        return true;
    };


    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleNext = () => {
        const requiredFieldsStep0 = [
            'businessName',
            'businessType',
            'addressLine1',
            'addressLine2',
            'city',
            'state',
        ];

        const requiredFieldsStep1 = [
            'pan',
            'gst',
            'bankName',
            'accountNumber',
            'ifscCode',
        ];

        const currentStepFields = step === 0 ? requiredFieldsStep0 : requiredFieldsStep1;

        for (const field of currentStepFields) {
            const value = formData[field as keyof typeof formData];
            const isValid =
                typeof value === 'string'
                    ? value.trim() !== ''
                    : typeof value === 'object' && value !== null
                        ? !!(value as any)._id
                        : !!value;

            if (!isValid) {
                const fieldLabel = field.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());
                enqueueSnackbar(`${fieldLabel} is required`, { variant: 'error' });
                return;
            }
        }

        if (step === 1 && formData.accountNumber !== reAccountNumber) {
            enqueueSnackbar('Account numbers do not match', { variant: 'error' });
            return;
        }

        setStep(step + 1);
    };



    const handleBack = () => setStep(step - 1);

    const handleSubmit = async () => {
        if (!validateForm()) return;
        if (formData.accountNumber !== reAccountNumber) {
            enqueueSnackbar('Account numbers do not match', { variant: 'error' });
            return;
        }

        try {
            setLoading(true);
            const payload = {
                ...formData,
                kycStatus: 'pending',
                createdBy: user?._id,
            };
            await vendorKycService.create(payload);
            enqueueSnackbar('KYC details submitted successfully!', { variant: 'success' });
            router.push('/dashboard');
        } catch (error) {
            enqueueSnackbar(error?.response?.data?.message || 'Submission failed', { variant: 'error' });
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        const checkVendorKYC = async () => {
            if (user?.role !== UserRole.VENDOR_ADMIN) {
                setVendorChecked(true);
                return;
            }

            if (user?.vendor?.kycStatus) {
                setKycStatus(user?.vendor?.kycStatus);
                setVendorChecked(true);

                if (user.vendor.kycStatus === 'approved') {
                    router.push('/manage/dashboard');
                }

                return;
            }

            try {
                const res = await vendorService.find({
                    createdBy: user._id,
                });

                const vendor = res?.data?.[0];

                if (vendor?.kycStatus) {
                    setKycStatus(vendor.kycStatus);

                    if (vendor.kycStatus === 'approved') {
                        router.push('/manage/dashboard');
                    }
                }
            } catch (error) {
                console.error('Failed to fetch vendor data:', error);
            } finally {
                setVendorChecked(true);
            }
        };

        if (user?._id) {
            checkVendorKYC();
        }
    }, [user, router]);


    useEffect(() => {
        const timer = setInterval(() => {
            setActiveStep((prevActiveStep) =>
                prevActiveStep === maxSteps - 1 ? 0 : prevActiveStep + 1
            );
        }, 3000);

        return () => {
            clearInterval(timer);
        };
    }, [maxSteps]);



    return (
        <Grid container sx={{ height: '100dvh' }}>
            <Grid
                item
                md={5}
                sx={{
                    display: { xs: 'none', md: 'flex' },
                    height: '100%',
                    p: 0,
                    m: 0,
                    position: 'relative',
                    flexDirection: 'column',
                }}
            >

                <Box
                    sx={{
                        height: '100%',
                        width: '100%',
                    }}
                >
                    <SwipeableViews
                        axis={theme.direction === 'rtl' ? 'x-reverse' : 'x'}
                        index={activeStep}
                        onChangeIndex={handleStepChange}
                        enableMouseEvents
                        style={{ height: '100%' }}
                        containerStyle={{ height: '100%' }}
                    >
                        {carouselImages.map((step, index) => (
                            <Box
                                key={index}
                                component="img"
                                src={step}
                                alt={`carousel-image-${index + 1}`}
                                sx={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    display: 'block',
                                    m: 0,
                                    p: 0,
                                }}
                            />
                        ))}
                    </SwipeableViews>
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                            position: 'absolute',
                            bottom: 16,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            zIndex: 10,
                            backgroundColor: 'rgba(0,0,0,0.4)',
                            px: 2,
                            py: 1,
                            borderRadius: 2,
                        }}
                    >
                        {carouselImages.map((_, index) => (
                            <Box
                                key={index}
                                onClick={() => setActiveStep(index)}
                                sx={{
                                    width: 10,
                                    height: 10,
                                    borderRadius: '50%',
                                    backgroundColor: index === activeStep ? 'primary.main' : 'grey.400',
                                    cursor: 'pointer',
                                }}
                            />
                        ))}
                    </Stack>
                </Box>
            </Grid>

            <Grid
                item
                md={7}
                xs={12}
                sx={{
                    height: '100%',
                    overflowY: 'auto',
                    p: 3,
                    position: 'relative',
                }}
            >
                <Box
                    sx={{
                        position: 'absolute',
                        top: 16,
                        right: 24,
                        zIndex: 2,
                    }}
                >
                    <SignOutButton sx={{ height: '30px' }} />
                </Box>
                <Box
                    sx={{
                        width: '100%',
                        maxWidth: 500,
                        mx: 'auto',
                        minHeight: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'flex-start',
                        textAlign: 'left',
                        px: 2,
                    }}
                >
                    {!vendorChecked ? (
                        <Typography fontWeight={500} color="text.secondary">
                            Checking KYC status...
                        </Typography>
                    ) : kycStatus === 'rejected' ? (
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                p: 3,
                                textAlign: 'center',
                            }}
                        >
                            <Box sx={{ maxWidth: '100px' }}>
                                <img
                                    src="/logo/Skyeone.png"
                                    alt="Pending Icon"
                                    width="100%"
                                    // height="60"
                                    style={{ marginBottom: 24 }}
                                />
                            </Box>
                            <img
                                src="/logo/Group.png"
                                alt="Pending Icon"
                                width="60"
                                height="60"
                                style={{ marginBottom: 24 }}
                            />
                            <Typography fontSize="24px" fontWeight={700} gutterBottom>
                                Sorry we could not process your request.
                            </Typography>
                            <Typography variant="body1" color="text.secondary" mb={4}>
                                Thanks for reaching out! Your request for business approval was not approved. This might take a few days to get approval.
                            </Typography>
                        </Box>

                    ) : kycStatus === 'pending' ? (
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                p: 3,
                                textAlign: 'center',
                            }}
                        >
                            <Box sx={{ maxWidth: '100px' }}>
                                <img
                                    src="/logo/Skyeone.png"
                                    alt="Pending Icon"
                                    width="100%"
                                    // height="60"
                                    style={{ marginBottom: 24 }}
                                />
                            </Box>
                            <img
                                src="/logo/watch.png"
                                alt="Pending Icon"
                                width="60"
                                height="60"
                                style={{ marginBottom: 24 }}
                            />
                            <Typography fontSize="24px" fontWeight={700} gutterBottom>
                                We've submitted your business approval request.
                            </Typography>
                            <Typography variant="body1" color="text.secondary" mb={4}>
                                Thanks for reaching out! Your request for business approval has been successfully submitted.
                                This might take a few days to get approval.
                            </Typography>
                            <Label color='info'>
                                <Typography fontSize={"14px"}>
                                    For any queries regarding approval, please contact us at: <b>+91 96588 73518</b>
                                </Typography>
                              
                            </Label>
                        </Box>

                    ) : (
                        <>
                            <Box mb={3}>
                                <img src="/logo/Skyeone.png" alt="Logo" style={{ width: 120, height: 'auto' }} />
                            </Box>

                            {/* Step title */}
                            <Typography color="error" fontWeight={500} mb={1}>
                                Step {step + 1}/2
                            </Typography>
                            <Typography variant="h4" fontWeight={700} mb={0.5}>
                                {step === 0 ? 'Basic details' : ''}
                            </Typography>
                            <Typography color="text.secondary" mb={3}>
                                {step === 0
                                    ? 'Add basic details for your business'
                                    : 'Add your banking and tax information'}
                            </Typography>
                            <Stack spacing={2} sx={{ width: '100%' }}>
                                {step === 0 ? (
                                    <>
                                        <TextField
                                            label="Business name"
                                            fullWidth
                                            value={formData.businessName}
                                            onChange={(e) => handleChange('businessName', e.target.value)}
                                        />
                                        <TextField
                                            select
                                            label="Business Type"
                                            fullWidth
                                            value={formData.businessType}
                                            onChange={(e) => handleChange('businessType', e.target.value)}
                                        >
                                            {VENDOR_TYPE_OPTIONS.map((option) => (
                                                <MenuItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                        <TextField
                                            label="Address Line 1"
                                            fullWidth
                                            value={formData.addressLine1}
                                            onChange={(e) => handleChange('addressLine1', e.target.value)}
                                        />
                                        <TextField
                                            label="Address Line 2"
                                            fullWidth
                                            value={formData.addressLine2}
                                            onChange={(e) => handleChange('addressLine2', e.target.value)}
                                        />

                                        <CountryAutocomplete
                                            value={selectedCountry}
                                            onChange={(country) => {
                                                setSelectedCountry(country);
                                                setSelectedState(null);
                                                setSelectedCity(null);
                                                setFormData((prev) => ({ ...prev, country }));
                                            }}
                                            label="Country"
                                            placeholder="Select a country"
                                            fullWidth
                                        />

                                        <StateAutocomplete
                                            value={selectedState}
                                            onChange={(state) => {
                                                setSelectedState(state);
                                                setSelectedCity(null);
                                                setFormData((prev) => ({ ...prev, state }));
                                            }}
                                            countryId={selectedCountry?._id}
                                            label="State"
                                            placeholder="Select a state"
                                            fullWidth
                                            disabled={!selectedCountry}
                                        />

                                        <CityAutocomplete
                                            value={selectedCity}
                                            onChange={(city) => {
                                                setSelectedCity(city);
                                                setFormData((prev) => ({ ...prev, city }));
                                            }}
                                            stateId={selectedState?._id}
                                            label="City"
                                            placeholder="Select a city"
                                            fullWidth
                                            disabled={!selectedState}
                                        />




                                    </>
                                ) : (
                                    <>
                                        <TextField
                                            label="PAN"
                                            fullWidth
                                            value={formData.pan}
                                            onChange={(e) => handleChange('pan', e.target.value)}
                                        />
                                        <TextField
                                            label="GST"
                                            fullWidth
                                            value={formData.gst}
                                            onChange={(e) => handleChange('gst', e.target.value)}
                                        />
                                        <TextField
                                            label="Bank Name"
                                            fullWidth
                                            value={formData.bankName}
                                            onChange={(e) => handleChange('bankName', e.target.value)}
                                        />
                                        <TextField
                                            label="Account Number"
                                            fullWidth
                                            type={showAccountNumber ? 'text' : 'password'}
                                            value={formData.accountNumber}
                                            onChange={(e) => handleChange('accountNumber', e.target.value)}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <Iconify
                                                            icon={showAccountNumber ? 'mdi:eye-off' : 'mdi:eye'}
                                                            onClick={() => setShowAccountNumber(!showAccountNumber)}
                                                            style={{ cursor: 'pointer', fontSize: 22 }}
                                                        />
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />

                                        <TextField
                                            label="Re-enter Account Number"
                                            fullWidth
                                            type={showAccountNumber ? 'text' : 'password'}
                                            value={reAccountNumber}
                                            onChange={(e) => setReAccountNumber(e.target.value)}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <Iconify
                                                            icon={showAccountNumber ? 'mdi:eye-off' : 'mdi:eye'}
                                                            onClick={() => setShowAccountNumber(!showAccountNumber)}
                                                            style={{ cursor: 'pointer', fontSize: 22 }}
                                                        />
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />

                                        <TextField
                                            label="IFSC Code"
                                            fullWidth
                                            value={formData.ifscCode}
                                            onChange={(e) => handleChange('ifscCode', e.target.value)}
                                        />
                                    </>
                                )}
                                <Stack direction="row" spacing={2} mt={2}>
                                    {step > 0 && (
                                        <Button fullWidth variant="outlined" onClick={handleBack}>
                                            Back
                                        </Button>
                                    )}
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        sx={{
                                            backgroundColor: '#E30613',
                                            fontWeight: 600,
                                            '&:hover': { backgroundColor: '#c40010' },
                                        }}
                                        onClick={step === steps.length - 1 ? handleSubmit : handleNext}
                                    >
                                        {step === 1 ? 'Submit' : 'Continue'}
                                    </Button>
                                </Stack>
                            </Stack>
                        </>
                    )}
                </Box>
            </Grid>


        </Grid>
    );
}
