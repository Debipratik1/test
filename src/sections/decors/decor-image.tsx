import { useState } from 'react';
import { Dialog, Box, Button } from '@mui/material';
import { Iconify } from 'src/components/iconify';
import config from 'src/lib';

type MediaViewerDialogProps = {
  open: boolean;
  onClose: () => void;
  images: string[]; 
};

export default function MediaViewerDialog({ open, onClose, images }: MediaViewerDialogProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!images || images.length === 0) return null;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: 'hidden',
        },
      }}
    >
      <Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: 400,
            bgcolor: '#f5f5f5',
          }}
        >
          <img
            src={`${config.cdnUrl}${images[currentIndex]}`}
            alt={`Image ${currentIndex + 1}`}
            style={{
              height: '100%',
              width: '100%',
              objectFit: 'cover',
            }}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            px: 2,
            py: 2,
            borderTop: '1px solid #e0e0e0',
            backgroundColor: '#fff',
          }}
        >
          <Button
            variant="outlined"
            onClick={handlePrev}
            startIcon={<Iconify icon="mingcute:left-line" />}
          >
            Back
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleNext}
            endIcon={<Iconify icon="mingcute:right-line" />}
          >
            Next
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
}
