'use client';

import { useState, useEffect } from 'react';
import { useConfirm } from 'material-ui-confirm';
import { Box, Button,Typography } from '@mui/material';
import { useBoolean } from 'src/hooks/use-boolean';
import useHandleError from 'src/hooks/useHandleError';
import { faqService } from 'src/request';
import { useTable } from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import DataTable from 'src/components/table/data-table';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';
import { format } from 'date-fns';
import type { Admin } from './admin';
import FAQAddForm from './faq-add-form';
import { Tooltip } from '@mui/material';
import { useUser } from 'src/contexts/user-context';



interface AdminRes {
  data: Admin[];
  limit: number;
  total: number;
  skip: number;
}


export function FaqView() {
  const quickAdd = useBoolean();
  const [loading, setLoading] = useState<boolean>(true);
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();
  const confirm = useConfirm();
  const { rowsPerPage, page } = useTable();
  const [editingUser, setEditingUser] = useState<AdminRes | null>(null);

const {user} = useUser();

  const [admin, setAdmin] = useState<AdminRes>({
    data: [],
    limit: 0,
    total: 0,
    skip: 0,
  });

  const loadData = (limit = rowsPerPage, skip = rowsPerPage * page) => {
    setLoading(true);
    const query: any = {
      '$limit': limit,
      '$skip': skip,
      $sort: { createdAt: -1 },
      vendor: user?.vendor?._id
    };
    faqService
      .find(query)
      .then((res) => {
        setAdmin(res);
        setLoading(false);
      })
      .catch((error) => {
        handleError()(error);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, [page, rowsPerPage]);

  const handleDeleteClick = async (row: any) => {
    try {
      await confirm({
        title: 'Confirm Deletion',
        description: `Are you sure you want to delete this faq ?`,
        confirmationText: 'Delete',
        confirmationButtonProps: {
          style: { backgroundColor: 'red', color: 'white' },
        },
        cancellationText: 'Cancel',
      });

      await faqService.delete(row?._id);
      enqueueSnackbar('FAQ deleted successfully', { variant: 'success' });
      loadData();
    } catch (error) {
      if (error) handleError()(error);
    }
  };

  return (
    <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
      <CustomBreadcrumbs
        heading="FAQ"
        links={[
          { name: 'Dashboard', href: '/manage/dashboard' },
          { name: 'FAQ' }
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            color="primary"
            onClick={quickAdd.onTrue}
          >
            Add FAQ
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />
      <DataTable
        columns={[
          { key: 'slNo', label: 'Sl. No.', width: 80 },
          {
            key: 'question',
            label: 'Question',
            renderCell: (row) => (
              <Tooltip title={row.question || ''}>
                <Typography fontSize={'14px'} noWrap sx={{ maxWidth: 300 }}>
                  {row.question || 'N/A'}
                </Typography>
              </Tooltip>
            ),
          },
          {
            key: 'answer',
            label: 'Answer',
            renderCell: (row) => (
              <Tooltip title={row.answer || ''}>
                <Typography fontSize={'14px'} noWrap sx={{ maxWidth: 300 }}>
                  {row.answer || 'N/A'}
                </Typography>
              </Tooltip>
            ),
          },

          {
            key: 'createdAt',
            label: 'Created At',
            renderCell: (row) => {
              const formattedDate = format(new Date(row.createdAt), "do MMM yyyy hh:mma");
              return formattedDate;
            },
          }

        ]}

        actions={row => ([
          {
            label: 'Edit',
            icon: <Iconify icon="eva:edit-2-fill" />,
            onClick: () => setEditingUser(row),
          },
          {
            label: 'Delete',
            icon: <Iconify icon="mdi:bin" />,
            sx: { color: 'red' },
            onClick: () => handleDeleteClick(row),
          },
        ].filter(Boolean))}
        noDataMessage="No FAQ added yet"
        rows={admin.data}
        total={admin.total}
        loading={loading}
        onPaginate={(newPage: number, newRowsPerPage: number) => {
          loadData(newRowsPerPage, newPage * newRowsPerPage);
        }}
      />
      <FAQAddForm
        open={quickAdd.value}
        onSubmit={() => {
          loadData(admin.limit, admin.skip);
        }}
        onClose={quickAdd.onFalse}
      />
      <FAQAddForm
        data={editingUser || undefined}
        open={!!editingUser}
        onSubmit={() => {
          loadData(admin.limit, admin.skip);
        }}
        onClose={() => {
          setEditingUser(null);
        }}
      />
    </Box>
  );
}
