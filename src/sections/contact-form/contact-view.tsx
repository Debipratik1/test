'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useConfirm } from 'material-ui-confirm';

import { Box, Button, Grid, Stack } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useHandleError from 'src/hooks/useHandleError';

import { cityService, stateService, countryService, contactService } from 'src/request';

import { Label } from 'src/components/label';
import { useTable } from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import DataTable from 'src/components/table/data-table';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';
import { format } from 'date-fns';
// import StateAddForm from './contact-add-form';
// import EmployeeAddForm from './admin-add-form';

import type { Admin } from './admin';
import { LocalizationProvider } from 'src/locales';
import { DatePicker } from '@mui/x-date-pickers';
import dayjs from 'dayjs';
import { useUser } from 'src/contexts/user-context';



interface AdminRes {
  data: Admin[];
  limit: number;
  total: number;
  skip: number;
}


export function ContactView() {
  const quickAdd = useBoolean();
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const handleError = useHandleError();
  const { enqueueSnackbar } = useSnackbar();
  const confirm = useConfirm();
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);

  const { rowsPerPage, page } = useTable();
  const [editingUser, setEditingUser] = useState<AdminRes | null>(null);
  const [admin, setAdmin] = useState<AdminRes>({
    data: [],
    limit: 0,
    total: 0,
    skip: 0,
  });

  const [state, setState] = useState<any>(null);
  const [country, setCountry] = useState(null);
  const params = useParams();
  const stateId = params?.stateId;

  const { user } = useUser();

console.log(user);
  const loadData = (limit = rowsPerPage, skip = rowsPerPage * page) => {
    setLoading(true);

    const query: any = {
      '$limit': limit,
      '$skip': skip,
      $sort: { createdAt: -1 },
      vendor: user?.vendor?._id
    };

    if (fromDate || toDate) {
      query.createdAt = {};
      if (fromDate) query.createdAt.$gte = fromDate.toISOString();
      if (toDate) {
        const endOfDay = new Date(toDate);
        endOfDay.setHours(23, 59, 59, 999);
        query.createdAt.$lte = endOfDay.toISOString();
      }
    }

    contactService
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
  }, [page, rowsPerPage, fromDate, toDate]);



  const handleDateFilter = (fromDate, toDate) => {
    const formattedFrom = new Date(fromDate).toISOString();
    const formattedTo = new Date(
      new Date(toDate).setHours(23, 59, 59, 999)
    ).toISOString();
  };

  return (
    <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
      <CustomBreadcrumbs
        heading="Contact Forms"
        links={[
          { name: 'Dashboard', href: '/manage/dashboard' },
          { name: 'Contact Forms' }
        ]}
        action={
          <></>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />
      <LocalizationProvider >
        <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
          <Grid container spacing={2}>
            <Grid item md={3}>
              <DatePicker
                label="From Date"
                value={fromDate}
                format='DD/MM/YYYY'
                onChange={(newValue) => setFromDate(newValue)}
                slotProps={{ textField: { fullWidth: true } }}
                maxDate={dayjs()}
              />
            </Grid>
            <Grid item md={3}>
              <DatePicker
                label="To Date"
                format='DD/MM/YYYY'
                value={toDate}
                onChange={(newValue) => setToDate(newValue)}
                slotProps={{ textField: { fullWidth: true } }}
                maxDate={dayjs()}
              />
            </Grid>
          </Grid>

        </Stack>
      </LocalizationProvider>
      <DataTable
        columns={[
          { key: 'slNo', label: 'Sl. No.', width: 80 },
          {
            key: 'name',
            label: 'Name',
          },
          {
            key: 'email',
            label: 'Email',
          },
          {
            key: 'subject',
            label: 'Subject',
          },
          {
            key: 'message',
            label: 'Message',
          },
          {
            key: 'createdAt',
            label: 'Requested Date',
            renderCell: (row) => {
              const formattedDate = format(new Date(row.createdAt), "do MMM yyyy hh:mma");
              return formattedDate;
            },
          }

        ]}
        noDataMessage="No request found"
        rows={admin.data}
        total={admin.total}
        loading={loading}
        onPaginate={(newPage: number, newRowsPerPage: number) => {
          loadData(newRowsPerPage, newPage * newRowsPerPage);
        }}
      />
    </Box>
  );
}
