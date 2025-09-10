import useHandleError from 'src/hooks/useHandleError';

import { blockCalendarService, cityService, faqService, venueCalendarService } from 'src/request';

import { useSnackbar } from 'src/components/snackbar';
import SideDrawerForm from 'src/components/SideDrawerForm';
import { FormElementTypes } from 'src/components/FormElementV2/types/FormElementTypes';


// ----------------------------------------------------------------------



type Props = {
  open: boolean;
  onSubmit: VoidFunction;
  onClose: VoidFunction;
  data?: any;
  stateId?: string;
  venueId: string;
  fetchData: () => void;
};

export default function DateBlockAddForm({ data, open, onClose, fetchData, venueId }: Props) {
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();

  const handleSubmit = async (formData: any) => {
    try {

      if (data) {
        if (formData?.start?.trim() === '') {
          enqueueSnackbar('Start date cannot be empty', { variant: 'error' });
          return;
        }
        if (formData?.end?.trim() === '') {
          enqueueSnackbar('End date cannot be empty', { variant: 'error' });
          return;
        }
        await blockCalendarService.patch(data?._id, formData);
        enqueueSnackbar('Blocked updated successfully', { variant: 'success' });
        onClose();
      } else {
        if (formData?.start?.trim() === '') {
          enqueueSnackbar('Start date cannot be blank', { variant: 'error' });
          return;
        }

        if (formData?.end?.trim() === '') {
          enqueueSnackbar('End cannot be blank', { variant: 'error' });
          return;
        }
        await blockCalendarService.create({
          ...formData,
          venue: venueId,
        });

        enqueueSnackbar('Blocked successfully', { variant: 'success' });
        fetchData();
        onClose();
      }
    } catch (error) {
      handleError()(error);
    }
  };


  const fields = [
    {
      name: 'start',
      type: FormElementTypes.FLD_TYPE_DATE_TIME,
      label: 'Start Date',
      required: true,
      autoFocus: true,
    },
    {
      name: 'end',
      type: FormElementTypes.FLD_TYPE_DATE_TIME,
      label: 'End Date',
      required: true,
    },
    {
      name: 'reason',
      type: FormElementTypes.FLD_TYPE_TEXTAREA,
      label: 'Reason',
      required: true,
    }
  ];



  return (
    <SideDrawerForm
      open={open}
      onClose={onClose}
      title={data ? 'Edit Block Date' : 'Add Block Date'}
      buttonLabel="Submit"
      fields={fields}
      onSubmit={handleSubmit}
      defaultValue={
        data
          ? {
            start: data?.start || null,
            end: data?.end || null,
            reason: data?.reason || '',
          }
          : {
            start: null,
            end: null,
            reason: '',
          }
      }
    />
  );
}
