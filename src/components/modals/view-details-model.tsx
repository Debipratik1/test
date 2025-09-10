"use client";

import React from "react";
import Image from "next/image";
import { m } from "framer-motion";

import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import ModeEditOutlineOutlinedIcon from "@mui/icons-material/ModeEditOutlineOutlined";
import {
    Box,
    Grid,
    Card,
    Dialog,
    Typography,
    DialogContent,
    CardActionArea,
} from "@mui/material";

export interface VenueDetails {
    id?: number;
    name?: string;
    type?: string;
    capacity?: string | number;
    description?: string;
    image1?: string;
    image2?: string;
    image3?: string;
    range?: string;
    amenities?: string;
    customTerms?: string;
    address?: string;
    image?: string;
}

interface ViewDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedItem: VenueDetails | null;
}

const DetailRow: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
    <Grid
        item
        container
        justifyContent="space-between"
        alignItems="flex-start"
        maxWidth={600}
        sx={{ pb: 1 }}
    >
        <Typography sx={{ color: "text.secondary", fontWeight: 500 }}>
            {label}
        </Typography>
        <Typography
            sx={{
                color: "black",
                textAlign: "left",
                maxWidth: "60%",
                fontWeight: "bold",
            }}
        >
            {value}
        </Typography>
    </Grid>
);

const ViewDetailModal: React.FC<ViewDetailModalProps> = ({
    isOpen,
    onClose,
    selectedItem,
}) => {
    const details = {
        name: selectedItem?.name || "Avantika Resorts",
        type: selectedItem?.type || "Convention",
        capacity: selectedItem?.capacity || "5000",
        description:
            selectedItem?.description ||
            "An exquisite banquet hall adorned with elegant chandeliers, lavish decorations, and spacious seating arrangements, perfect for hosting grand celebrations and memorable gatherings.",
        address:
            selectedItem?.address ||
            "Greenery Lane, surrounded by vibrant greenery and blooming petals.",
        range: selectedItem?.range || "INR 2,30,00,000",
        amenities: selectedItem?.amenities || "Swimming pool, Parking, Pharmacy",
        customTerms:
            selectedItem?.customTerms ||
            "Parking and toilet facilities are superior",
        image:
            selectedItem?.image ||
            selectedItem?.image1 ||
            "/images/img4.png",
    };

    return (
        <Dialog
            open={isOpen}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: { borderRadius: 3, px: 2, py: 2, width: 700 },
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    p: 2,
                }}
            >
                <Box>
                    <Typography sx={{ fontWeight: 700, fontSize: "2rem" }}>
                        Venue Details
                    </Typography>
                    <Typography sx={{ fontWeight: 300, color: "gray" }}>
                        See your venue details
                    </Typography>
                </Box>
                <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
                    <ModeEditOutlineOutlinedIcon sx={{ color: "gray", cursor: "pointer" }} />
                    <DeleteOutlineOutlinedIcon sx={{ color: "gray", cursor: "pointer" }} />
                    <CloseIcon onClick={onClose} sx={{ color: "gray", cursor: "pointer" }} />
                </Box>
            </Box>

            <DialogContent sx={{ pt: 0 }}>
                <Grid container spacing={2} direction="column">
                    <DetailRow label="Venue name" value={details.name} />
                    <DetailRow label="Venue type" value={details.type} />
                    <DetailRow label="Venue capacity" value={details.capacity} />
                    <DetailRow label="Venue description" value={details.description} />
                    <DetailRow label="Venue address" value={details.address} />

                    <Grid item>
                        <Typography sx={{ fontWeight: 600, mt: 2, mb: 1, color: "gray" }}>
                            Image
                        </Typography>
                        <Card
                            sx={{
                                borderRadius: 2,
                                overflow: "hidden",
                                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                                width: 200,
                            }}
                        >
                            <CardActionArea>
                                <m.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                    <Image
                                        src={details.image}
                                        alt="Venue image"
                                        width={200}
                                        height={200}
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                        unoptimized
                                    />
                                </m.div>
                            </CardActionArea>
                        </Card>
                    </Grid>

                    <DetailRow label="Pricing range" value={details.range} />
                    <DetailRow label="Amenities" value={details.amenities} />
                    <DetailRow label="Custom terms" value={details.customTerms} />
                </Grid>
            </DialogContent>
        </Dialog>
    );
};

export default ViewDetailModal;
