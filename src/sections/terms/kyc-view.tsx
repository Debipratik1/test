'use client';

import React from 'react';
import {
    Grid,
    Typography,
    Paper,
    Box,
    Divider,
} from '@mui/material';

export function TermView() {
    return (
        <Grid
            container
            justifyContent="center"
            alignItems="center"
            sx={{
                minHeight: '100dvh',
                backgroundColor: '#f5f5f5',
                padding: 2,
            }}
        >
            <Grid item xs={12} md={8} lg={6}>
                <Paper
                    elevation={3}
                    sx={{
                        padding: 4,
                        maxHeight: '90dvh',
                        overflowY: 'auto',
                        borderRadius: 3,
                        position: 'relative',
                    }}
                >
                    <Box
                        component="img"
                        src="/logo/Skyeone.png"
                        alt="Logo"
                        sx={{
                            position: 'absolute',
                            top: 25,
                            right: 25,
                            width: 100,
                            height: 'auto',
                        }}
                    />
                    <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', mb: 3 }}>
                        Terms & Conditions
                    </Typography>
                    <Divider sx={{ mb: 3 }} />
                    <Box sx={{ mb: 2 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                            1. Introduction
                        </Typography>
                        <Typography variant="body1" paragraph>
                            Welcome to Skyeone. By accessing or using our app, you agree to be bound by these Terms and Conditions.
                        </Typography>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                            2. Account Registration
                        </Typography>
                        <Typography variant="body1" paragraph>
                            Users must create an account to access certain features. You are responsible for maintaining the confidentiality of your account credentials.
                        </Typography>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                            3. Bookings and Payments
                        </Typography>
                        <Typography variant="body1" paragraph>
                            All bookings are subject to availability. Payments made through the App are subject to our Payment Policy. Cancellation and refund policies depend on the venue’s terms.
                        </Typography>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                            4. Limitation of Liability
                        </Typography>
                        <Typography variant="body1" paragraph>
                            The App is provided "as is" without warranties of any kind. The App is not liable for any loss, injury, or damage arising from your use of the App or any booking.
                        </Typography>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                            5. Privacy
                        </Typography>
                        <Typography variant="body1" paragraph>
                            The App collects and processes personal data as outlined in our Privacy Policy. By using the App, you consent to the collection and use of your information.
                        </Typography>
                    </Box>
                </Paper>
            </Grid>
        </Grid>
    );
}
