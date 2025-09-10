import React, { useState } from 'react';
import {
    Card,
    CardContent,
    Typography,
    Switch,
    IconButton,
    Menu,
    MenuItem,
    Stack,
    Box,
    CardMedia,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Iconify } from 'src/components/iconify';
import config from 'src/lib';
import { useUser } from 'src/contexts/user-context';
import { UserRole } from 'src/constants/UserRole';

const PackageCard = ({ row, onEdit, onDelete, onView, onTogglePublish }) => {
    const [anchorEl, setAnchorEl] = useState(null);
    const [currentImage, setCurrentImage] = useState(0);
    const open = Boolean(anchorEl);
    const { user } = useUser();

    const images =
        row?.media?.length > 0
            ? row.media.map((img) => `${config?.cdnUrl}${img}`)
            : ['/placeholder.png'];

    const handleMenuClick = (event) => {
        event.stopPropagation();
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = (event) => {
        event?.stopPropagation();
        setAnchorEl(null);
    };

    const handlePrev = (event) => {
        event.stopPropagation();
        setCurrentImage((prev) => (prev - 1 + images.length) % images.length);
    };

    const handleNext = (event) => {
        event.stopPropagation();
        setCurrentImage((prev) => (prev + 1) % images.length);
    };

    const handleToggle = (event) => {
        event.stopPropagation();
        onTogglePublish(row);
    };

    return (
        <Card
            variant="outlined"
            sx={{
                cursor: 'pointer',
                '&:hover': { boxShadow: 3 },
            }}
            onClick={(e) => {
                if (e.defaultPrevented) return;
                onView(row);
            }}

        >
            <Box sx={{ position: 'relative' }}>
                <CardMedia
                    component="img"
                    height="180"
                    image={images[currentImage]}
                    alt={row?.name}
                />

                {user?.role !== UserRole?.SK_ADMIN && user?.role !== UserRole?.SK_EMPLOYEE && (
                    <IconButton
                        onClick={(e) => {
                            e.stopPropagation();
                            handleMenuClick(e);
                        }}
                        sx={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            backgroundColor: 'white',
                            '&:hover': { backgroundColor: '#f0f0f0' },
                        }}
                    >
                        <MoreVertIcon />
                    </IconButton>
                )}
                <Menu anchorEl={anchorEl} open={open} onClose={handleMenuClose}>
                    <MenuItem
                        onClick={(e) => {
                            handleMenuClose(e);
                            onEdit(row);
                        }}
                    >
                        <Iconify icon="eva:edit-2-fill" sx={{ mr: 1 }} />
                        Edit
                    </MenuItem>
                    <MenuItem
                        onClick={(e) => {
                            handleMenuClose(e);
                            onDelete(row._id);
                        }}
                        sx={{ color: 'red' }}
                    >
                        <Iconify icon="mdi:bin" sx={{ mr: 1 }} />
                        Delete
                    </MenuItem>
                </Menu>

                {/* Image Navigation */}
                {images.length > 1 && (
                    <>
                        <IconButton
                            onClick={handlePrev}
                            sx={{
                                position: 'absolute',
                                top: '50%',
                                left: 8,
                                transform: 'translateY(-50%)',
                                color: 'white',
                                backgroundColor: 'transparent',
                                '&:hover': {
                                    backgroundColor: 'rgba(0,0,0,0.2)',
                                },
                            }}
                        >
                            <Iconify icon="eva:arrow-ios-back-fill" />
                        </IconButton>
                        <IconButton
                            onClick={handleNext}
                            sx={{
                                position: 'absolute',
                                top: '50%',
                                right: 8,
                                transform: 'translateY(-50%)',
                                color: 'white',
                                backgroundColor: 'transparent',
                                '&:hover': {
                                    backgroundColor: 'rgba(0,0,0,0.2)',
                                },
                            }}
                        >
                            <Iconify icon="eva:arrow-ios-forward-fill" />
                        </IconButton>
                    </>
                )}
            </Box>

            {/* Content */}
            <CardContent sx={{ p: 1.5, pb: '12px !important' }}>
                <Stack spacing={1}>
                    <Typography variant="h6">{row?.name}</Typography>
                    <Typography variant="body2">
                        <strong>Base Price:</strong> ₹{row?.basePrice}
                    </Typography>
                    <Typography variant="body2">
                        <strong>Per Plate Price:</strong> ₹{row?.perPlatePrice}
                    </Typography>

                    <Stack direction="row" alignItems="center" spacing={1}>
                        <Typography variant="body2">
                            <strong>Status:</strong> {row?.isPublished ? 'Published' : 'Draft'}
                        </Typography>

                        {user?.role !== UserRole?.SK_ADMIN && user?.role !== UserRole?.SK_EMPLOYEE && (
                            <Switch
                                checked={row?.isPublished}
                                size="small"
                                color="success"
                                onClick={(e) => e.stopPropagation()}
                                onChange={handleToggle}
                            />
                        )}
                    </Stack>
                </Stack>
            </CardContent>
        </Card>
    );
};

export default PackageCard;
