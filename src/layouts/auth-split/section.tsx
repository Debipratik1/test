import type { BoxProps } from '@mui/material/Box';
import type { Breakpoint } from '@mui/material/styles';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';

// ----------------------------------------------------------------------

type SectionProps = BoxProps & {
  title?: string;
  method?: string;
  imgUrl?: string;
  subtitle?: string;
  layoutQuery: Breakpoint;
};

export function Section({
  sx,
  method,
  layoutQuery,
  imgUrl = "/logo/loggin-banner.png",
  subtitle = 'More effectively with optimized workflows.',
  ...other
}: SectionProps) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        width: 1,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fac8c8',
        backgroundImage: `url(${imgUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        position: 'relative',
        ...sx,
      }}
      {...other}
    >
      <Box component="img"
        src="/logo/Logo-white.png"
        alt="Logo"
        sx={{
          width: 560,
          height: 'auto',
        }}
      />
    </Box>
  );
}
