'use client';

import type { Theme, SxProps, Breakpoint } from '@mui/material/styles';

import { Grid } from '@mui/material';

import { Main, Content } from './main';
import { LayoutSection } from '../core/layout-section';

// ----------------------------------------------------------------------

export type AuthSplitLayoutProps = {
  sx?: SxProps<Theme>;
  children: React.ReactNode;
  header?: {
    sx?: SxProps<Theme>;
  };
  section?: {
    title?: string;
    imgUrl?: string;
    subtitle?: string;
  };
};

export function AuthSplitLayout({ sx, section, children, header }: AuthSplitLayoutProps) {
  const layoutQuery: Breakpoint = 'md';

  return (
    <LayoutSection
      footerSection={null}
      cssVars={{ '--layout-auth-content-width': '420px' }}
      sx={sx}
    >
      <Main layoutQuery={layoutQuery}>
        <Grid
          container
          sx={{
            position: 'relative',
            minHeight: '100vh',
            backgroundImage: {
              xs: 'none',
              md: `url(${section?.imgUrl || '/assets/background/Login-banner.webp'})`,
            },
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <Grid
            item
            xs={false}
            md={7}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
           />
          <Grid
            item
            xs={12}
            md={5}
            sx={{
              position: 'relative',
              zIndex: (theme) => theme.zIndex.appBar + 10,
              // boxShadow: 3,
              padding: 3,
              // minHeight: '100vh',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <Content layoutQuery={layoutQuery}>{children}</Content>
          </Grid>
        </Grid>
      </Main>

    </LayoutSection>
  );
}
