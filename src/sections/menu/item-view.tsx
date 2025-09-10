'use client';

import { useState, useEffect } from 'react';
import { useConfirm } from 'material-ui-confirm';
import { useParams, useRouter } from 'next/navigation';

import {
    Box,
    Grid,
    Button,
    IconButton,
    Typography,
    Skeleton,
    TextField,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';

import config from 'src/lib';
import { menuService } from 'src/request';
import { useUser } from 'src/contexts/user-context';

import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'notistack';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';

export default function ItemViewPage() {
    const { user } = useUser();
    const vendorId = user?.vendor?._id;
    const { menuId } = useParams();
    const [loading, setLoading] = useState(true);
    const [menu, setMenu] = useState<any>();
    const handleError = useHandleError();
    const router = useRouter();
    const confirm = useConfirm();
    const { enqueueSnackbar } = useSnackbar();
    const [searchText, setSearchText] = useState('');

    useEffect(() => {
        const fetchMenuDetails = async () => {
            setLoading(true);
            try {
                if (menuId) {
                    const menuData = await menuService.get(menuId, {
                        $populate: {
                            path: 'items.item',
                        },
                    });
                    setMenu(menuData);
                }
            } catch (error) {
                handleError()(error);
            } finally {
                setLoading(false);
            }
        };

        fetchMenuDetails();
    }, [menuId]);

    const handleDeleteItem = async (itemId: string) => {
        try {
            await confirm({
                title: 'Are you sure?',
                description: 'This item will be removed from the menu.',
                confirmationText: 'Delete',
                cancellationText: 'Cancel',
                confirmationButtonProps: { color: 'error' },
            });

            const updatedItems = menu.items.filter((entry: any) => entry.item._id !== itemId);
            await menuService.patch(menuId, { items: updatedItems });

            setMenu({ ...menu, items: updatedItems });

            enqueueSnackbar('Item removed from menu successfully', { variant: 'success' });
        } catch (err: any) {
        }
    };



    const renderSkeletonGrid = () => (
        <Grid container spacing={2}>
            {Array.from({ length: 6 }).map((_, index) => (
                <Grid item xs={6} sm={4} md={2} key={index}>
                    <Skeleton variant="rectangular" height={140} sx={{ borderRadius: 2, mb: 1 }} />
                    <Skeleton height={20} width="80%" />
                    <Skeleton height={16} width="60%" />
                </Grid>
            ))}
        </Grid>
    );

    return (
        <Box sx={{ mx: 5 }}>
            <Box >
                <CustomBreadcrumbs
                    heading={`Items of ${menu?.name || 'Menu'}`}
                    description='Design your menu the way you want and add items'
                    links={[{ name: 'Dashboard', href: '/dashboard' }, { name: 'Menu', href: '/manage/menu' }, { name: 'Menu Items' }]}
                    action={
                        <>
                            <Box display="flex" alignItems="center" gap={2}>
                                {/* <TextField
                                    fullWidth
                                    label="Search item by name"
                                    size="small"
                                    placeholder="Enter name"
                                    value={searchText}
                                    onChange={(e) => setSearchText(e.target.value)}
                                /> */}


                                {/* /////////////////////////////////will implement if needed ///////////////////////// */}
                                <Button
                                    variant="contained"
                                    startIcon={<Iconify icon="mingcute:add-line" />}
                                    color="primary"
                                    onClick={() => router.push(`/manage/menu/${menuId}/add-item`)}
                                    sx={{ whiteSpace: 'nowrap', minWidth: 150 }}
                                >
                                    Add More Items
                                </Button>
                            </Box></>
                    }
                    sx={{
                        mb: { xs: 3, md: 5 },
                    }}
                />

            </Box>

            <Box mt={4}>
                {loading ? (
                    renderSkeletonGrid()
                ) : menu?.items?.length > 0 ? (
                    <Grid container spacing={2}>
                        {menu.items.map((entry, index) => {
                            const { item } = entry;
                            if (!item) return null;

                            const imageUrl = item.image
                                ? `${config?.cdnUrl}${item.image}`
                                : '/placeholder.jpg';

                            return (
                                <Grid item xs={6} sm={4} md={2} key={item._id || index}>
                                    <Box>
                                        <Box sx={{ position: 'relative', borderRadius: 2 }}>
                                            <Box
                                                sx={{
                                                    borderRadius: 2,
                                                    aspectRatio: '1/1',
                                                    backgroundImage: `url(${imageUrl})`,
                                                    backgroundSize: 'cover',
                                                    backgroundPosition: 'center',
                                                }}
                                            />
                                            <Box
                                                sx={{
                                                    position: 'absolute',
                                                    top: 8,
                                                    left: 8,
                                                    bgcolor: entry.mandatory ? 'error.main' : 'grey.500',
                                                    color: 'white',
                                                    px: 1.5,
                                                    py: 0.5,
                                                    borderRadius: 1,
                                                    fontSize: 12,
                                                    fontWeight: 600,
                                                    zIndex: 1,
                                                }}
                                            >
                                                {entry.mandatory ? 'Mandatory' : 'Non-Mandatory'}
                                            </Box>
                                            <IconButton
                                                size="small"
                                                sx={{
                                                    position: 'absolute',
                                                    top: 8,
                                                    right: 8,
                                                    color: 'red',
                                                    bgcolor: 'background.paper',
                                                    boxShadow: 1,
                                                    zIndex: 1,
                                                    '&:hover': { bgcolor: 'grey.100' },
                                                }}
                                                onClick={() => handleDeleteItem(item._id)}
                                            >
                                                <Iconify icon="mdi:delete" width={18} height={18} color="error" />
                                            </IconButton>
                                            <Box
                                                sx={{
                                                    position: 'absolute',
                                                    bottom: 8,
                                                    left: 8,
                                                    bgcolor: 'white',
                                                    border: `2px solid ${item.dietType === 'VEG' ? 'green' : 'red'}`,
                                                    px: 0.2,
                                                    py: 0.2,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                }}
                                            >
                                                <Box
                                                    sx={{
                                                        width: 8,
                                                        height: 8,
                                                        borderRadius: '50%',
                                                        bgcolor: item.dietType === 'VEG' ? 'green' : 'red',
                                                    }}
                                                />
                                            </Box>
                                        </Box>

                                        <Box mt={1}>
                                            <Typography fontWeight={500}>{item.name}</Typography>
                                            <Typography variant="body2" color="primary.main">
                                                {item.price ? `₹${item.price}` : 'No price'}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Grid>
                            );
                        })}
                    </Grid>
                ) : (
                    <Box
                        mt={4}
                        display="flex"
                        flexDirection="column"
                        alignItems="center"
                        justifyContent="center"
                    >
                        <Box
                            component="img"
                            src="/blank/blank_food.png"
                            alt="No Item Found"
                            sx={{
                                maxWidth: 200,
                                width: '100%',
                                height: 'auto',
                                mb: 2,
                            }}
                        />
                        <Typography variant="h6" color="text.secondary">
                            No Item Found
                        </Typography>
                    </Box>
                )}
            </Box>
        </Box>
    );
}
