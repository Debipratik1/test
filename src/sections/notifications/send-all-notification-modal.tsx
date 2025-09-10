import dayjs from 'dayjs';
import { useState } from 'react';
import { enqueueSnackbar } from 'notistack';

import { DateTimePicker } from '@mui/x-date-pickers';
import {
  Stack,
  Dialog,
  Button,
  TextField,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';

import { allNotificationService } from 'src/request';

interface SendAllNotificationModalProps {
  open: boolean;
  onClose: () => void;
  batchId: string;
  fetchData: () => void;
}

export default function SendAllNotificationModal({
  open,
  onClose,
  batchId,
  fetchData,
}: SendAllNotificationModalProps) {
  const handleError = useHandleError();
  const [loading, setLoading] = useState(false);

  const initialFormState = {
    title: '',
    message: '',
    scheduledFor: dayjs().add(5, 'minutes').toDate(),
  };

  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({
    title: false,
    message: false,
  });

  const handleClose = () => {
    setFormData(initialFormState);
    setErrors({ title: false, message: false });
    onClose();
  };

  const validateForm = () => {
    const newErrors = {
      title: !formData.title.trim(),
      message: !formData.message.trim(),
    };
    setErrors(newErrors);
    return !Object.values(newErrors).some(Boolean);
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      const response = await allNotificationService.create({
        ...formData,
      });

      if (response) {
        enqueueSnackbar('Notification sent to all users successfully', { variant: 'success' });
        handleClose();
        fetchData();
      }
    } catch (error) {
      console.error('Error sending notification to all:', error);
      handleError()(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Send Notification to All Users</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 2 }}>
          <TextField
            label="Title"
            fullWidth
            required
            value={formData.title}
            error={errors.title}
            helperText={errors.title ? 'Title is required' : ''}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <TextField
            label="Message"
            fullWidth
            required
            multiline
            rows={4}
            value={formData.message}
            error={errors.message}
            helperText={errors.message ? 'Message is required' : ''}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          />

          <DateTimePicker
            label="Schedule For"
            value={dayjs(formData.scheduledFor)}
            onChange={(newValue) =>
              setFormData({
                ...formData,
                scheduledFor: newValue?.isValid()
                  ? newValue.toDate()
                  : dayjs().add(5, 'minutes').toDate(),
              })
            }
            minDateTime={dayjs()}
            slotProps={{
              textField: {
                fullWidth: true,
                error: false,
              },
            }}
            disablePast
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" color="secondary" disabled={loading}>
          {loading ? 'Sending...' : 'Send to All'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
