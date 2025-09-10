'use client';

import { useState, useEffect } from 'react';
import { enqueueSnackbar } from 'notistack';

import {
  Stack,
  Button,
  Dialog,
  Container,
  DialogTitle,
  DialogActions,
  DialogContent,
} from '@mui/material';

import { cancellationService, notificationService } from 'src/request';

import { Iconify } from 'src/components/iconify';
import DataTable from 'src/components/table/data-table';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';

import SendAllNotificationModal from 'src/sections/notifications/send-all-notification-modal';

export function NotificationView() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [isSendAllModalOpen, setIsSendAllModalOpen] = useState(false);
  const [notificationToCancel, setNotificationToCancel] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await notificationService.find({
        type: 'GENERAL',
        $sort: { createdAt: -1 },
        $skip: currentPage * rowsPerPage,
        $limit: rowsPerPage,
      });

      setData(response.data.slice(0, rowsPerPage));
      setTotal(response.total);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelNotification = async (notificationId: string) => {
    try {
      await cancellationService.delete(notificationId);
      enqueueSnackbar('Notification cancelled successfully', { variant: 'success' });
      fetchData();
    } catch (error) {
      console.error('Error canceling notification:', error);
    } finally {
      setNotificationToCancel(null);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentPage, rowsPerPage]);

  const handlePagination = (page: number, perPage: number) => {
    setCurrentPage(page);
    setRowsPerPage(perPage);
  };

  return (
    <Container sx={{ mt: 3, mb: 15 }}>
      <CustomBreadcrumbs
        heading="Send Notification"
        links={[{ name: 'Dashboard', href: '/' }, { name: 'Notifications' }]}
        action={
          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              color="secondary"
              startIcon={<Iconify icon="mdi:broadcast" />}
              onClick={() => setIsSendAllModalOpen(true)}
            >
              Send to All
            </Button>
          </Stack>
        }
        sx={{
          mb: { xs: 3, md: 5 },
        }}
      />

      <DataTable
        columns={[
          { key: 'slNo', label: 'Sl. No.' },

          { key: 'title', label: 'Title' },
          { key: 'message', label: 'Message' },
          { key: 'type', label: 'Type', renderCell: (row) => row.type.replace('_', ' ') },
          {
            key: 'scheduledFor',
            label: 'Scheduled For',
            renderCell: (row) =>
              new Date(row.scheduledFor).toLocaleString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
                second: '2-digit',
                hour12: true,
              }),
          },
          {
            key: 'status',
            label: 'Status',
            renderCell: (row) => (row.sent ? 'Sent' : 'Pending'),
          },
          {
            key: 'createdAt',
            label: 'Created At',
            renderCell: (row) =>
              new Date(row.createdAt).toLocaleString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
                second: '2-digit',
                hour12: true,
              }),
          },
          {
            key: 'actions',
            label: 'Actions',
            renderCell: (row) =>
              row.sent ? (
                <Button
                  variant="contained"
                  color="error"
                  disabled
                  sx={{
                    opacity: 0.5,
                    cursor: 'not-allowed',
                    '&.Mui-disabled': {
                      pointerEvents: 'auto',
                      cursor: 'not-allowed',
                    },
                  }}
                >
                  Cancel
                </Button>
              ) : (
                <Button
                  variant="contained"
                  color="error"
                  onClick={() => setNotificationToCancel(row._id)}
                >
                  Cancel
                </Button>
              ),
          },
        ]}
        rows={data}
        total={total}
        loading={loading}
        noDataMessage="No notifications found"
        onPaginate={handlePagination}
        rowsPerPage={rowsPerPage}
        page={currentPage}
      />

      <Dialog open={!!notificationToCancel} onClose={() => setNotificationToCancel(null)}>
        <DialogTitle>Cancel Notification</DialogTitle>
        <DialogContent>Are you sure you want to cancel this notification?</DialogContent>
        <DialogActions>
          <Button onClick={() => setNotificationToCancel(null)}>No</Button>
          <Button
            onClick={() => notificationToCancel && handleCancelNotification(notificationToCancel)}
            color="error"
            variant="contained"
          >
            Yes, Cancel
          </Button>
        </DialogActions>
      </Dialog>

      <SendAllNotificationModal
        open={isSendAllModalOpen}
        onClose={() => {
          setIsSendAllModalOpen(false);
          fetchData();
        }}
        batchId=""
        fetchData={fetchData}
      />
    </Container>
  );
}
