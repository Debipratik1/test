'use client';

import { Chip, Divider } from '@mui/material';
import {
    Box,
    Grid,
    Typography,
    Dialog,
    DialogTitle,
    DialogContent,
    Card,
    Accordion,
} from '@mui/material';
import React from 'react';
import config from 'src/lib';

type Props = {
    open: boolean;
    onClose: () => void;
    data?: any;
};

export default function PackageDialog({ open, onClose, data }: Props) {
    if (!data) return null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>Package Details</DialogTitle>
            <Divider
                sx={{
                    borderStyle: 'dashed',
                    borderColor: 'divider',
                    mb: 3,
                }}
            />
            <DialogContent dividers>
                <Grid container spacing={3}>
                    <Grid item xs={12}>
                        <Typography fontWeight="bold">Package Name</Typography>
                        <Typography>{data.name}</Typography>
                    </Grid>

                    <Grid item xs={12}>
                        <Typography fontWeight="bold">Description</Typography>
                        <Typography>{data.description}</Typography>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                        <Typography fontWeight="bold">Base Price</Typography>
                        <Typography>₹{data.basePrice}</Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Typography fontWeight="bold">Per Plate Price</Typography>
                        <Typography>₹{data.perPlatePrice}</Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Typography fontWeight="bold">Base Guest Count</Typography>
                        <Typography>
                            {data.capacity?.max}
                        </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Typography fontWeight="bold">Customization Allowed</Typography>
                        <Typography>
                            {data.allowCustomisation ? 'Yes' : 'No'}
                        </Typography>
                    </Grid>

                </Grid>

                {data.media?.length > 0 && (
                    <Box mt={5}>
                        <Typography variant="h6" fontWeight="bold" mb={2}>
                            Media
                        </Typography>

                        <Box sx={{ overflowX: 'auto' }}>
                            <Box display="flex" gap={2}>
                                {data.media.map((url: string, index: number) => (
                                    <Box
                                        key={index}
                                        sx={{
                                            minWidth: 200,
                                            aspectRatio: '16/9',
                                            borderRadius: 2,
                                            backgroundImage: `url(${config?.cdnUrl}${url})`,
                                            backgroundSize: 'cover',
                                            backgroundPosition: 'center',
                                            flexShrink: 0,
                                        }}
                                    />
                                ))}
                            </Box>
                        </Box>
                    </Box>
                )}


                <Grid container spacing={3} mt={4}>
                    <Grid item xs={12} md={6}>
                        <Typography fontWeight="bold">Customization Allowed</Typography>
                        <Typography>{data.allowCustomisation ? 'Yes' : 'No'}</Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Typography variant="h6" fontWeight="bold">Selected Menu</Typography>
                        <Chip size="small" color="primary" label={data?.menu?.name} />
                    </Grid>
                </Grid>

                {data.decors?.length > 0 && (
                    <Box mt={4}>
                        <Typography variant="h6" fontWeight="bold" sx={{ pb: 3 }}>
                            Available Services
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6} md={4}>
                                <Box display="flex" flexWrap="wrap" gap={1}>
                                    {data.decors.map((decor: any) => (
                                        <Chip key={decor._id} size="small" color="primary" label={decor?.name} />
                                    ))}
                                </Box>
                            </Grid>
                        </Grid>

                    </Box>
                )}


            {data.addOns?.length > 0 && (
                <Box mt={4}>
                    <Typography variant="h6" fontWeight="bold">
                        Available Services
                    </Typography>
                    <Grid container spacing={1}>
                        {data.addOns.map((addon: any) => (
                            <Grid item key={addon._id}>
                                <Chip size="small" color="primary" label={addon?.name} />
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            )}
            <Box mt={4}>
                <Typography variant="h6" fontWeight="bold" mb={1}>
                    Package Status
                </Typography>
                <Typography>Published: {data.isPublished ? 'Yes' : 'No'}</Typography>
            </Box>
        </DialogContent>
        </Dialog >
    );
}
