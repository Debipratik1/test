import 'src/global.css';
// import 'src/app/font.css';

// ----------------------------------------------------------------------
import type {Viewport} from 'next';

import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';

import {CONFIG} from 'src/config-global';
import {primary} from 'src/theme/core/palette';
import {LocalizationProvider} from 'src/locales';
import {schemeConfig} from 'src/theme/scheme-config';
import {I18nProvider} from 'src/locales/i18n-provider';
import {ThemeProvider} from 'src/theme/theme-provider';

import {ProgressBar} from 'src/components/progress-bar';
import {MotionLazy} from 'src/components/animate/motion-lazy';
import {SettingsDrawer, defaultSettings, SettingsProvider} from 'src/components/settings';

// import {AuthProvider as JwtAuthProvider} from 'src/auth/context/jwt';
// import {AuthProvider as Auth0AuthProvider} from 'src/auth/context/auth0';
// import {AuthProvider as AmplifyAuthProvider} from 'src/auth/context/amplify';
// import {AuthProvider as SupabaseAuthProvider} from 'src/auth/context/supabase';
// import {AuthProvider as FirebaseAuthProvider} from 'src/auth/context/firebase';

import { headers } from 'next/headers'

import Providers from './Providers';
// import { SnackbarProvider } from 'src/components/carousel/snackbar';
// import { ConfirmProvider } from 'material-ui-confirm';

// ----------------------------------------------------------------------

// const AuthProvider =
//   (CONFIG.auth.method === 'amplify' && AmplifyAuthProvider) ||
//   (CONFIG.auth.method === 'firebase' && FirebaseAuthProvider) ||
//   (CONFIG.auth.method === 'supabase' && SupabaseAuthProvider) ||
//   (CONFIG.auth.method === 'auth0' && Auth0AuthProvider) ||
//   JwtAuthProvider;

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: primary.main,
};

export const metadata = {
  icons: [
    {
      rel: 'icon',
      url: `${CONFIG.assetsDir}/favicon.ico`,
    },
  ],
};

type Props = {
  children: React.ReactNode;
};

export default async function RootLayout({children}: Props) {
  const headersList = await headers()

  const appType = headersList.get('x-app-type') || 'dashboard';

  return (
    <html lang="en" suppressHydrationWarning>
    <body>
    <InitColorSchemeScript
      defaultMode={schemeConfig.defaultMode}
      modeStorageKey={schemeConfig.modeStorageKey}
    />

    <I18nProvider lang="en">
      <LocalizationProvider>
        <SettingsProvider settings={defaultSettings}>
          <ThemeProvider>
            <MotionLazy>
              <Providers appType={appType}>
                {/* <CheckoutProvider> */}
                {/* <Snackbar /> */}
                <ProgressBar/>
                <SettingsDrawer/>
                {/* <ConfirmProvider>  */}
                {/* <Snackbar /> */}
                <ProgressBar/>
                <SettingsDrawer/>
                {children}
                {/* </ConfirmProvider> */}
                {/* </CheckoutProvider> */}
              </Providers>
            </MotionLazy>
          </ThemeProvider>
        </SettingsProvider>
      </LocalizationProvider>
    </I18nProvider>
    </body>
    </html>
  );
}
