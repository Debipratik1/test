'use client';

import {useState, useEffect} from 'react';
import {useConfirm} from 'material-ui-confirm';

import {Container} from '@mui/material';
import {useTheme} from '@mui/material/styles';

import {paths} from 'src/routes/paths';

import {Label} from 'src/components/label';
import {Iconify} from 'src/components/iconify';
import DataTable from 'src/components/table/data-table';
import {CustomBreadcrumbs} from 'src/components/custom-breadcrumbs';

import {ComponentHero} from '../../component-hero';

// Sample designation data (this would be fetched from an API in a real scenario)
const apiResponseData = [
  {
    "_id": "67209e22fb61be001c478f58",
    "deleted": false,
    "name": "Ankit Swain",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:42.237Z",
    "updatedAt": "2024-10-29T08:34:42.237Z",
    "status": "Active",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f52",
    "deleted": false,
    "name": "Prayag Mishra",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:39.000Z",
    "updatedAt": "2024-10-29T08:34:39.000Z",
    "__v": 0,
    "status": "Inactive",
  },
  {
    "_id": "67209e1cfb61be001c478f4c",
    "deleted": false,
    "name": "Rebeca Joshep",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedBy": "6685758cb0bf5d120613cda5",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "__v": 0
  },
  {
    "_id": "67209e1dfb61be001c478f4f",
    "deleted": false,
    "name": "John Doe",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Active",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f50",
    "deleted": false,
    "name": "Jane Smith",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Inactive",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f51",
    "deleted": false,
    "name": "Emily Johnson",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Active",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f52",
    "deleted": false,
    "name": "Michael Brown",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Inactive",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f53",
    "deleted": false,
    "name": "Chris Lee",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Active",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f54",
    "deleted": false,
    "name": "Katie Wilson",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Inactive",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f55",
    "deleted": false,
    "name": "David Taylor",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Active",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f56",
    "deleted": false,
    "name": "Sophia Clark",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Inactive",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f57",
    "deleted": false,
    "name": "Daniel Harris",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Active",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f58",
    "deleted": false,
    "name": "Olivia Lewis",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Inactive",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f59",
    "deleted": false,
    "name": "Ethan Hall",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Active",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f5a",
    "deleted": false,
    "name": "Mia Robinson",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Inactive",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f5b",
    "deleted": false,
    "name": "Ava Wright",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Active",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f5c",
    "deleted": false,
    "name": "Liam Young",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Inactive",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f5d",
    "deleted": false,
    "name": "Noah King",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Active",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f5e",
    "deleted": false,
    "name": "Isabella Scott",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Inactive",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f5f",
    "deleted": false,
    "name": "Sophia Gonzalez",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Active",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f60",
    "deleted": false,
    "name": "James Martinez",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Inactive",
    "__v": 0
  },
  {
    "_id": "67209e1ffb61be001c478f61",
    "deleted": false,
    "name": "Charlotte Hernandez",
    "createdBy": "6685758cb0bf5d120613cda5",
    "companyId": "67168a839a5452001cbb430e",
    "createdAt": "2024-10-29T08:34:36.233Z",
    "updatedAt": "2024-10-29T08:34:36.233Z",
    "status": "Active",
    "__v": 0
  }
];


const designationListData = {
  data: apiResponseData,
  total: apiResponseData.length,
};


const loading = false;

// ----------------------------------------------------------------------

export function DataTableView() {
  const theme = useTheme();
  const confirm = useConfirm();

// We will use useTable with real data//
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [data, setData] = useState(designationListData.data);


  const loadData = (rowsPerPage, offset) => {
    const paginatedData = designationListData.data.slice(offset, offset + rowsPerPage);
    setData(paginatedData);
  };


  useEffect(() => {
    loadData(rowsPerPage, currentPage * rowsPerPage);
  }, [currentPage, rowsPerPage]);

  const handleDeleteClick = (item) => {
    confirm({
      title: 'Confirm Deletion',
      description: `Are you sure you want to delete ${item.name}? This action will delete all data associated with this item and it cannot be retrieved.`,
      confirmationText: 'Delete',
      cancellationText: 'Cancel',
    }).then(() => handleDeleteConfirm(item));
  };

  const handleDeleteConfirm = (item) => {
    console.log('Deleted', item);
  };

  return (
    <>
      <ComponentHero>
        <CustomBreadcrumbs
          heading="Data Table"
          links={[{name: 'Components', href: paths.components}, {name: 'Data Table'}]}
        />
      </ComponentHero>

      <Container sx={{py: 5}}>
        <DataTable
          columns={[
            {key: 'slNo', label: 'Sl. No.', width: 80},
            {key: 'name', label: 'Name'},
            {
              key: 'status',
              label: 'Status',
              renderCell: (row) => (
                <Label variant="soft" color={row.status ? 'error' : 'success'}>
                  {row.status ? 'Inactive' : 'Active'}
                </Label>
              ),
            },
          ]}
          rows={data}
          total={designationListData.total}
          loading={loading}
          actions={[
            {
              label: 'Edit',
              icon: <Iconify icon="eva:edit-2-fill"/>,
              onClick: (row) => console.log('Edit', row),
            },
            {
              label: 'Delete',
              icon: <Iconify icon="eva:trash-2-fill"/>,
              sx: {color: 'error.main'},
              onClick: (row) => handleDeleteClick(row),
            },
          ]}
          noDataMessage="No Designation found"
          onPaginate={(page: number, rowsPerPage: number) => {
            loadData(rowsPerPage, page * rowsPerPage);
            setCurrentPage(page);
            setRowsPerPage(rowsPerPage);
          }}
        />
      </Container>
    </>
  );
}
