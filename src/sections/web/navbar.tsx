'use client';

import { Box, Button, Container, IconButton, Stack, Typography } from '@mui/material';
import MenuIcon from '@mui/icons-material/MoreVert';
import Link from 'next/link'; 

export default function Navbar() {
  return (
    <Box sx={{ borderBottom: '1px solid #eee', py: 2, backgroundColor: '#fff' }}>
      <Container maxWidth="lg">
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box
              component="img"
              src="/logo/Skyeone.png"
              alt="SkyeOne"
              sx={{ height: 24 }}
            />
          </Stack>
          <Stack direction="row" spacing={4} alignItems="center" sx={{ flexGrow: 1, ml: 10 }}>
            {['Venue', 'Services', 'Travel', 'Party', 'Special events'].map((item) => (
              <Typography
                key={item}
                variant="body2"
                sx={{
                  cursor: 'pointer',
                  color: 'text.secondary',
                  fontWeight: 500,
                  '&:hover': { color: 'text.primary' },
                }}
              >
                {item}
              </Typography>
            ))}
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            <Button variant="outlined" color="inherit">
              Register now
            </Button>
            <Button variant="contained" color="inherit" sx={{ backgroundColor: '#000', color: '#fff' }}>
              Log in
            </Button>
            <IconButton>
              <MenuIcon />
            </IconButton>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
