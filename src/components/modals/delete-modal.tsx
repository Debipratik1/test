import type { FC} from 'react';

import React, { useMemo } from 'react';

import DeleteIcon from '@mui/icons-material/Delete';
import {
  Box,
  Dialog,
  Button,
  useTheme,
  Typography,
  DialogTitle,
  DialogContent,
  DialogActions,
  useMediaQuery,
} from '@mui/material';

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  handleDelete: (id: string | number) => void;
  selectedId: string | number;
  title?: string;
  description?: string;
}

const DeleteModal: FC<DeleteModalProps> = ({
  isOpen,
  onClose,
  handleDelete,
  selectedId,
  title = 'Do you want to remove the venue?',
  description = "Thanks for reaching out! Your request for business approval was not approved. This might take a few days to get approval.",
}) => {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.only('xs'));
  const isSm = useMediaQuery(theme.breakpoints.only('sm'));
  const isMd = useMediaQuery(theme.breakpoints.only('md'));
  const isLg = useMediaQuery(theme.breakpoints.up('lg'));

  const modalWidth = useMemo(() => {
    if (isXs) return '90%';
    if (isSm) return '400px';
    if (isMd) return '500px';
    if (isLg) return '600px';
    return '400px';
  }, [isXs, isSm, isMd, isLg]);

  const iconSize = useMemo(() => {
    if (isXs) return '2.5rem';
    if (isSm) return '3rem';
    if (isMd) return '3.5rem';
    if (isLg) return '4rem';
    return '3rem';
  }, [isXs, isSm, isMd, isLg]);

  const handleConfirm = () => {
    handleDelete(selectedId);
    onClose();
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-description"
      PaperProps={{
        sx: {
          borderRadius: 3,
          px: 2,
          py: 2,
          width: modalWidth,
        },
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
        <DeleteIcon sx={{ fontSize: iconSize, color: 'error.main' }} />
      </Box>

      <DialogTitle
        id="delete-dialog-title"
        sx={{ textAlign: 'center', fontWeight: 'bold' }}
      >
        {title}
      </DialogTitle>

      <DialogContent>
        <Typography
          id="delete-dialog-description"
          sx={{ color: 'text.secondary', textAlign: 'center' }}
        >
          {description}
        </Typography>
      </DialogContent>

      <DialogActions sx={{ display: 'flex', gap: 1, px: 2 }}>
        <Button
          onClick={onClose}
          variant="contained"
          aria-label="Cancel"
          sx={{
            color: 'black',
            bgcolor: 'white',
            textTransform: 'none',
            flex: 1,
            borderRadius: 2,
            '&:hover': { bgcolor: '#f0f0f0' },
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          color="error"
          aria-label="Confirm"
          sx={{
            textTransform: 'none',
            flex: 1,
            borderRadius: 2,
          }}
        >
          Confirm
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteModal;
