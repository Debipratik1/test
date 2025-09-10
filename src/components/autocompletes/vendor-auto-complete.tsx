'use client';

import { useState,useCallback } from 'react';

import {
  TextField,
  Autocomplete,
  InputAdornment,
  CircularProgress,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';

import { userService } from 'src/request';
import { UserRole } from 'src/constants/UserRole';

type User = {
  _id: string;
  firstName: string;
  middleName?: string;
  lastName?: string;
};

type Props = {
  value: User | null;
  onChange: (user: User | null) => void;
  label?: string;
  placeholder?: string;
};

export default function VendorAutocomplete({
  value,
  onChange,
  label = 'Vendor Filter',
  placeholder = 'Select Vendor',
}: Props) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const handleError = useHandleError();

  const handleUserSearch = useCallback(
    async (searchTerm: string) => {
      const trimmed = searchTerm.trim();
      if (trimmed.length > 0 && trimmed.length < 2) return;

      try {
        setLoading(true);
        const query: any = {
          $sort: { createdAt: -1 },
          $limit: 20,
          role: UserRole.VENDOR_ADMIN
        };

        if (trimmed.length >= 2) {
          query.$or = [
            { firstName: { $regex: trimmed, $options: 'i' } },
            { lastName: { $regex: trimmed, $options: 'i' } },
            { email: { $regex: trimmed, $options: 'i' } },
          ];
        }

        const response = await userService.find(query);
        setUsers(response.data);
      } catch (error) {
        handleError()(error);
      } finally {
        setLoading(false);
      }
    },
    [handleError]
  );

  return (
    <Autocomplete
      sx={{ width: 250 }}
      options={users}
      loading={loading}
      getOptionLabel={(option) =>
        `${option.firstName} ${option.middleName || ''} ${option.lastName || ''}`.trim()
      }
      onInputChange={(_, newInputValue) => {
        handleUserSearch(newInputValue);
      }}
      onOpen={() => {
        if (users.length === 0) {
          handleUserSearch('');
        }
      }}
      onChange={(_, newValue) => {
        onChange(newValue);
      }}
      value={value}
      isOptionEqualToValue={(option, val) => option._id === val?._id}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          InputProps={{
            ...params.InputProps,
            startAdornment: (
              <>
                <InputAdornment position="start" />
                {params.InputProps.startAdornment}
                {loading && <CircularProgress color="inherit" size={20} />}
              </>
            ),
          }}
        />
      )}
    />
  );
}
