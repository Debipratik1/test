'use client';

import { useState, useEffect } from 'react';
import { enqueueSnackbar } from 'notistack';

import Container from '@mui/material/Container';
import { Stack , Button, Dialog, DialogTitle, DialogActions, DialogContent } from '@mui/material';

import { queryFormService, queryFormExportService } from 'src/request';

import { Iconify } from 'src/components/iconify';
import DataTable from 'src/components/table/data-table';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';

// ----------------------------------------------------------------------
type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

const ConfirmDialog = ({ open, onClose, onConfirm }: ConfirmDialogProps) => (
  <Dialog open={open} onClose={onClose}>
    <DialogTitle>Download Confirmation</DialogTitle>
    <DialogContent>Are you sure you want to download the query form data as CSV?</DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Cancel</Button>
      <Button onClick={onConfirm} variant="contained" color="secondary">
        Download
      </Button>
    </DialogActions>
  </Dialog>
);

export function QueryForm() {
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [loading, setLoading] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);

  const loadQueryForm = async () => {
    setLoading(true);

    try {
      const query = {
        $limit: rowsPerPage,
        $skip: currentPage * rowsPerPage,
        $sort: { createdAt: -1 },
      };

      const response = await queryFormService.find({ ...query });
      setData(response.data);
      setTotal(response.total);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  const handleExportCSV = async () => {
    try {
      const response = await queryFormExportService.find();

      const blob = new Blob([response], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `query-form-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setOpenConfirm(false);

      enqueueSnackbar('Query Form CSV downloaded successfully', {
        variant: 'success',
      });
    } catch (error) {
      handleError()(error);
    }
  };

  useEffect(() => {
    loadQueryForm();
  }, [currentPage, rowsPerPage]);

  return (
    <Container sx={{ mt: 3, mb: 15 }}>
      <CustomBreadcrumbs
        heading="Query Form"
        links={[{ name: 'Dashboard', href: '/dashboard' }, { name: 'Query Form' }]}
        sx={{
          mb: { xs: 3, md: 5 },
        }}
      />
      <DataTable
        toolbar={
          <Stack
            spacing={2}
            direction="row"
            alignItems="center"
            sx={{
              p: 2.5,
              pr: { xs: 2.5, md: 1 },
            }}
          >
            <Stack
              spacing={2}
              width="100%"
              flexDirection="row"
              justifyContent="flex-end"
              alignItems="center"
            >
              <Button
                variant="contained"
                color="secondary"
                startIcon={<Iconify icon="eva:download-outline" />}
                onClick={() => setOpenConfirm(true)}
              >
                Export CSV
              </Button>
              <ConfirmDialog
                open={openConfirm}
                onClose={() => setOpenConfirm(false)}
                onConfirm={handleExportCSV}
              />
            </Stack>
          </Stack>
        }
        columns={[
          { key: 'slNo', label: 'Sl. No.', width: 80 },
          { key: 'questionText', label: 'Question', width: 120 },
          { key: 'participantName', label: 'Participants Name', width: 120 },
          { key: 'location', label: 'Location', width: 120 },
          {
            key: 'createdAt',
            label: 'Created At',
            width: 120,
            renderCell: (row: any) => new Date(row.createdAt).toLocaleString(),
          },
        ]}
        rows={data}
        total={total}
        loading={loading}
        noDataMessage="No Query found"
        onPaginate={(page: number, perPage: number) => {
          setCurrentPage(page);
          setRowsPerPage(perPage);
        }}
      />
    </Container>
  );
}
