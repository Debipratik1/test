'use client';

import { useState } from 'react';
import {
  Box,
  Button,
  Grid,
  Stack,
  TextField,
  Typography,
  IconButton,
  InputAdornment,
  Drawer,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Navbar() {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = [
    { label: 'Venue', icon: 'ri:building-4-line' },
    { label: 'Add-on', icon: 'ri:heart-add-2-line' },
    { label: 'Travel', icon: 'ri:compass-line' },
  ];

  return (
    <Box sx={{ borderBottom: '1px solid #eee', backgroundColor: '#fff', py: 2 }}>
      <Box sx={{ px: { xs: 2, sm: 4, md: 8, lg: 12, xl: 18 } }}>
        <Grid container alignItems="center" spacing={2}>
          <Grid
            item
            xs={12}
            sm="auto"
            md="auto"
            sx={{ display: 'flex', alignItems: 'center' }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <IconButton
                onClick={() => setDrawerOpen(true)}
                sx={{ p: { xs: 0, sm: 1 }, display: { xs: 'flex', md: 'none' } }}
              >
                <MenuIcon />
              </IconButton>

              <Box
                component="img"
                src="/logo/Skyeone.png"
                alt="SkyeOne"
                sx={{
                  height: 32,
                  cursor: 'pointer',
                  ml: { xs: 1, sm: 2 }, 
                }}
                onClick={() => router.push('/')}
              />
            </Box>
          </Grid>
          <Grid
            item
            xs={12}
            sm
            md={4}
            sx={{
              mt: { xs: 1, sm: 0 },
            }}
          >
            <TextField
              size="small"
              placeholder="Search for venues..."
              variant="outlined"
              fullWidth
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <Icon icon="mingcute:search-line" width={20} />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid
            item
            md
            sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'flex-end' }}
          >
            <Stack direction="row" alignItems="center" spacing={4}>
              {navItems.map((item) => (
                <Stack
                  key={item.label}
                  direction="row"
                  alignItems="center"
                  spacing={0.5}
                  sx={{
                    cursor: 'pointer',
                    fontWeight: 500,
                    '&:hover': { color: 'text.primary' },
                  }}
                >
                  <Typography variant="body2">{item.label}</Typography>
                  <Icon icon={item.icon} width={18} />
                </Stack>
              ))}

              <Stack direction="row" spacing={1} alignItems="center">
                <Button
                  variant="outlined"
                  color="inherit"
                  component={Link}
                  href="/login?mode=signup"
                >
                  Register now
                </Button>
                <Button
                  variant="contained"
                  color="inherit"
                  component={Link}
                  href="/login?mode=login"
                  sx={{ backgroundColor: '#000', color: '#fff' }}
                >
                  Log in
                </Button>
              </Stack>
            </Stack>
          </Grid>
        </Grid>
      </Box>
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: 260, p: 0 } }}
      >
        <Stack spacing={0} sx={{ height: '100%' }}>
          <Button
            variant="contained"
            color="primary"
            component={Link}
            href="/login?mode=login"
            sx={{
              color: '#fff',
              borderRadius: 0,
              py: 2,
              px: 2,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              textTransform: 'none',
            }}
            fullWidth
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <Icon icon="ri:account-circle-line" width={22} />
              <Typography variant="body1">Login / Signup</Typography>
            </Stack>
            <Box
              component="img"
              src="/logo/logo-icon.png"
              alt="SkyeOne"
              sx={{ height: 32 }}
            />
          </Button>
          <Stack spacing={2} sx={{ p: 2 }}>
            {navItems.map((item) => (
              <Stack
                key={item.label}
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{ cursor: 'pointer' }}
              >
                <Icon icon={item.icon} width={18} />
                <Typography variant="body2">{item.label}</Typography>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </Drawer>
    </Box>
  );
}
