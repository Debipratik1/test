import { useState, useEffect, useCallback } from 'react';

import { TextField, Autocomplete } from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';

import { countryService } from 'src/request';

type Country = {
  _id: string;
  name: string;
};

type Props = {
  value: Country | null;
  onChange: (country: Country | null) => void;
  onBlur?: () => void;
  label?: string;
  placeholder?: string;
  fullWidth?: boolean;
};

export default function CountryAutocomplete({
  value,
  onChange,
  onBlur,
  fullWidth,
  label = 'Country',
  placeholder = 'Select Country',
}: Props) {
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(false);
  const handleError = useHandleError();

  const handleCountrySearch = useCallback(async (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (trimmed.length > 0 && trimmed.length < 2) return;

    try {
      setLoading(true);
      const query: any = {
        $sort: { createdAt: -1 },
        $limit: 20,
      };

      if (trimmed.length >= 2) {
        query.$or = [{ name: { $regex: trimmed, $options: 'i' } }];
      }

      const response = await countryService.find(query);
      setCountries(response.data);
    } catch (error) {
      handleError()(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    handleCountrySearch('');
  }, [handleCountrySearch]);

  return (
    <Autocomplete
      fullWidth={fullWidth}
      options={countries}
      loading={loading}
      getOptionLabel={(option) => option.name}
      isOptionEqualToValue={(option, val) => option._id === val?._id}
      value={value}
      onChange={(_, newVal) => onChange(newVal)}
      onBlur={onBlur}
      onInputChange={(_, val) => handleCountrySearch(val)}
      renderInput={(params) => (
        <TextField {...params} label={label} placeholder={placeholder} />
      )}
    />
  );
}
