'use client';

import { useState, useCallback } from 'react';
import {
  Chip,
  TextField,
  Autocomplete,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';
import { amenitiesService } from 'src/request';

type VenueCategory = {
  _id: string;
  name: string;
};

type Props = {
  value: VenueCategory[];
  onChange: (users: VenueCategory[]) => void;
  label?: string;
  placeholder?: string;
};

export default function AmenityAutocomplete({
  value,
  onChange,
  label = 'Amenities',
  placeholder = 'Select Amenity',
}: Props) {
  const [categories, setCategories] = useState<VenueCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const handleError = useHandleError();

  const handleSearch = useCallback(
    async (searchTerm: string) => {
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

        const response = await amenitiesService.find(query);
        setCategories(response.data || []);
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
      fullWidth
      multiple
      disableCloseOnSelect 
      options={categories}
      loading={loading}
      value={value}
      onChange={(_, newValue) => {
        onChange(newValue);
      }}
      onInputChange={(_, newInputValue) => {
        handleSearch(newInputValue);
      }}
      onOpen={() => {
        if (categories.length === 0) {
          handleSearch('');
        }
      }}
      getOptionLabel={(option) => option?.name || ''}
      isOptionEqualToValue={(option, val) => option._id === val?._id}
      renderTags={(tagValue, getTagProps) =>
        tagValue.map((option, index) => (
          <Chip
            key={option._id}
            label={option.name}
            {...getTagProps({ index })}
            sx={{ backgroundColor: 'primary.main', color: 'white' }}
          />
        ))
      }
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          fullWidth
        />
      )}
    />
  );
}
