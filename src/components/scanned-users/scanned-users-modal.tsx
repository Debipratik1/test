'use client';

import type { ScannedUsersModalProps } from 'src/types/scanned-users';

import { useState } from 'react';

import {
  Box,
  Tab,
  Tabs,
  Stack,
  Dialog,
  Button,
  Typography,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { scannedUsersExportService } from 'src/request';

import { Iconify } from 'src/components/iconify';

import { Label } from '../label';
import { ScannedUsersList } from './scanned-users-list';

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  agendaId: string;
};

const ConfirmDialog = ({ open, onClose, onConfirm }: ConfirmDialogProps) => (
  <Dialog open={open} onClose={onClose}>
    <DialogTitle>Download Confirmation</DialogTitle>
    <DialogContent>Are you sure you want to download the scanned users data as CSV?</DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Cancel</Button>
      <Button onClick={onConfirm} variant="contained" color="secondary">
        Download
      </Button>
    </DialogActions>
  </Dialog>
);

export default function ScannedUsersModal({
  open,
  onClose,
  scannedUsers,
  activeTab,
  onTabChange,
  agendaId,
}: ScannedUsersModalProps) {
  const unscannedCount = scannedUsers?.unscanned?.length || 0;
  const scannedCount = scannedUsers?.scanned?.length || 0;

  const [openConfirm, setOpenConfirm] = useState(false);

  const handleExportToCSV = async () => {
    // send agendaId as params not query
    const response = await scannedUsersExportService.get(agendaId);
    // console.log({ response });

    let csvContent;
    if (typeof response === 'string') {
      csvContent = response;
    } else if (Array.isArray(response)) {
      csvContent = [...response].join('\n');
    } else {
      csvContent = JSON.stringify(response);
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `scanned-users-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();

    setOpenConfirm(false);

    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h6">Scanned Users</Typography>
          <Button
            variant="contained"
            color="secondary"
            onClick={() => setOpenConfirm(true)}
            sx={{ ml: 'auto', mr: 2, gap: 1
             }}
          >
            <Iconify icon="eva:download-fill" width={24} height={24} />
            <Typography>Export to CSV</Typography>
          </Button>

          <IconButton onClick={onClose}>
            <Iconify icon="eva:close-fill" />
          </IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tabs value={activeTab} onChange={onTabChange}>
            <Tab
              label={
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography>Unscanned</Typography>
                  <Label color="error" variant="soft">
                    {unscannedCount}
                  </Label>
                </Stack>
              }
            />
            <Tab
              label={
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography>Scanned</Typography>
                  <Label color="success" variant="soft">
                    {scannedCount}
                  </Label>
                </Stack>
              }
            />
          </Tabs>
        </Box>
        {activeTab === 0 ? (
          <ScannedUsersList users={scannedUsers?.unscanned || []} isScannedTab={false} />
        ) : (
          <ScannedUsersList users={scannedUsers?.scanned || []} isScannedTab />
        )}
      </DialogContent>
      <ConfirmDialog
        open={openConfirm}
        onClose={() => setOpenConfirm(false)}
        onConfirm={handleExportToCSV}
        agendaId={agendaId}
      />
    </Dialog>
  );
}
