'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  Container,
  Grid,
  TextField,
  Typography,
} from '@mui/material';
import Link from 'next/link';
import { useSnackbar } from 'notistack';
import { otpSendService, otpVerifyService, userService } from 'src/request';
import { UserRole } from 'src/constants/UserRole';
import { RHFCode } from 'src/components/hook-form';
import { FormProvider, useForm } from 'react-hook-form';
import { useUser } from 'src/contexts/user-context';

export function LogInView() {
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode');
  const { enqueueSnackbar } = useSnackbar();

  const [showSignUp, setShowSignUp] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [verifiedPhone, setVerifiedPhone] = useState('');
  const [resendDisabled, setResendDisabled] = useState(true);
  const [otpTimer, setOtpTimer] = useState(60);
  const [hasSentOtp, setHasSentOtp] = useState(false);
  const { user, setState } = useUser();
  const { router } = useRouter();
  const methods = useForm({
    defaultValues: { phone: '', code: '' },
  });

  const { handleSubmit, watch, setValue } = methods;
  const phone = watch('phone');
  const code = watch('code');

  useEffect(() => {
    setShowSignUp(mode === 'signup');
  }, [mode]);

  const startOtpCountdown = () => {
    setOtpTimer(60);
    setResendDisabled(true);
    const timer = setInterval(() => {
      setOtpTimer(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setResendDisabled(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleLogin = async () => {
    try {
      if (!phone || phone.length < 10) {
        enqueueSnackbar('Phone number must be at least 10 digits', { variant: 'error' });
        return;
      }
      enqueueSnackbar('Login successful (mock)', { variant: 'success' });
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Login failed', { variant: 'error' });
    }
  };

  const handleSignUp = async () => {
    try {
      // Step 1: Send OTP if not sent yet
      if (!isOtpSent) {
        if (!phone || phone.length < 10) {
          enqueueSnackbar('Phone number must be at least 10 digits', { variant: 'error' });
          return;
        }

        await otpSendService.create({ phone });
        enqueueSnackbar('OTP sent successfully', { variant: 'success' });
        setIsOtpSent(true);
        setHasSentOtp(true);
        startOtpCountdown();
        return;
      }

      if (!isOtpVerified) {
        if (!code) {
          enqueueSnackbar('Please enter OTP', { variant: 'error' });
          return;
        }

        const otpResponse = await otpVerifyService.create({ phone, otp: code, strategy: 'phone' });

        if (otpResponse?.newUser === false) {
          console.log("OTP response:", otpResponse);

          const { access_token: token, user: loggedInUser } = otpResponse;
          console.log("Access token:", token);
          console.log("Logged-in user:", loggedInUser);

          if (!token) {
            enqueueSnackbar('Login failed: Token not received', { variant: 'error' });
            return;
          }

          const tokenName = process.env.NEXT_PUBLIC_COOKIE_NAME || '__skdc';
          const isSecure = process.env.NODE_ENV === 'production';
          const cookieDomain =
            process.env.NODE_ENV === 'production'
              ? process.env.NEXT_PUBLIC_COOKIE_DOMAIN
              : undefined;

          let cookieStr = `${tokenName}=${token}; path=/; max-age=${7 * 24 * 60 * 60}; samesite=Lax; ${isSecure ? 'secure;' : ''
            }`;
          if (cookieDomain) {
            cookieStr += ` domain=${cookieDomain};`;
          }
          document.cookie = cookieStr;
          setState(prev => ({ ...prev, user: loggedInUser, isLoading: false, error: null }));
          enqueueSnackbar('Mobile number already registered. Logging in…', { variant: 'info' });

          router.push('/home');
          return;
        }




        // OTP verified for a new user
        enqueueSnackbar('OTP verified successfully', { variant: 'success' });
        setVerifiedPhone(phone);
        setIsOtpVerified(true);
        return;
      }

      // Step 3: Create new user
      const userPayload = {
        firstName: 'John',
        lastName: 'Doe',
        gender: 'male',
        phone: verifiedPhone,
        email: 'demo@email.com',
        password: 'demo123',
        role: UserRole?.USER,
      };

      await userService.create(userPayload);
      enqueueSnackbar('Account created successfully!', { variant: 'success' });

      setShowSignUp(false);
      setIsOtpSent(false);
      setIsOtpVerified(false);
      setValue('phone', '');
      setValue('code', '');
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Sign up failed', { variant: 'error' });
    }
  };



  const handleResendOtp = async () => {
    try {
      await otpSendService.create({ phone });
      enqueueSnackbar('OTP resent successfully', { variant: 'success' });
      startOtpCountdown();
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Failed to resend OTP', { variant: 'error' });
    }
  };

  return (
    <Container maxWidth="lg" sx={{ pt: 2 }}>
      <Card
        sx={{
          borderRadius: 4,
          overflow: 'hidden',
          width: '100%',
          maxWidth: 760,
          mx: 'auto',
          boxShadow: 0,
          height: '480px',
          display: 'flex',
        }}
      >
        <FormProvider {...methods}>
          <form
            onSubmit={handleSubmit(showSignUp ? handleSignUp : handleLogin)}
            style={{ width: '100%', height: '100%' }}
          >
            <Grid container sx={{ height: '100%' }}>
              <Grid
                item
                xs={12}
                md={4.4}
                sx={{ height: '100%', display: { xs: 'none', md: 'block' } }}
              >
                <Box sx={{ height: '100%', width: '100%' }}>
                  <Box
                    component="img"
                    src="/assets/background/Login-Card.png"
                    alt="Wedding"
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                </Box>
              </Grid>

              <Grid item xs={12} md={6.6} sx={{ height: '100%' }}>
                <Box sx={{ p: 5, bgcolor: '#fff', height: '100%' }}>
                  {showSignUp ? (
                    <>
                      <Typography variant="h6" fontWeight={600} mb={1}>
                        {isOtpSent ? 'Verify One Time Password' : 'Sign up to Skyeone'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" mb={3}>
                        {isOtpSent
                          ? 'Check your phone for 6 digit code'
                          : 'Enter your mobile number to receive an OTP'}
                      </Typography>

                      {!isOtpSent && (
                        <TextField
                          label="Mobile Number"
                          fullWidth
                          placeholder="10 digit number"
                          {...methods.register('phone')}
                          sx={{ mb: 2 }}
                          type="tel"
                          inputProps={{
                            maxLength: 10,
                            pattern: "[0-9]*",
                            inputMode: "numeric",
                            onInput: (e: any) => {
                              e.target.value = e.target.value.replace(/\D/g, '');
                            },
                          }}
                        />
                      )}

                      {isOtpSent && !isOtpVerified && <RHFCode name="code" sx={{ pb: 2 }} />}

                      <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        sx={{ bgcolor: '#D1232A', mb: 2 }}
                      >
                        {isOtpVerified
                          ? 'Complete Sign Up'
                          : isOtpSent
                            ? 'Verify OTP'
                            : 'Send OTP'}
                      </Button>

                      {hasSentOtp && isOtpSent && !isOtpVerified && (
                        <>
                          <Typography variant="body2" mb={1}>
                            <Box component="span" color="text.secondary">
                              Code expires in:{' '}
                            </Box>
                            <Box component="span" color="primary.main">
                              {`00:${otpTimer.toString().padStart(2, '0')}`}
                            </Box>
                          </Typography>

                          <Button
                            type="button"
                            fullWidth
                            variant="outlined"
                            sx={{
                              mb: 2,
                              color: resendDisabled ? 'grey.500' : 'primary.main',
                              borderColor: resendDisabled ? 'grey.400' : 'primary.main',
                              pointerEvents: resendDisabled ? 'none' : 'auto',
                              '&:hover': {
                                borderColor: resendDisabled ? 'grey.400' : 'primary.dark',
                                backgroundColor: resendDisabled
                                  ? 'transparent'
                                  : 'rgba(25, 35, 42, 0.04)',
                              },
                            }}
                            onClick={handleResendOtp}
                            disabled={resendDisabled}
                          >
                            Resend OTP
                          </Button>
                        </>
                      )}

                      {!(isOtpSent && !isOtpVerified) && (
                        <Typography variant="caption" color="text.secondary" mb={2} display="block">
                          By continuing, you agree to our{' '}
                          <Link href="#" style={{ color: 'black', fontWeight: '500' }}>
                            Terms of use
                          </Link>{' '}
                          and{' '}
                          <Link href="#" style={{ color: 'black', fontWeight: '500' }}>
                            Policies
                          </Link>
                          .
                        </Typography>
                      )}


                      <Button
                        variant="outlined"
                        fullWidth
                        onClick={() => setShowSignUp(false)}
                        sx={{ fontWeight: 500 }}
                      >
                        Existing User? Log in
                      </Button>
                    </>
                  ) : (
                    <>
                      <Typography variant="h6" fontWeight={600}>
                        Log in to Skyeone
                      </Typography>
                      <Typography variant="body2" color="text.secondary" mb={3}>
                        Enter your phone number to continue
                      </Typography>

                      <TextField
                        label="Mobile Number"
                        fullWidth
                        placeholder="10 digit number"
                        {...methods.register('phone')}
                        sx={{ mb: 2 }}
                        type="tel"
                        inputProps={{
                          maxLength: 10,
                          pattern: "[0-9]*",
                          inputMode: "numeric",
                          onInput: (e: any) => {
                            e.target.value = e.target.value.replace(/\D/g, '');
                          },
                        }}
                      />

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        mb={2}
                        display="block"
                      >
                        By continuing, you agree to our{' '}
                        <Link href="#" style={{ color: 'black', fontWeight: '500' }}>
                          Terms of use
                        </Link>{' '}
                        and{' '}
                        <Link href="#" style={{ color: 'black', fontWeight: '500' }}>
                          Policies
                        </Link>
                        .
                      </Typography>

                      <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        sx={{ bgcolor: '#D1232A', mb: 2, fontWeight: 500 }}
                      >
                        Log in now
                      </Button>

                      <Button
                        variant="outlined"
                        fullWidth
                        onClick={() => setShowSignUp(true)}
                        sx={{ fontWeight: 500 }}
                      >
                        New here? Sign up
                      </Button>
                    </>
                  )}
                </Box>
              </Grid>
            </Grid>
          </form>
        </FormProvider>
      </Card>
    </Container>
  );
}
