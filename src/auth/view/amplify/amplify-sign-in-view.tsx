'use client';

import { z as zod } from 'zod';
import { useSnackbar } from 'notistack';
import { usePathname } from 'next/navigation';
import { useMemo, useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';
import { MenuItem, TextField, Typography } from '@mui/material';

import { useRouter } from 'src/routes/hooks';

import { useBoolean } from 'src/hooks/use-boolean';

import { UserRole } from 'src/constants/UserRole';

import { Iconify } from 'src/components/iconify';
import { Form, RHFCode } from 'src/components/hook-form';

import { FormHead } from '../../components/form-head';
import { useUser } from '../../../contexts/user-context';
import { useAppContext } from "../../../contexts/app-context";
import { authService, userService, otpSendService, otpVerifyService } from '../../../request';

export function AmplifySignInView() {
  const router = useRouter();
  const { enqueueSnackbar } = useSnackbar();
  const password = useBoolean();
  const pathname = usePathname();
  const [isSignUp, setIsSignUp] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [isPersonalDetailsSubmitted, setIsPersonalDetailsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { isLoading, setState, user } = useUser();
  const [verifiedPhone, setVerifiedPhone] = useState('');
  const [justSignedUp, setJustSignedUp] = useState(false);
  const handleNavigate = (path: string) => {
    window.open(path, '_blank');
  };

  const { appType } = useAppContext();

  console.log("::: apptype", appType);


  const schema = useMemo(() => {
    if (!isSignUp) {
      return zod.object({
        email: zod.string().email('Invalid email'),
        password: zod.string().min(6, 'Password must be at least 6 characters'),
      });
    }
    if (!isOtpSent) {
      return zod.object({
        phone: zod
          .string()
          .min(10, 'Please enter a valid phone number')
          .max(10, 'Please enter a valid phone number')
          .regex(/^\d+$/, 'Please enter a valid phone number')
      });
    }

    if (!isOtpVerified) {
      return zod.object({
        phone: zod.string().min(10, 'Enter valid phone number'),
        code: zod
          .string()
          .min(6, 'Enter OTP')
          .max(6, 'OTP must be 6 digits'),
      });
    }

    return zod.object({
      firstName: zod
        .string({ required_error: 'Enter first name' })
        .refine((val) => val.trim() !== '', { message: 'Enter first name' }),

      middleName: zod.string().optional(),

      lastName: zod
        .string({ required_error: 'Enter last name' })
        .refine((val) => val.trim() !== '', { message: 'Enter last name' }),

      gender: zod
        .string({ required_error: 'Select gender' })
        .refine((val) => val.trim() !== '', { message: 'Select gender' }),

      phone: zod
        .string({ required_error: 'Enter phone number' })
        .length(10, 'Enter valid phone number')
        .regex(/^\d+$/, 'Phone must be numeric'),

      email: zod
        .string({ required_error: 'Enter email' })
        .email('Invalid email'),

      password: zod
        .string({ required_error: 'Enter password' })
        .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Password must have a letter and a number'),
    });


  }, [isSignUp, isOtpSent, isOtpVerified]);

  const methods = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
      code: '',
      firstName: '',
      middleName: '',
      lastName: '',
      gender: '',
      phone: '',

    },
    mode: 'onSubmit',
  });

  const {
    handleSubmit,
    register,
    formState: { isSubmitting },
  } = methods;

  const toggleFormMode = () => {
    const values = methods.getValues();

    setIsSignUp((prev) => !prev);
    setIsOtpSent(false);
    setIsOtpVerified(false);
    setIsPersonalDetailsSubmitted(false);
    setErrorMsg('');

    methods.reset({
      email: '',
      password: '',
      phone: '',
      code: '',
      firstName: '',
      middleName: '',
      lastName: '',
      gender: '',
    });
  };

  const onFormSubmit = handleSubmit(async (data) => {
    try {
      if (!isSignUp) return onLogin(data);

      if (!isOtpSent) {
        if (!data.phone || data.phone.length < 10) {
          enqueueSnackbar('Phone number must be at least 10 digits', { variant: 'error' });
          return;
        }

        await otpSendService.create({ phone: data.phone });
        enqueueSnackbar('OTP sent successfully', { variant: 'success' });
        setIsOtpSent(true);
        return;
      }

      if (!isOtpVerified) {

        await otpVerifyService.create({ phone: data.phone, otp: data.code });
        setVerifiedPhone(data.phone);
        enqueueSnackbar('OTP verified successfully', { variant: 'success' });
        setIsOtpVerified(true);
        return;
      }

      const userPayload = {
        firstName: data.firstName,
        middleName: data.middleName,
        lastName: data.lastName,
        gender: data.gender,
        phone: verifiedPhone,
        email: data.email,
        password: data.password,
        role: UserRole?.VENDOR_ADMIN,
      };

      const newUser = await userService.create(userPayload);

      const loginResp = await authService.authenticate({
        email: data.email,
        password: data.password,
        strategy: 'local',
      });
      const { access_token: token, user: loggedInUser } = loginResp;
      const tokenName = process.env.NEXT_PUBLIC_COOKIE_NAME || '__skdc';
      const cookieDomain = process.env.NEXT_PUBLIC_COOKIE_DOMAIN || 'localhost';
      const isSecure = process.env.NODE_ENV === 'production';
      document.cookie = `${tokenName}=${token}; path=/; max-age=${7 * 24 * 60 * 60}; ${isSecure ? 'secure;' : ''
        }samesite=Lax; domain=${cookieDomain}`;
      setState({ user: loggedInUser, isLoading: false, error: null });
      enqueueSnackbar('Account created successfully.', { variant: 'success' });
      setJustSignedUp(true);
      router.push('/kyc');


      methods.reset({
        email: '',
        password: '',
        phone: '',
        code: '',
        firstName: '',
        middleName: '',
        lastName: '',
        gender: '',
      });
      setIsSignUp(false);

      setIsOtpSent(false);
      setIsOtpVerified(false);
      setIsPersonalDetailsSubmitted(false);
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'An unexpected error occurred';

      setErrorMsg(message);
    }
  });


  const onLogin = async (data) => {
    try {
      const resp = await authService.authenticate({
        email: data.email,
        password: data.password,
        strategy: 'local',
      });

      const { access_token: token, user } = resp;
      const tokenName = process.env.NEXT_PUBLIC_COOKIE_NAME || '__skdc';
      const cookieDomain = process.env.NEXT_PUBLIC_COOKIE_DOMAIN || 'localhost';
      const isSecure = process.env.NODE_ENV === 'production';

      document.cookie = `${tokenName}=${token}; path=/; max-age=${7 * 24 * 60 * 60
        }; ${isSecure ? 'secure;' : ''}samesite=Lax; domain=${cookieDomain}`;

      setState({ user, isLoading: false, error: null });
      enqueueSnackbar('Login Successfully', { variant: 'success' });
      // console.log('Logged-in user:', user);

      if (user?.role === UserRole.SK_ADMIN || user?.role === UserRole.SK_EMPLOYEE) {
        router.push('/admin/dashboard');
      } else {
        router.push('/manage/dashboard');
      }
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'An unexpected error occurred';

      setErrorMsg(message);
    }
  };



  useEffect(() => {
    if (!isLoading && user && pathname === '/login' && !justSignedUp) {
      if (user?.role === UserRole.SK_ADMIN || user?.role === UserRole.SK_EMPLOYEE) {
        router.push('/admin/dashboard');
      } else {
        router.push('/manage/dashboard');
      }
    }
  }, [isLoading, user, pathname, justSignedUp, router]);




  const renderSignupFields = () => {
    if (!isOtpSent) {
      return (
        <TextField
          label="Phone Number"
          fullWidth
          type="tel"
          inputMode="numeric"
          error={!!methods.formState.errors.phone}
          helperText={methods.formState.errors.phone?.message}
          {...register('phone')}
          onInput={(e) => {
            e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, '');
          }}
        />
      );
    }

    if (!isOtpVerified) {
      return (
        <>
          <TextField
            label="Phone Number"
            disabled
            fullWidth
            value={methods.getValues('phone')}
          />
          <RHFCode name="code" />
        </>
      );
    }

    return (
      <>

        <Controller
          name="firstName"
          control={methods.control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              label="First Name"
              fullWidth
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
            />
          )}
        />

        <TextField
          label="Middle Name"
          fullWidth
          {...register('middleName')}
        />
        <TextField
          label="Last Name"
          fullWidth
          {...register('lastName')}
          error={!!methods.formState.errors.lastName}
          helperText={methods.formState.errors.lastName?.message}
        />
        <TextField
          select
          label="Gender"
          fullWidth
          {...register('gender')}
          error={!!methods.formState.errors.gender}
          helperText={methods.formState.errors.gender?.message}
        >
          <MenuItem value="male">Male</MenuItem>
          <MenuItem value="female">Female</MenuItem>
          <MenuItem value="other">Other</MenuItem>
        </TextField>
        <TextField
          label="Email"
          fullWidth
          {...register('email')}
          error={!!methods.formState.errors.email}
          helperText={methods.formState.errors.email?.message}
        />
        <TextField
          label="Password"
          type="password"
          fullWidth
          {...register('password')}
          error={!!methods.formState.errors.password}
          helperText={methods.formState.errors.password?.message}
        />
      </>
    );
  };



  const renderLoginFields = () => (
    <>
      <TextField label="Email" fullWidth {...register('email')} />
      <TextField
        label="Password"
        type={password.value ? 'text' : 'password'}
        fullWidth
        {...register('password')}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={password.onToggle} edge="end">
                <Iconify icon={password.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
    </>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        minHeight: '70dvh',
      }}
    >
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'

        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            width: '100%',
            maxWidth: 500,
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
            <Box component="img" src="/logo/Skyeone.png" alt="Logo" sx={{ maxWidth: 100 }} />
          </Box>
          <FormHead
            title={
              isSignUp
                ? isOtpVerified
                  ? 'Complete your profile'
                  : isOtpSent
                    ? 'Verify OTP'
                    : 'Sign up to showcase your business and attract potential clients !'
                : 'Login to your account'
            }
            description={
              isSignUp && !isOtpSent && (
                <Typography>
                 Enter your phone number to continue
                </Typography>
              )
            }
            sx={{ textAlign: { xs: 'left', md: 'left' }, mb: 5 }}
          />


          {!!errorMsg && <Alert severity="error" sx={{ mb: 3 }}>{errorMsg}</Alert>}

          <Form methods={methods} onSubmit={onFormSubmit}>
            <Box gap={3} display="flex" flexDirection="column">
              {isSignUp ? renderSignupFields() : renderLoginFields()}

              <LoadingButton
                fullWidth
                color="primary"
                size="large"
                type="submit"
                variant="contained"
                loading={isSubmitting}
              >
                {isSignUp
                  ? isOtpSent
                    ? isOtpVerified
                      ? 'Submit'
                      : 'Verify OTP'
                    : 'Send OTP'
                  : 'Log in'}
              </LoadingButton>

              <Typography variant="body2" textAlign="center">
                {isSignUp ? 'Already have an account? ' : 'Don’t have an account? '}
                <Typography
                  variant="body2"
                  color="error"
                  onClick={toggleFormMode}
                  sx={{ cursor: 'pointer', fontWeight: 500, display: 'inline' }}
                >
                  {isSignUp ? 'Log in' : 'Sign up'}
                </Typography>
              </Typography>
            </Box>
          </Form>
        </Box>
      </Box>
      {isSignUp && (!isOtpSent || (isOtpSent && !isOtpVerified)) && (
        <Box
          sx={{
            px: 2,
            pt: 5,
            textAlign: 'center',
            display: 'flex',
            justifyContent: 'flex-end',

          }}
        >
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
            By signing up, you acknowledge that you have read and agree to our{' '}
            <Box component="span" sx={{ color: 'primary.main', fontWeight: 500, cursor: 'pointer', }} onClick={() => handleNavigate('/term-conditions')}>
              Terms of Service
            </Box>{' '}
            and{' '}
            <Box component="span" sx={{ color: 'primary.main', fontWeight: 500, cursor: 'pointer', }} onClick={() => handleNavigate('/term-conditions')}>
              Privacy Policies
            </Box>.
          </Typography>
        </Box>
      )}
    </Box>

  );
}
