'use client';

import { useState, useCallback } from 'react';

import {
  Chip,
  TextField,
  Autocomplete,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';

import { eventCategoryService } from 'src/request';

type VenueCategory = {
  _id: string;
  name: string;
};

type Props = {
  value: VenueCategory | VenueCategory[] | null;
  onChange: (value: VenueCategory | VenueCategory[] | null) => void;
  label?: string;
  placeholder?: string;
  showChips?: boolean;
};

export default function EventCategoryAutocomplete({
  value,
  onChange,
  label = 'Event Category',
  placeholder = 'Select Category',
  showChips = false,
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

        const response = await eventCategoryService.find(query);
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
      multiple={showChips || true} // Always allow multiple for your case
      disableCloseOnSelect={showChips || true}
      options={categories}
      loading={loading}
      getOptionLabel={(option) => option?.name || ''}
      value={Array.isArray(value) ? value : []} // Ensure value is always an array
      onInputChange={(_, newInputValue) => {
        handleSearch(newInputValue);
      }}
      onOpen={() => {
        if (categories.length === 0) handleSearch('');
      }}
      onChange={(_, newValue) => {
        onChange(newValue); // Return array of selected categories
      }}
      isOptionEqualToValue={(option, val) => option._id === val._id}
      renderTags={(tagValue, getTagProps) =>
        tagValue.map((option, index) => (
          <Chip
            key={option._id}
            label={option.name}
            {...getTagProps({ index })}
            color="primary"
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
