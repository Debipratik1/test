'use client';

import { Box, Button, Card, Container, Grid, TextField, Typography } from '@mui/material';
import Link from 'next/link';

export function LogInView() {
    return <Container maxWidth="lg" sx={{ pt: 2 }}>
        <Card
            sx={{
                borderRadius: 4,
                overflow: "hidden",
                width: "100%",
                maxWidth: 760,
                mx: "auto",

                boxShadow: 0,
                height: '480px',
                display: 'flex',
            }}
        >
            <Grid container sx={{ height: '100%' }}>
                <Grid item xs={12} md={4.4} sx={{ height: '100%' }}>
                    <Box
                        sx={{
                            height: "100%",
                            width: '100%',
                        }}
                    >
                        <Box
                            component="img"
                            src="/assets/background/Login-Card.png"
                            alt="Wedding"
                            sx={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                display: 'block',
                            }}
                        />
                    </Box>
                </Grid>

                <Grid item xs={12} md={6.6} sx={{ height: '100%' }}>
                    <Box sx={{ p: 5, bgcolor: "#fff", height: "100%" }}>
                        <Typography variant="h6" fontWeight={600} >
                            Log in to Skyeone
                        </Typography>
                        <Typography variant="body2" color="text.secondary" mb={3}>
                           Enter your phone number to continue
                        </Typography>

                        <TextField
                            label="Phone number"
                            fullWidth
                            placeholder="+91 10 digit number"
                            variant="outlined"
                            sx={{ mb: 2 }}
                        />

                        <Typography variant="caption" color="text.secondary" mb={2} display="block">
                            By continuing, you agree to our{" "}
                            <Link href="#" style={{ color: "black", fontWeight: '500' }} >
                                Terms of use
                            </Link>{" "}
                            and{" "}
                            <Link href="#" style={{ color: "black", fontWeight: '500' }}>
                                Policies
                            </Link>
                            .
                        </Typography>


                        <Button variant="contained" fullWidth sx={{ bgcolor: "#D1232A", mb: 2 }}>
                            Log in now
                        </Button>

                        <Button variant="outlined" fullWidth>
                            Existing user? Log in
                        </Button>
                    </Box>
                </Grid>
            </Grid>
        </Card>

    </Container>;
}
