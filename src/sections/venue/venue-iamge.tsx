import { useState } from 'react';
import { Box, Grid, Button, Chip } from '@mui/material';

import config from 'src/lib';
import { Iconify } from 'src/components/iconify';
import { Lightbox, useLightBox } from 'src/components/lightbox';

type Props = {
    images: { url: string; categories?: { _id: string; name: string }[] }[];
};


const ImageGallery = ({ images, categories }: Props) => {
    const slides = images.map((img) => ({
        src: img.url.startsWith('http') ? img.url : `${config.cdnUrl}${img.url}`,
    }));

    const lightbox = useLightBox(slides);
    const [hovered, setHovered] = useState(false);

    const backgroundImageUrl = slides[0]?.src;
    const shouldShowViewMore = slides.length > 3;





    return (
        <>
            <Grid container spacing={1}>
                <Grid item xs={12} md={6}>
                    <Box
                        onClick={() => {
                            lightbox.setSelected(0);
                            lightbox.onOpen(slides[0].src);
                        }}
                        sx={{
                            position: 'relative',
                            height: 300,
                            backgroundImage: `url(${backgroundImageUrl})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            borderRadius: 1,
                            cursor: 'zoom-in',
                        }}
                    >
                        {images[0]?.categories?.length > 0 && (
                            <Box
                                sx={{
                                    position: 'absolute',
                                    bottom: 8,
                                    left: 8,
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 1,
                                }}
                            >
                                {images[0].categories.map((cat) => (
                                    <Chip
                                        key={cat._id}
                                        label={cat.name}
                                        size="medium"
                                        sx={{
                                            bgcolor: '#D32F2F',
                                            color: '#fff',
                                            fontWeight: 500,
                                            fontSize: 14,
                                            height: 'auto',
                                        }}
                                    />
                                ))}
                            </Box>
                        )}
                    </Box>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Grid container spacing={1}>
                        {slides.slice(1, 3).map((img, index, arr) => {
                            const isLast = index === arr.length - 1;
                            const actualIndex = index + 1;

                            return (
                                <Grid item xs={12} key={index}>
                                    <Box
                                        onMouseEnter={() => isLast && setHovered(true)}
                                        onMouseLeave={() => isLast && setHovered(false)}
                                        onClick={() => {
                                            lightbox.setSelected(actualIndex);
                                            lightbox.onOpen(slides[actualIndex].src);
                                        }}
                                        sx={{
                                            position: 'relative',
                                            height: 145,
                                            overflow: 'hidden',
                                            borderRadius: 1,
                                            cursor: 'pointer',
                                            transform: hovered && isLast ? 'scale(0.95)' : 'scale(1)',
                                            transition: 'transform 0.3s ease-in-out',
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                position: 'absolute',
                                                top: 0,
                                                left: 0,
                                                width: '100%',
                                                height: '100%',
                                                backgroundImage: `url(${img.src})`,
                                                backgroundSize: 'cover',
                                                backgroundPosition: 'center',
                                                filter: isLast ? 'grayscale(20%)' : 'none',
                                            }}
                                        />
                                        {isLast && (
                                            <Box
                                                sx={{
                                                    position: 'absolute',
                                                    top: 0,
                                                    left: 0,
                                                    width: '100%',
                                                    height: '100%',
                                                    bgcolor: 'rgba(247, 179, 179, 0.6)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    zIndex: 2,
                                                }}
                                            >
                                                <Button
                                                    variant="contained"
                                                    startIcon={<Iconify icon="carbon:view-filled" />}
                                                    sx={{
                                                        bgcolor: 'white',
                                                        color: 'black',
                                                        fontWeight: 'bold',
                                                        fontSize: 14,
                                                        px: 2,
                                                        py: 1,
                                                        borderRadius: 1,
                                                        boxShadow: 2,
                                                        '&:hover': {
                                                            bgcolor: 'grey.200',
                                                        },
                                                    }}
                                                    onClick={() => lightbox.onOpen(0)}


                                                >
                                                    View All
                                                </Button>
                                            </Box>
                                        )}
                                    </Box>
                                </Grid>
                            );
                        })}
                    </Grid>
                </Grid>
            </Grid>

            <Lightbox
                open={lightbox.open}
                index={lightbox.selected}
                close={lightbox.onClose}
                slides={slides.map((slide, i) => ({
                    ...slide,
                    categories: images[i]?.categories ?? [],
                }))}
                onGetCurrentIndex={(index) => lightbox.setSelected(index)}
                render={{
                    slide: ({ slide }) => (
                        <Box sx={{ position: 'relative', height: '100%', width: '100%' }}>
                            <img
                                src={slide.src}
                                alt=""
                                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                            />
                            {slide.categories?.length > 0 && (
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        bottom: 16,
                                        left: 16,
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        gap: 1,
                                        zIndex: 10,
                                    }}
                                >
                                    {slide.categories.map((cat: any) => (
                                        <Chip
                                            key={cat._id}
                                            label={cat.name}
                                            size="medium"
                                            sx={{
                                                bgcolor: '#D32F2F',
                                                color: '#fff',
                                                fontWeight: 500,
                                                fontSize: 14,
                                                height: 'auto',
                                            }}
                                        />
                                    ))}
                                </Box>
                            )}
                        </Box>
                    ),
                }}
            />
        </>
    );
};

export default ImageGallery;
