'use client';

import { useState, useEffect, useCallback } from 'react';

import {
  Chip,
  TextField,
  Autocomplete,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';

import { venueCategoryService } from 'src/request';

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

export default function VenueCategoryAutocomplete({
  value,
  onChange,
  label = 'Venue Category',
  placeholder = 'Select Category',
  showChips = false,
}: Props) {
  const [categories, setCategories] = useState<VenueCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const handleError = useHandleError();
  useEffect(() => {
    if (!value) return;

    const selected = Array.isArray(value) ? value : [value];
    const ids = new Set(categories.map((c) => c._id));
    const newOptions = selected.filter((v) => !ids.has(v._id));

    if (newOptions.length > 0) {
      setCategories((prev) => [...prev, ...newOptions]);
    }
  }, [value, categories]);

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

        const response = await venueCategoryService.find(query);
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
      multiple={showChips}
      options={categories}
      loading={loading}
      getOptionLabel={(option) => option?.name || ''}
      value={value ?? (showChips ? [] : null)}
      onInputChange={(_, newInputValue) => {
        handleSearch(newInputValue);
      }}
      onOpen={() => {
        if (categories.length === 0) {
          handleSearch('');
        }
      }}
      onChange={(_, newValue) => {
        onChange(newValue);
      }}
      isOptionEqualToValue={(option, val) => option._id === val?._id}
      renderTags={(tagValue, getTagProps) =>
        showChips
          ? tagValue.map((option, index) => (
            <Chip
              key={option._id}
              label={option.name}
              {...getTagProps({ index })}
              color="primary" // 🆕 chip color
            />
          ))
          : []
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
