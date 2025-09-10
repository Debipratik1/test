import useHandleError from 'src/hooks/useHandleError';

import { cityService, faqService } from 'src/request';

import { useSnackbar } from 'src/components/snackbar';
import SideDrawerForm from 'src/components/SideDrawerForm';
import { FormElementTypes } from 'src/components/FormElementV2/types/FormElementTypes';
import { useUser } from 'src/contexts/user-context';


// ----------------------------------------------------------------------



type Props = {
  open: boolean;
  onSubmit: VoidFunction;
  onClose: VoidFunction;
  data?: any;
  stateId?: string;
};

export default function FAQAddForm({ data, open, onClose, onSubmit, stateId }: Props) {
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useUser();

  const handleSubmit = async (formData: any) => {
    try {
      if (data) {
        if (formData?.question?.trim() === '') {
          enqueueSnackbar('Question cannot be empty', { variant: 'error' });
          return;
        }
        if (formData?.answer?.trim() === '') {
          enqueueSnackbar('Answer cannot be empty', { variant: 'error' });
          return;
        }
        await faqService.patch(data?._id, formData);
        enqueueSnackbar('FAQ details updated successfully', { variant: 'success' });
        onClose();
        onSubmit();
      } else {
        if (formData?.question?.trim() === '') {
          enqueueSnackbar('Question cannot be blank', { variant: 'error' });
          return;
        }

        if (formData?.answer?.trim() === '') {
          enqueueSnackbar('Answer cannot be blank', { variant: 'error' });
          return;
        }

        const payload = {
          ...formData,
          vendor: user?.vendor?._id || null,
        };

        await faqService.create(payload);
        enqueueSnackbar('FAQ Created successfully', { variant: 'success' });
        onClose();
        onSubmit();
      }
    } catch (error) {
      handleError()(error);
    }
  };



  const fields = [
    {
      name: 'question',
      type: FormElementTypes.FLD_TYPE_TEXT,
      label: 'Question',
      required: true,
      autoFocus: true,
    },
    {
      name: 'answer',
      type: FormElementTypes.FLD_TYPE_TEXTAREA,
      label: 'Answer',
      required: true,
    }
  ];



  return (
    <SideDrawerForm
      open={open}
      onClose={onClose}
      title={data ? 'Edit FAQ' : 'Add FAQ'}
      buttonLabel="Submit"
      fields={fields}
      onSubmit={handleSubmit}
      defaultValue={data}
    />
  );
}
