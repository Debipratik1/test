'use client';

import { useState, useEffect, useCallback } from 'react';

import {
  TextField,
  Autocomplete,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';

import { stateService } from 'src/request';

type State = {
  _id: string;
  name: string;
};

type Props = {
  value: State | null;
  onChange: (state: State | null) => void;
  label?: string;
  placeholder?: string;
  fullWidth?: boolean;
  countryId?: string;
};

export default function StateAutocomplete({
  value,
  onChange,
  fullWidth,
  label = 'State',
  placeholder = 'Select State',
  countryId,
}: Props) {
  const [states, setStates] = useState<State[]>([]);
  const [loading, setLoading] = useState(false);
  const handleError = useHandleError();

  const handleStateSearch = useCallback(
    async (searchTerm: string) => {
      const trimmed = searchTerm.trim();
      if (trimmed.length > 0 && trimmed.length < 2) return;

      try {
        setLoading(true);
        const query: any = {
          $sort: { createdAt: -1 },
          $limit: 20,
          ...(countryId && { country: countryId }),
        };

        if (trimmed.length >= 2) {
          query.$or = [{ name: { $regex: trimmed, $options: 'i' } }];
        }

        const response = await stateService.find(query);
        setStates(response.data);
      } catch (error) {
        handleError()(error);
      } finally {
        setLoading(false);
      }
    },
    [countryId, handleError]
  );

  useEffect(() => {
    setStates([]);
  }, [countryId]);

  return (
    <Autocomplete
      fullWidth={fullWidth}
      options={states}
      loading={loading}
      getOptionLabel={(option) => option.name}
      onInputChange={(_, newInputValue) => {
        handleStateSearch(newInputValue);
      }}
      onOpen={() => {
        if (states.length === 0) {
          handleStateSearch('');
        }
      }}
      onChange={(_, newValue) => {
        onChange(newValue);
      }}
      value={value ?? null}
      isOptionEqualToValue={(option, val) => option._id === val?._id}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          InputProps={{
            ...params.InputProps,
          }}
        />
      )}
    />
  );
}
