import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  TextField,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { Iconify } from 'src/components/iconify';
import DataTable from 'src/components/table/data-table';
import useHandleError from 'src/hooks/useHandleError';
import { venueServices } from 'src/request';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import dayjs, { Dayjs } from 'dayjs';
import { useConfirm } from 'material-ui-confirm';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import { MobileTimePicker } from '@mui/x-date-pickers';
import { useUser } from 'src/contexts/user-context';
import { UserRole } from 'src/constants/UserRole';

dayjs.extend(isSameOrBefore);

type AboutTabProps = {
  venue: any;
  fetchVenueDetails: any;
};

export default function TimeSlots({ venue, fetchVenueDetails }: AboutTabProps) {
  const [editingSlot, setEditingSlot] = useState<any>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [timeSlot, setTimeSlot] = useState<{ startTime: Dayjs | null; endTime: Dayjs | null }>({
    startTime: null,
    endTime: null,
  });
  const { enqueueSnackbar } = useSnackbar();
  const handleError = useHandleError();
  const confirm = useConfirm();
  const { user } = useUser();
  if (!venue) return null;

  const slots = Array.isArray(venue?.timeSlots) ? venue.timeSlots : [];

  const handleAddTimeSlot = () => {
    if (!venue?._id || !timeSlot.startTime || !timeSlot.endTime) return;

    if (dayjs(timeSlot.endTime).isSameOrBefore(dayjs(timeSlot.startTime))) {
      enqueueSnackbar('End time must be after start time', { variant: 'error' });
      return;
    }


    const formattedSlot = {
      start: dayjs(timeSlot.startTime).format('hh:mm A'),
      end: dayjs(timeSlot.endTime).format('hh:mm A'),
    };

    let updatedTimeSlots = [...(venue.timeSlots || [])];

    if (editingSlot) {
      updatedTimeSlots = updatedTimeSlots.map((slot) =>
        slot.start === editingSlot.start && slot.end === editingSlot.end ? formattedSlot : slot
      );
    } else {
      updatedTimeSlots.push(formattedSlot);
    }

    venueServices
      .patch(venue._id, { timeSlots: updatedTimeSlots })
      .then(() => {
        enqueueSnackbar(editingSlot ? 'Time slot updated' : 'Time slot added', {
          variant: 'success',
        });
        fetchVenueDetails();
        setOpenDialog(false);
        setTimeSlot({ startTime: null, endTime: null });
        setEditingSlot(null);
      })
      .catch((error) => handleError()(error));
  };



  const handleDeleteTimeSlot = (slotToDelete: any) => {
    if (!venue?._id) return;

    const updatedTimeSlots = (venue.timeSlots || []).filter(
      (slot: any) => !(slot.start === slotToDelete.start && slot.end === slotToDelete.end)
    );

    venueServices
      .patch(venue._id, { timeSlots: updatedTimeSlots })
      .then(() => {
        enqueueSnackbar('Time slot deleted successfully', { variant: 'success' });
        fetchVenueDetails();
      })
      .catch((error) => handleError()(error));
  };


  return (
    <Box>
      {user?.role !== UserRole?.SK_ADMIN && user?.role !== UserRole?.SK_EMPLOYEE && (
        <Box display="flex" justifyContent="flex-end" sx={{ pb: 2 }}>
          <Button
            variant="contained"
            onClick={() => setOpenDialog(true)}
            sx={{ mt: 2 }}
            startIcon={<Iconify icon="mingcute:add-line" />}
            color="primary"
          >
            Add Time Slot
          </Button>
        </Box>
      )}


      {slots.length === 0 ? (
        <Typography>No Slots added.</Typography>
      ) : (
        <DataTable
          columns={[
            { key: 'slNo', label: 'Sl. No.', width: 80 },
            {
              key: 'start',
              label: 'Start Time',
              renderCell: (row) => row.start || 'N/A',
            },
            {
              key: 'end',
              label: 'End Time',
              renderCell: (row) => row.end || 'N/A',
            },
          ]}
          actions={(row) =>
            user?.role === UserRole?.SK_ADMIN || user?.role === UserRole?.SK_EMPLOYEE
              ? []
              : [
                {
                  label: 'Edit',
                  icon: <Iconify icon="eva:edit-2-fill" />,
                  onClick: () => {
                    setEditingSlot(row);
                    setTimeSlot({
                      startTime: dayjs(row.start, 'hh:mm A'),
                      endTime: dayjs(row.end, 'hh:mm A'),
                    });
                    setOpenDialog(true);
                  },
                },
                {
                  label: 'Delete',
                  icon: <Iconify icon="mdi:bin" />,
                  sx: { color: 'red' },
                  onClick: () => handleDeleteTimeSlot(row),
                },
              ]
          }


          noDataMessage="No slots added yet"
          rows={slots}
          total={slots.length}
        />

      )}


      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} fullWidth>
        <DialogTitle>Add Time Slot</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <MobileTimePicker
              label="Start Time"
              value={timeSlot.startTime}
              onChange={(newValue) => setTimeSlot((prev) => ({ ...prev, startTime: newValue }))}
              ampm
              renderInput={(params) => <TextField fullWidth {...params} />}
            />

            <MobileTimePicker
              label="End Time"
              value={timeSlot.endTime}
              onChange={(newValue) => setTimeSlot((prev) => ({ ...prev, endTime: newValue }))}
              ampm
              renderInput={(params) => <TextField fullWidth {...params} />}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddTimeSlot}>
            Submit
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
