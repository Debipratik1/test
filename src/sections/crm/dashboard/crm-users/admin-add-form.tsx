import useHandleError from 'src/hooks/useHandleError';

import { userService } from 'src/request';

import { useSnackbar } from 'src/components/snackbar';
import SideDrawerForm from 'src/components/SideDrawerForm';
import { FormElementTypes } from 'src/components/FormElementV2/types/FormElementTypes';
import { UserRole } from 'src/constants/UserRole';

// ----------------------------------------------------------------------

type Props = {
  open: boolean;
  onSubmit: VoidFunction;
  onClose: VoidFunction;
  data?: any;
};

export default function EmployeeAddForm({ data, open, onClose, onSubmit }: Props) {
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();

const handleSubmit = async (formData: any) => {
  try {
    const payload = {
      ...formData,
     role: UserRole.VENDOR_EMPLOYEE,
    };

    if (data) {
      if (payload?.firstName?.trim() === '') {
        enqueueSnackbar('First name cannot be empty', { variant: 'error' });
        return;
      }
      if (payload?.lastName?.trim() === '') {
        enqueueSnackbar('Last name cannot be empty', { variant: 'error' });
        return;
      }

      await userService.patch(data?._id, payload);
      enqueueSnackbar('Employee details updated successfully', { variant: 'success' });
    } else {
      if (payload?.firstName?.trim() === '') {
        enqueueSnackbar('First name cannot be blank', { variant: 'error' });
        return;
      }
      if (payload?.lastName?.trim() === '') {
        enqueueSnackbar('Last name cannot be blank', { variant: 'error' });
        return;
      }

      await userService.create(payload);
      enqueueSnackbar('Employee Created successfully', { variant: 'success' });
    }

    onClose();
    onSubmit();
  } catch (error) {
    handleError()(error);
  }
};



  const fields = [
    {
      name: 'firstName',
      type: FormElementTypes.FLD_TYPE_TEXT,
      label: 'First Name',
      required: true,
      autoFocus: true,
    },
    {
      name: 'lastName',
      type: FormElementTypes.FLD_TYPE_TEXT,
      label: 'Last Name',
      required: true,
    },
     {
      name: 'phone',
      type: FormElementTypes.FLD_TYPE_PHONE,
      label: 'Phone',
      required: true,
    },
    {
      name: 'email',
      type: FormElementTypes.FLD_TYPE_EMAIL,
      label: 'Email',
      required: true,
    },
  ];

  if (!data) {
    fields.push({
      name: 'password',
      type: FormElementTypes.FLD_TYPE_PASSWORD,
      label: 'Password',
      required: true,
    });
  }

  return (
    <SideDrawerForm
      open={open}
      onClose={onClose}
      title={data ? 'Edit Employee' : 'Add Employee'}
      buttonLabel="Submit"
      fields={fields}
      onSubmit={handleSubmit}
      defaultValue={data}
    />
  );
}
