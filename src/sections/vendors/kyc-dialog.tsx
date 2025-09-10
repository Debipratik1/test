'use client';

import { useState } from 'react';

import MoreVertIcon from '@mui/icons-material/MoreVert';
import {
  Menu,
  Chip,
  Stack,
  Dialog,
  Button,
  Divider,
  MenuItem,
  Typography,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { vendorService } from 'src/request';

import { Iconify } from 'src/components/iconify';

interface KycDetailsDialogProps {
  open: boolean;
  onClose: () => void;
 row: any;
}

export default function KycDetailsDialog({ open, onClose, row }: KycDetailsDialogProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openMenu = Boolean(anchorEl);
  // console.log(row);
  const handleStatusChange = async (newStatus: string) => {
    if (!row?._id) return;
    try {
      await vendorService.patch(row._id, { kycStatus: newStatus });
      row.kycStatus = newStatus;
    } catch (err) {
      console.error('Failed to update KYC status', err);
    } finally {
      setAnchorEl(null);
    }
  };


  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        KYC Details
        {row && (
          <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} size="small">
            <MoreVertIcon />
          </IconButton>
        )}
      </DialogTitle>

      <DialogContent dividers>
        {!row ? (
          <Typography color="error" sx={{ py: 2 }}>
            No KYC details provided.
          </Typography>
        ) : (
          <Stack spacing={3}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Typography fontWeight={600}>Status:</Typography>
              <Chip
                label={row.kycStatus?.toUpperCase()}
                color={
                  row.kycStatus === 'approved'
                    ? 'success'
                    : row.kycStatus === 'pending'
                      ? 'warning'
                      : 'error'
                }
                size="small"
              />
            </Stack>

            <Divider />

            <Stack spacing={1}>
              <Typography variant="subtitle2" fontWeight={600}>
                Business Information
              </Typography>
              <Typography>
                <strong>Business Name:</strong> {row.businessName}
              </Typography>
              <Typography>
               <strong>Business Type:</strong> {row.businessType === 'personal' ? 'Service Provider' : row.businessType}
              </Typography>
                  <Typography>
               <strong>Phone:</strong> {row?.createdBy?.phone}
              </Typography>
                <Typography>
               <strong>Email:</strong> {row?.createdBy?.email}
              </Typography>
              
            </Stack>

            <Stack spacing={1}>
              <Typography variant="subtitle2" fontWeight={600}>
                Address
              </Typography>
              <Typography>
                <strong>Address Line 1:</strong> {row.addressLine1}
              </Typography>
              <Typography>
                <strong>Address Line 2:</strong> {row.addressLine2}
              </Typography>
                 <Typography>
                <strong>Country:</strong> {row?.country?.name || row?.country}
              </Typography>
              <Typography>
                <strong>City:</strong> {row.city?.name || row.city}
              </Typography>
              <Typography>
                <strong>State:</strong> {row.state?.name || row.state}
              </Typography>
            </Stack>

            <Stack spacing={1}>
              <Typography variant="subtitle2" fontWeight={600}>
                Tax Information
              </Typography>
              <Typography>
                <strong>PAN:</strong> {row.pan || "---"}
              </Typography>
              <Typography>
                <strong>GST:</strong> {row.gst || "---"}
              </Typography>
            </Stack>

            <Stack spacing={1}>
              <Typography variant="subtitle2" fontWeight={600}>
                Bank Details
              </Typography>
              <Typography>
                <strong>Bank Name:</strong> {row.bankName}
              </Typography>
              <Typography>
                <strong>Account Number:</strong> {row.accountNumber}
              </Typography>
              <Typography>
                <strong>IFSC Code:</strong> {row.ifscCode}
              </Typography>
            </Stack>
          </Stack>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant="contained">
          Close
        </Button>
      </DialogActions>

      <Menu anchorEl={anchorEl} open={openMenu} onClose={() => setAnchorEl(null)}>
        <MenuItem onClick={() => handleStatusChange('approved')} disabled={row?.kycStatus === 'approved'}>
          <Iconify icon="ic:round-check-circle" width={20} sx={{ mr: 1 }} />
          Approve
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange('rejected')} disabled={row?.kycStatus === 'rejected'}>
          <Iconify icon="ic:round-cancel" width={20} sx={{ mr: 1 }} />
          Reject
        </MenuItem>
      </Menu>
    </Dialog>
  );
}
