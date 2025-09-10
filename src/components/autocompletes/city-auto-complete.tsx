'use client';

import { useState, useEffect, useCallback } from 'react';

import {
  TextField,
  Autocomplete,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';

import { cityService } from 'src/request';

type City = {
  _id: string;
  name: string;
};

type Props = {
  value: City | null;
  onChange: (city: City | null) => void;
  label?: string;
  placeholder?: string;
  fullWidth?: boolean;
  stateId?: string;
};

export default function CityAutocomplete({
  value,
  onChange,
  fullWidth,
  label = 'City',
  placeholder = 'Select City',
  stateId,
}: Props) {
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(false);
  const handleError = useHandleError();

  const handleCitySearch = useCallback(
    async (searchTerm: string) => {
      const trimmed = searchTerm.trim();
      if (trimmed.length > 0 && trimmed.length < 2) return;

      try {
        setLoading(true);
        const query: any = {
          $sort: { createdAt: -1 },
          $limit: 20,
          ...(stateId && { state: stateId }),
        };

        if (trimmed.length >= 2) {
          query.$or = [{ name: { $regex: trimmed, $options: 'i' } }];
        }

        const response = await cityService.find(query);
        setCities(response.data);
      } catch (error) {
        handleError()(error);
      } finally {
        setLoading(false);
      }
    },
    [stateId, handleError]
  );

  useEffect(() => {
    setCities([]);
  }, [stateId]);

  return (
    <Autocomplete
      fullWidth={fullWidth}
      options={cities}
      loading={loading}
      getOptionLabel={(option) => option.name}
      onInputChange={(_, newInputValue) => {
        handleCitySearch(newInputValue);
      }}
      onOpen={() => {
        if (cities.length === 0) {
          handleCitySearch('');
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
