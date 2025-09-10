import useHandleError from 'src/hooks/useHandleError';

import { appUserService } from 'src/request';

import { useSnackbar } from 'src/components/snackbar';
import SideDrawerForm from 'src/components/SideDrawerForm';
import { FormElementTypes } from 'src/components/FormElementV2/types/FormElementTypes';

type Props = {
  open: boolean;
  onSubmit: VoidFunction;
  onClose: VoidFunction;
  data?: any;
};

export default function ResetPasswordForm({ data, open, onClose, onSubmit }: Props) {
  console.log(data);
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();

  const handleSubmit = async (formData: any) => {
    // console.log('handleSubmit triggered');
    // console.log('Form data:', formData);
    if (formData.password !== formData.rePassword) {
      enqueueSnackbar('Passwords do not match', { variant: 'error' });
      return;
    }
    try {
      // console.log('Password to submit:', formData.password);
      await appUserService.patch(data?._id, { password: formData.password });
      enqueueSnackbar('Password changed successfully', { variant: 'success' });
      onClose();
      onSubmit();
    } catch (error) {
      handleError()(error);
    }
  };

  return (
    <SideDrawerForm
      open={open}
      onClose={onClose}
      title="Reset Password"
      buttonLabel="Reset Password"
      fields={[
        {
          name: 'password',
          type: FormElementTypes.FLD_TYPE_PASSWORD,
          label: 'Password',
          required: true,
        },
        {
          name: 'rePassword',
          type: FormElementTypes.FLD_TYPE_PASSWORD,
          label: 'Re-enter Password',
          required: true,
        },
      ]}
      defaultValue={{}}
      onSubmit={handleSubmit}
    />
  );
}
