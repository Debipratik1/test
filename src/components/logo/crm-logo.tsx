'use client';

import type { BoxProps } from '@mui/material/Box';

import { useId, forwardRef } from 'react';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/routes/components';

import { logoClasses } from './classes';

// ----------------------------------------------------------------------

export type LogoProps = BoxProps & {
  href?: string;
  isFull?: boolean;
  disableLink?: boolean;
};

export const CrmLogo = forwardRef<HTMLDivElement, LogoProps>(
  (
    { width, href = '/', height, disableLink = false, className, isFull, sx, ...other },
    ref
  ) => {
    const theme = useTheme();

    const gradientId = useId();

    const TEXT_PRIMARY = theme.vars.palette.text.primary;
    const PRIMARY_LIGHT = theme.vars.palette.primary.light;
    const PRIMARY_MAIN = theme.vars.palette.primary.main;
    const PRIMARY_DARKER = theme.vars.palette.primary.dark;

    const fullLogo = (
      <Box
        alt="Full logo"
        component="img"
        src="/logo/logo-single.png"
        width="100%"
        height="100%"
      />);


    const singleLogo = (
      <Box
        alt="Full logo"
        component="img"
        src="/logo/crm-logo.png"
        // src={"/logo/logo-full-new.png"}
        width="100%"
        height="100%"
      />);

    const baseSize = {
      width: width ?? 40,
      height: height ?? 40,
      ...(!isFull && {
        width: width ?? 200,
        height: height ?? 38,
      }),
    };

    return (
      <Box
        ref={ref}
        component={RouterLink}
        href={href}
        className={logoClasses.root.concat(className ? ` ${className}` : '')}
        aria-label="Logo"
        sx={{
          ...baseSize,
          flexShrink: 0,
          display: 'inline-flex',
          verticalAlign: 'middle',
          ...(disableLink && { pointerEvents: 'none' }),
          ...sx,
        }}
        {...other}
      >
        {/* {isSingle ? singleLogo : fullLogo} */}
        {isFull ? fullLogo : singleLogo}
      </Box>
    );
  }
);
