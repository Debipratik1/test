import type { BaseTextFieldProps } from '@mui/material/TextField/TextField';

import dayjs from 'dayjs';
import * as React from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import TextField from '@mui/material/TextField';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

export declare interface RHFSelectProps extends BaseTextFieldProps {
	name: string;
	label: string;
}

export default function RHFTimepicker({ name, label }: RHFSelectProps): JSX.Element {
	// const timeNow = new Date();
	// const [value, setValue] = React.useState<Dayjs | null>(dayjs(timeNow));
	const { control } = useFormContext();

	// const handleChange = (newValue: Dayjs | null) => {
	//   setValue(newValue);
	// };

	return (
		<Controller
			name={name}
			control={control}
			render={({ field, fieldState: { error } }) => (
				<LocalizationProvider dateAdapter={AdapterDayjs}>
					<TimePicker
						{...field}
						label={label}
						value={dayjs(field.value)}
						onChange={(newValue) => field.onChange(newValue)}
						renderInput={(params) => <TextField {...params} error={!!error} {...field} />}
					/>
				</LocalizationProvider>
			)}
		/>
	);
}
