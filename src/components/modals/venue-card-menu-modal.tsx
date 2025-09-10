"use client";

import React, { useState } from "react";

import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";

import DeleteModal from "./delete-modal";
import ViewDetailModal from "./view-details-model";

import type { Venue } from "../card-component/CardComponent";

interface VenueCardMenuProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  handleClose: () => void;
  selectedItem: Venue | null;
  selectedId: number | null;
  onDelete: (id: number) => void;
  setSelectedItem: React.Dispatch<React.SetStateAction<Venue | null>>;
  setSelectedId: React.Dispatch<React.SetStateAction<number | null>>;
}

const VenueCardMenu: React.FC<VenueCardMenuProps> = ({
  anchorEl,
  open,
  handleClose,
  selectedItem,
  onDelete,
  selectedId,
  setSelectedItem,
  setSelectedId,
}) => {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  const handleEdit = () => {
    handleClose();
    // Add edit logic here
  };

  const handleDeleteClick = () => {
    setDeleteModalOpen(true);
    handleClose();
  };

  const handleDelete = (id: number | null) => {
    if (id !== null) onDelete(id);
    setDeleteModalOpen(false);
  };

  const handleViewDetails = () => {
    setViewModalOpen(true);
    handleClose();
  };

  return (
    <>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem
          sx={{ borderBottom: "0.5px solid gray" }}
          onClick={handleViewDetails}
          aria-label="View Details"
        >
          <VisibilityIcon fontSize="small" sx={{ mr: 1 }} />
          View Details
        </MenuItem>

        <MenuItem
          sx={{ borderBottom: "0.5px solid gray" }}
          onClick={handleEdit}
          aria-label="Edit"
        >
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>

        <MenuItem onClick={handleDeleteClick} aria-label="Delete">
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      <DeleteModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        handleDelete={() => handleDelete(selectedId)}
        selectedId={selectedId ?? ""}
      />

      <ViewDetailModal
        isOpen={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        selectedItem={selectedItem}
      />
    </>
  );
};

export default VenueCardMenu;
