'use client';
import { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import FormFieldAddForm from "./form-field-add-form";
import { useParams } from "next/navigation";
import { useConfirm } from 'material-ui-confirm';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import { useSnackbar } from 'notistack';
import { useSettingsContext } from 'src/components/settings';
import useHandleError from 'src/hooks/useHandleError';
import { useBoolean } from 'src/hooks/use-boolean';
import { formFieldService } from 'src/request';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';
import { Iconify } from 'src/components/iconify';
import DataTable from 'src/components/table/data-table';
import { Box } from '@mui/material';



export default function FormFieldListView() {
  const { enqueueSnackbar } = useSnackbar();
  const settings = useSettingsContext();
  const handleError = useHandleError();
  const params = useParams();
  const confirm = useConfirm();
  const [editingFormField, setEditingFormField] = useState<FormField | null>(null);
  const { categoryId } = params;

  const quickAdd = useBoolean();

  const [formFieldListData, setFormFieldListData] = useState<FormField[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  console.log(formFieldListData);

  const fieldTypeMapping = {
    FLD_TYPE_TEXT: 'Text',
    FLD_TYPE_NUMBER: 'Number',
    FLD_TYPE_SLUG: 'Slug',
    FLD_TYPE_AVATAR: 'Avatar',
    FLD_TYPE_EMAIL: 'Email',
    FLD_TYPE_PHONE: 'Phone',
    FLD_TYPE_TEXTAREA: 'Long Text',
    FLD_TYPE_PASSWORD: 'Password',
    FLD_TYPE_OPTION: 'Option (Single Select)',
    FLD_TYPE_OPTION_MULTI: 'Option (Multi Select)',
    FLD_TYPE_SWITCH: 'Switch',
    FLD_TYPE_FILE: 'File (Single File)',
    FLD_TYPE_FILE_MULTI: 'File (Multi Files)',
    FLD_TYPE_RICH_TEXT: 'Rich Text Editor',
    FLD_TYPE_DATE: 'Date',
    FLD_TYPE_TIME: 'Time',
    FLD_TYPE_DATE_TIME: 'Date & Time',
  }


  const handleDeleteRow = (id: string) => {
    confirm(
      {
        title: (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <ReportProblemIcon style={{ color: 'red', marginRight: '8px' }} />
            Confirm Deletion
          </div>
        ),
        description:
          'This action is irreversible. Are you sure you want to permanently delete this KYC field?',
        confirmationButtonProps: {
          style: { backgroundColor: 'red', color: 'white' },
          children: 'OK',
        },
      }
    ).then(() => {
      formFieldService.delete(id)
        .then(() => {
          loadData();
          enqueueSnackbar('Deleted successfully', { variant: 'success' });
        })
        .catch((error: any) => {
          handleError()(error);
        });
    });
  };

  const loadData = (limit = 8, skip = 0) => {
    setLoading(true);
    formFieldService.find({
      serviceCategory: categoryId,
      module: 'serviceCategory',
      $limit: limit,
      $skip: skip,
      $sort: 'createdAt: -1'
    })
      .then((res: any) => {
        setFormFieldListData(res);
        setLoading(false);
      })
      .catch((error: any) => {
        handleError()(error);
        setLoading(false);
      });
  };


  useEffect(() => {
    loadData();
  }, []);

  return (
    <>
      <Box sx={{ mt: 3, mx: 5, mb: 15 }}>
        <CustomBreadcrumbs
          heading={`Service Category Form Fields`}
          links={[
            { name: 'Dashboard', href: '/dashboard' },
            { name: 'Service Category', href: '/admin/service-categories' },
            { name: 'Form Fields' },
          ]}
          action={
            <Button
              variant="contained"
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={quickAdd.onTrue}
              color='primary'
            >
              New FormField
            </Button>
          }
          sx={{
            mb: { xs: 3, md: 5 },
          }}
        />
        <DataTable
          columns={[
            { key: 'slNo', label: 'Sl. No.', width: 80 },
            { key: 'key', label: 'Key' },
            { key: 'label', label: 'Label' },
            {
              key: 'type',
              label: 'Type',
              renderCell: (row) => fieldTypeMapping[row?.type] || row?.type,
            },
            { key: 'placeholder', label: 'Placeholder' },
            { key: 'required', label: 'Required', renderCell: (row, key) => row?.[key] ? 'Yes' : 'No' },
          ]}
          rows={formFieldListData?.data || []}
          total={formFieldListData?.total || 0}
          loading={loading}
          onPaginate={(newPage, newRowsPerPage) => {
            loadData(newRowsPerPage, newPage * newRowsPerPage);
          }}
          actions={[
            {
              label: 'Edit',
              icon: <Iconify icon="eva:edit-2-fill" />,
              onClick: (row: FormField) => {
                setEditingFormField(row);
              },
            },
            {
              label: 'Delete',
              icon: <Iconify icon="eva:trash-2-fill" />,
              sx: { color: 'error.main' },
              onClick: (row: FormField) => {
                handleDeleteRow(row._id);
              },
            },
          ]}
        />
      </Box>
      <FormFieldAddForm
        open={quickAdd.value}
        onSubmit={() => {
          loadData();
        }}
        onClose={quickAdd.onFalse}
        serviceCategory={categoryId}
      />
      <FormFieldAddForm
        data={editingFormField || undefined}
        open={!!editingFormField}
        serviceCategory={categoryId}
        onSubmit={() => {
          loadData();
        }}
        onClose={() => {
          setEditingFormField(null);
        }}
      />
    </>
  );
}
