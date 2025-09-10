import { useSnackbar } from 'src/components/snackbar';

const useHandleError = () => {
  const { enqueueSnackbar } = useSnackbar();

  return () => (error: any) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Something went wrong';

    enqueueSnackbar(message, { variant: 'error' });
    console.error('[API Error]', error);
  };
};

export default useHandleError;
