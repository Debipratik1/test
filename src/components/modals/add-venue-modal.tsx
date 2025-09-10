"use client";

import type { FormEvent, ChangeEvent } from 'react';

import React, { useState } from 'react';

import {
  Radio,
  Button,
  Dialog,
  TextField,
  FormLabel,
  RadioGroup,
  DialogTitle,
  FormControl,
  DialogContent,
  DialogActions,
  FormControlLabel,
} from '@mui/material';

type Venue = {
  title: string;
  image: File | null;
  type: string;
  address: string;
};

interface AddVenueModalProps {
  open: boolean;
  handleClose: () => void;
}

export const venueData: Venue[] = [];

const AddVenueModal = ({ open, handleClose }: AddVenueModalProps) => {
  const [title, setTitle] = useState<string>('');
  const [image, setImage] = useState<File | null>(null);
  const [type, setType] = useState<string>('Active');
  const [address, setAddress] = useState<string>('');

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setImage(event.target.files[0]);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const newVenue: Venue = {
      title,
      image,
      type,
      address,
    };

    console.log(newVenue);
    venueData.push(newVenue);

    setTitle('');
    setImage(null);
    setType('Active');
    setAddress('');

    handleClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add Venue</DialogTitle>
      <DialogContent>
        <form id="add-venue-form" onSubmit={handleSubmit}>
          <TextField
            margin="dense"
            label="Title"
            type="text"
            fullWidth
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <Button
            variant="outlined"
            component="label"
            sx={{ mt: 2 }}
          >
            Upload Image
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={handleImageChange}
            />
          </Button>

          {image && <p>{image.name}</p>}

          <FormControl component="fieldset" sx={{ mt: 2 }}>
            <FormLabel component="legend">Type</FormLabel>
            <RadioGroup
              row
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <FormControlLabel value="Active" control={<Radio />} label="Active" />
              <FormControlLabel value="Inactive" control={<Radio />} label="Inactive" />
            </RadioGroup>
          </FormControl>

          <TextField
            margin="dense"
            label="Address"
            type="text"
            fullWidth
            multiline
            minRows={3}
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            sx={{ mt: 2 }}
          />
        </form>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button type="submit" form="add-venue-form" variant="contained" color="primary">
          Submit
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default AddVenueModal;
