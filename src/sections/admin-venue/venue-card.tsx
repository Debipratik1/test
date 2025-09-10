'use client';

import { useRef, useState } from 'react';

import {
    Box,
    Card,
    Chip,
    Stack,
    Button,
    IconButton,
    Typography,
    CardContent,
} from '@mui/material';

import config from 'src/lib';

import { Iconify } from 'src/components/iconify';
import CustomPopover from 'src/components/custom-popover/custom-popover';

interface VenueCardProps {
    venue: any;
    onDelete: (id: string) => void;
    onView: (venue: any) => void;
    onEdit: (venue: any) => void;
    onAddSubVenue: (venueId: string) => void;
    onViewSubVenue: (venueId: string) => void;
    cardOnClick?: () => void;
    hideSubVenueButton?: boolean;
    hideOptionsButton?: boolean;
    showVendor?: boolean;
}

const VenueCard = ({
    venue,
    onDelete,
    onView,
    onEdit,
    onAddSubVenue,
    onViewSubVenue,
    cardOnClick,
    hideSubVenueButton,
    hideOptionsButton,
    showVendor
}: VenueCardProps) => {
    const anchorRef = useRef<HTMLButtonElement | null>(null);
    const [openPopover, setOpenPopover] = useState(false);
    const skipClickRef = useRef(false);

    const handlePopoverClose = () => {
        setOpenPopover(false);
        skipClickRef.current = true;
    };

    const handleCardClick = (e: React.MouseEvent) => {
        if (skipClickRef.current) {
            skipClickRef.current = false;
            return;
        }
        e.stopPropagation();
        cardOnClick?.();
    };
    return (
        <Card
            elevation={0}
            sx={{
                borderRadius: 3,
                position: 'relative',
                overflow: 'hidden',
                boxShadow: 'none',
                border: '1px solid #e0e0e0',
                cursor: cardOnClick ? 'pointer' : 'default',
                maxWidth: '300px'
            }}
            onClick={handleCardClick}
        >
            <Box sx={{ position: 'relative' }}>
                <Box
                    component="img"
                    src={
                        venue?.images?.[0]?.image
                            ? `${config?.cdnUrl || ''}${venue?.images?.[0].image}`
                            : '/default-image.jpg'
                    }
                    alt={venue?.name}
                    sx={{ height: 200, width: '100%', objectFit: 'cover' }}
                />

                {!hideSubVenueButton && (
                    <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        onClick={(e) => {
                            e.stopPropagation();
                            venue?.subvenueCount > 0
                                ? onViewSubVenue(venue._id)
                                : onAddSubVenue(venue._id);
                        }}
                        sx={{
                            position: 'absolute',
                            bottom: 0,
                            right: -4,
                            textTransform: 'none',
                            fontSize: '0.75rem',
                            borderTopLeftRadius: '12px',
                            borderTopRightRadius: 0,
                            borderBottomLeftRadius: 0,
                            borderBottomRightRadius: 0,
                        }}
                    >
                        {venue?.subvenueCount > 0 ? 'View Sub Venue' : 'Add Sub Venue'}
                    </Button>
                )}

            </Box>

            <Chip
                label={
                    <Box display="flex" alignItems="center" gap={1}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#7839EE' }} />
                        <Typography component="span" fontSize="10px">Active</Typography>
                    </Box>
                }
                size="small"
                sx={{
                    position: 'absolute',
                    bottom: 130,
                    left: 16,
                    bgcolor: 'grey.200',
                    color: '#7839EE',
                    fontWeight: 600,
                    px: 0.5,
                    py: 0.5,
                    borderRadius: '20px',
                    pointerEvents: 'none',
                }}
            />


            {!hideOptionsButton && (
                <>
                    <IconButton
                        ref={anchorRef}
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            setOpenPopover(true);
                        }}
                        sx={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            bgcolor: 'white',
                            '&:hover': { bgcolor: 'grey.200' },
                        }}
                    >
                        <Iconify icon="eva:more-vertical-fill" width={18} />
                    </IconButton>

                    <CustomPopover
                        open={openPopover}
                        anchorEl={anchorRef.current}
                        onClose={handlePopoverClose}
                        slotProps={{ arrow: { placement: 'top-end' } }}
                    >
                        <Box onClick={(e) => e.stopPropagation()}>
                            <Stack direction="column" spacing={0.5}>
                                <Button
                                    variant="text"
                                    size="small"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onView(venue);
                                        setOpenPopover(false);
                                    }}
                                    startIcon={<Iconify icon="eva:eye-fill" />}
                                    sx={{ fontSize: 12, minHeight: 32, px: 1 }}
                                >
                                    View
                                </Button>

                                <Button
                                    variant="text"
                                    size="small"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onEdit(venue);
                                        setOpenPopover(false);
                                    }}
                                    startIcon={<Iconify icon="fa6-solid:pencil" />}
                                    sx={{ fontSize: 12, minHeight: 32, px: 1 }}
                                >
                                    Edit
                                </Button>

                                <Button
                                    variant="text"
                                    size="small"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(venue._id);
                                        setOpenPopover(false);
                                    }}
                                    startIcon={<Iconify icon="eva:trash-2-fill" />}
                                    sx={{ color: 'error.main', fontSize: 12, minHeight: 32, px: 1 }}
                                >
                                    Delete
                                </Button>
                            </Stack>
                        </Box>
                    </CustomPopover>
                </>
            )}




            <CardContent>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom noWrap>
                    {venue?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" noWrap>
                    {venue?.addressLine1}, {venue?.addressLine2}
                </Typography>
                {showVendor && (
                    <Typography variant="body2" color="text.secondary" noWrap>
                        <strong> Vendor:</strong>{venue?.vendor?.businessName || '-----'}
                    </Typography>
                )}

            </CardContent>
        </Card>
    );
};

export default VenueCard;
