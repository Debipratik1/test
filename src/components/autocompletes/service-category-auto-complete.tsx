// 'use client';

// import { useState, useCallback } from 'react';

// import {
//   TextField,
//   Autocomplete,
//   InputAdornment,
//   CircularProgress,
// } from '@mui/material';

// import useHandleError from 'src/hooks/useHandleError';

// import { categoryService } from 'src/request';

// type User = {
//   _id: string;
//   firstName: string;
//   middleName?: string;
//   lastName?: string;
// };

// type Props = {
//   value: User | null;
//   onChange: (user: User | null) => void;
//   label?: string;
//   placeholder?: string;
// };

// export default function ServiceCategoryAutocomplete({
//   value,
//   onChange,
//   label = 'Service Category',
//   placeholder = 'Select Category',
// }: Props) {
//   const [users, setUsers] = useState<User[]>([]);
//   const [loading, setLoading] = useState(false);
//   const handleError = useHandleError();

//   const handleUserSearch = useCallback(
//     async (searchTerm: string) => {
//       const trimmed = searchTerm.trim();
//       if (trimmed.length > 0 && trimmed.length < 2) return;

//       try {
//         setLoading(true);
//         const query: any = {
//           $sort: { createdAt: -1 },
//           $limit: 20,
//         };

//         if (trimmed.length >= 2) {
//           query.$or = [
//             { name: { $regex: trimmed, $options: 'i' } },
//           ];
//         }

//         const response = await categoryService.find(query);
//         setUsers(response.data);
//       } catch (error) {
//         handleError()(error);
//       } finally {
//         setLoading(false);
//       }
//     },
//     [handleError]
//   );

//   return (
//     <Autocomplete
//       fullWidth
//       options={users}
//       loading={loading}
//       getOptionLabel={(option) =>
//         `${option.name} `
//       }
//       onInputChange={(_, newInputValue) => {
//         handleUserSearch(newInputValue);
//       }}
//       onOpen={() => {
//         if (users.length === 0) {
//           handleUserSearch('');
//         }
//       }}
//       onChange={(_, newValue) => {
//         onChange(newValue);
//       }}
//       value={value || null}
//       isOptionEqualToValue={(option, val) => option._id === val?._id}
//       renderInput={(params) => (
//         <TextField
//           {...params}
//           label={label}
//           placeholder={placeholder}
//           InputProps={{
//             ...params.InputProps,
//           }}
//         />
//       )}
//     />
//   );
// }



'use client';

import { useState, useCallback } from 'react';

import {
  Chip,
  TextField,
  Autocomplete,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';

import { categoryService } from 'src/request';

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

export default function ServiceCategoryAutocomplete({
  value,
  onChange,
  label = 'Service Category',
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

        const response = await categoryService.find(query);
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
                color="primary"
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
