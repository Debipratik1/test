import type {BoxProps} from '@mui/material/Box';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import { useRouter } from 'next/navigation';

// ----------------------------------------------------------------------

export function SignUpTerms({sx, ...other}: BoxProps) {

   const router = useRouter();

  const handleNavigate = (path: string) => {
    router.push(path);
  };
  return (
    <Box
      component="span"
      sx={{
        mt: 3,
        display: 'block',
        textAlign: 'center',
        typography: 'caption',
        color: 'text.secondary',
        ...sx,
      }}
      {...other}
    >
      {'By signing up, I agree to '}
      <Link underline="always" color="text.primary"  onClick={() => handleNavigate('/term-conditions')}>
        Terms of service
      </Link>
      {' and '}
      <Link underline="always" color="text.primary"  onClick={() => handleNavigate('/term-conditions')}>
        Privacy policy
      </Link>
      .
    </Box>
  );
}
