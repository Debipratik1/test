import type { ICalendarEvent } from 'src/types/calendar';

import { z as zod } from 'zod';
import { useCallback, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogActions from '@mui/material/DialogActions';

import { uuidv4 } from 'src/utils/uuidv4';
import { fIsAfter } from 'src/utils/format-time';

import { createEvent, updateEvent, deleteEvent } from 'src/actions/calendar';

import { toast, useSnackbar } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { Form, Field } from 'src/components/hook-form';
import { ColorPicker } from 'src/components/color-utils';
import { blockCalendarService, venueCalendarService } from 'src/request';

// ----------------------------------------------------------------------

export type EventSchemaType = zod.infer<typeof EventSchema>;

export const EventSchema = zod.object({
  reason: zod.string().min(1, 'Reason is required'),
  start: zod.union([zod.string(), zod.number()]),
  end: zod.union([zod.string(), zod.number()]),
});


// ----------------------------------------------------------------------

type Props = {
  colorOptions: string[];
  onClose: () => void;
  currentEvent?: ICalendarEvent;
  onEventDelete?: (id: string) => void;
  onDeleteEvent?: (id: string) => void;
  fetchData?: () => void;
};

export function CalendarForm({ currentEvent, colorOptions, onClose, onDeleteEvent, fetchData }: Props) {
  const { enqueueSnackbar } = useSnackbar();


  const methods = useForm<EventSchemaType>({
    mode: 'all',
    resolver: zodResolver(EventSchema),
    defaultValues: {
      reason: '',
      start: '',
      end: '',
    },
  });

  const {
    reset,
    watch,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  useEffect(() => {
    if (currentEvent) {
      reset({
        reason: currentEvent.extendedProps?.reason || '',
        start: currentEvent.start,
        end: currentEvent.end,
      });
    }
  }, [currentEvent, reset]);

  const values = watch();


  const dateError = fIsAfter(values.start, values.end);

  const onSubmit = handleSubmit(async (data) => {
    try {
      const updatedFields = {
        reason: data.reason,
        start: new Date(data.start),
        end: new Date(data.end),
      };
      await blockCalendarService.patch(currentEvent?.id, updatedFields);
      enqueueSnackbar('Updated successfully', { variant: 'success' });
      fetchData();
      onClose();
      reset();
    } catch (error) {
      console.error('Error in onSubmit:', error);
      toast.error('An error occurred while updating');
    }
  });




  const onDelete = useCallback(async () => {
    if (!currentEvent?.id) return;

    try {
      await blockCalendarService.delete(currentEvent.id);
      enqueueSnackbar('Deleted successfully', { variant: 'error' });
      onDeleteEvent?.(currentEvent.id);
      onClose();
      fetchData();
      reset();
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete event');
    }
  }, [currentEvent?.id, onClose, onDeleteEvent]);



  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Scrollbar sx={{ p: 3 }}>
        <Stack spacing={3}>
          <Field.Text name="reason" label="Reason" />


          <Field.MobileDateTimePicker name="start" label="Start date" />

          <Field.MobileDateTimePicker
            name="end"
            label="End date"
          />
        </Stack>
      </Scrollbar>

      <DialogActions sx={{ flexShrink: 0 }}>
        {!!currentEvent?.id && (
          <Tooltip title="Delete event">
            <IconButton onClick={onDelete}>
              <Iconify icon="solar:trash-bin-trash-bold" />
            </IconButton>
          </Tooltip>
        )}

        <Box sx={{ flexGrow: 1 }} />

        <Button variant="outlined" color="inherit" onClick={onClose}>
          Cancel
        </Button>

        <LoadingButton
          type="submit"
          variant="contained"
          loading={isSubmitting}
          disabled={dateError}
        >
          Save changes
        </LoadingButton>
      </DialogActions>
    </Form>
  );
}
