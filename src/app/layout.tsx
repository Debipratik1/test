import 'src/global.css';
import type { Viewport } from 'next';
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import { CONFIG } from 'src/config-global';
import { primary } from 'src/theme/core/palette';
import { LocalizationProvider } from 'src/locales';
import { schemeConfig } from 'src/theme/scheme-config';
import { I18nProvider } from 'src/locales/i18n-provider';
import { ThemeProvider } from 'src/theme/theme-provider';
import { ProgressBar } from 'src/components/progress-bar';
import { MotionLazy } from 'src/components/animate/motion-lazy';
import { SettingsDrawer, defaultSettings, SettingsProvider } from 'src/components/settings';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import Providers from './Providers';
import Navbar from 'src/sections/web/homePage/navbar';
import { Box } from '@mui/material';
import { authCookieName, authService } from 'src/request';
import UserProvider from 'src/contexts/user-context';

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

type Props = { children: React.ReactNode };

export default async function RootLayout({ children }: Props) {
  // 1️⃣ Read cookies on server
  const cookieStore = cookies();
  const access_token = cookieStore.get(authCookieName)?.value;

  // 2️⃣ Validate token
  let user = null;
  if (access_token) {
    try {
      user = await authService.validateToken({ accessToken: access_token });
    } catch (err) {
      // Invalid token: delete cookie and redirect
      // cookieStore.delete(authCookieName);
      // redirect('/login');
    }
  } else {
    // No token: redirect to login
    // redirect('/login');
  }

  // 3️⃣ Determine app type
  const headersList = await headers();
  const appType = headersList.get('x-app-type') || 'dashboard';

  return (
    <html lang="en" suppressHydrationWarning>
      <body style={{ margin: 0, padding: 0, overflowX: 'hidden', fontFamily: `'Inter', sans-serif` }}>
        <InitColorSchemeScript defaultMode={schemeConfig.defaultMode} modeStorageKey={schemeConfig.modeStorageKey} />
        <I18nProvider lang="en">
          <LocalizationProvider>
            <SettingsProvider settings={defaultSettings}>
              <ThemeProvider>
                <MotionLazy>
                  <Providers appType={appType} user={user}>
                    <UserProvider user={user}>

                      <ProgressBar />
                      <SettingsDrawer />
                      <Box sx={{ backgroundColor: '#fafafa', minHeight: '100vh', overflowX: 'hidden' }}>
                        <Navbar />
                        <Box
                          sx={{
                            backgroundColor: '#fafafa',
                            overflowX: 'hidden',
                            px: { xs: 2, sm: 4, md: 8, lg: 12, xl: 18 },
                          }}
                        >
                          {children}
                        </Box>
                      </Box>
                    </UserProvider>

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
