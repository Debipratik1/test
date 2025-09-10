import type { FieldErrors } from "react-hook-form";

import { useEffect } from "react";
import { useSnackbar } from "notistack";
import { useForm, Controller, FormProvider } from "react-hook-form";

import { Stack, Button, TextField } from "@mui/material";

import useHandleError from "src/hooks/useHandleError";

import { menuService, } from "src/request";
import { useUser } from "src/contexts/user-context";

import SideDrawer from "src/components/SideDrawer";
import EventCategoryAutocomplete from "src/components/autocompletes/event-category-auto-complete";

type Props = {
    open: boolean;
    onSubmit: VoidFunction;
    onClose: VoidFunction;
    data?: any;
};

export default function MenuAddForm({ open, onClose, onSubmit, data }: Props) {
    const handleError = useHandleError();
    const { enqueueSnackbar } = useSnackbar();
    const { user } = useUser();

    const methods = useForm<FormValues>({
        defaultValues: {
            name: '',
            dietType: '',
            price: '',
            description: '',
            image: null,
            eventCategories: [],
        },
        mode: 'onSubmit',
    });

    const { handleSubmit, reset, control } = methods;

    const onError = (errors: FieldErrors<FormValues>) => {
        const firstError = Object.values(errors)[0];
        if (firstError?.message) {
            enqueueSnackbar(firstError.message, { variant: 'error' });
        } else {
            enqueueSnackbar('Please fill all required fields', { variant: 'error' });
        }
    };

    useEffect(() => {
        if (data && open) {
            reset({
                name: data.name || '',
                dietType: data.dietType || '',
                price: data.price || '',
                description: data.description || '',
                image: data.image || null,
                eventCategories: data.eventCategories || [],
            });
        } else if (open) {
            reset();
        }
    }, [data, open, reset]);

    const onFormSubmit = async (formData: FormValues) => {
        try {
            const trimmedName = formData.name.trim();
            const payload = {
                ...formData,
                name: trimmedName,
                vendor: user?.vendor?._id,
            };

            if (data?._id) {
                await menuService.patch(data._id, payload);
                enqueueSnackbar('Menu updated successfully', { variant: 'success' });
            } else {
                await menuService.create(payload);
                enqueueSnackbar('Menu created successfully', { variant: 'success' });
            }

            onClose();
            onSubmit();
        } catch (error) {
            handleError()(error);
        }
    };

    return (
        <SideDrawer
            open={open}
            onClose={onClose}
            title=  {data?._id ? 'Edit Menu' : 'Add Menu'}
            footer={
                <Button
                    color="primary"
                    variant="contained"
                    fullWidth
                    onClick={handleSubmit(onFormSubmit, onError)}
                >
                    {data?._id ? 'Update' : 'Create'}
                </Button>
            }
        >
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(onFormSubmit, onError)}>
                    <Stack spacing={2} mt={1}>
                        <Controller
                            name="name"
                            control={control}
                            rules={{ required: 'Item name is required' }}
                            render={({ field }) => (
                                <TextField label="Menu Name" fullWidth {...field} autoFocus />
                            )}
                        />

                        <Controller
                            name="description"
                            control={control}
                            rules={{ required: 'Description is required' }}
                            render={({ field }) => (
                                <TextField label="Description" fullWidth multiline rows={3} {...field} />
                            )}
                        />

                        {/* <Controller
                            name="eventCategories"
                            control={control}
                            render={({ field }) => (
                                <EventCategoryAutocomplete {...field} label="Event Category" showChips />
                            )}
                        /> */}
                    </Stack>
                </form>
            </FormProvider>
        </SideDrawer>
    );
}
