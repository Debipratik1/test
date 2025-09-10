'use client';

import { format } from 'date-fns';
import { useState, useEffect } from 'react';
import { enqueueSnackbar } from 'notistack';
import { useConfirm } from 'material-ui-confirm';

import {
  Menu,
  Chip,
  Stack,
  Button,
  Dialog,
  MenuItem,
  Container,
  TextField,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
} from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useHandleError from 'src/hooks/useHandleError';
import { useSetState } from 'src/hooks/use-set-state';

import { supportTicketService } from 'src/request';
import { useUser } from 'src/contexts/user-context';

import { Iconify } from 'src/components/iconify';
import DataTable from 'src/components/table/data-table';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';

interface ISupportTicket {
  _id: string;
  subject: string;
  type: string;
  description: string;
  status: string;
  createdBy: {
    _id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface SupportTicketResponse {
  total: number;
  $limit: number;
  $skip: number;
  data: ISupportTicket[];
}

enum UserRole {
  ADMIN = 16383,
  SUPER_ADMIN = 32767,
  EVENT_MANAGER = 4095,
}

type UserHookResponseType = {
  user: { data: { role: number } };
};

const TICKET_STATUS = {
  requested: { label: 'Requested', color: 'warning' },
  'in-progress': { label: 'In Progress', color: 'info' },
  resolved: { label: 'Resolved', color: 'success' },
} as const;

const TICKET_STATUS_OPTIONS = [
  { value: 'requested', label: 'Requested' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
] as const;

const getStatusChip = (status: string) => (
  <Chip
    label={TICKET_STATUS[status as keyof typeof TICKET_STATUS]?.label || status}
    color={TICKET_STATUS[status as keyof typeof TICKET_STATUS]?.color || 'default'}
    size="small"
  />
);

export default function SupportTicket() {
  const { user } = useUser() as unknown as UserHookResponseType;
  const quickAdd = useBoolean();
  const confirm = useConfirm();
  const handleError = useHandleError();

  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [total, setTotal] = useState(0);
  const [tickets, setTickets] = useState<ISupportTicket[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Filter menu states
  const [statusAnchorEl, setStatusAnchorEl] = useState<null | HTMLElement>(null);
  const [typeAnchorEl, setTypeAnchorEl] = useState<null | HTMLElement>(null);
  const statusMenuOpen = Boolean(statusAnchorEl);
  const typeMenuOpen = Boolean(typeAnchorEl);

  const filters = useSetState({
    status: undefined as string | undefined,
    type: undefined as string | undefined,
  });

  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<ISupportTicket | null>(null);
  const [selectedStatus, setSelectedStatus] = useState('');

  const loadSupportTickets = async () => {
    setLoading(true);
    const sanitizedSearchQuery = searchQuery.trim();
    try {
      const query: any = {
        $limit: rowsPerPage,
        $skip: currentPage * rowsPerPage,
        $sort: { createdAt: -1 },
        // $populate: ['createdBy'],
      };

      if (filters.state.status) {
        query.status = filters.state.status;
      }

      if (filters.state.type) {
        query.type = filters.state.type;
      }

      if (sanitizedSearchQuery) {
        query.$or = [
          { subject: { $regex: sanitizedSearchQuery, $options: 'i' } },
          { description: { $regex: sanitizedSearchQuery, $options: 'i' } },
          { name: { $regex: sanitizedSearchQuery, $options: 'i' } },
          { email : { $regex: sanitizedSearchQuery, $options: 'i' } },
          { type : { $regex: sanitizedSearchQuery, $options: 'i' } },
          { phone : { $regex: sanitizedSearchQuery, $options: 'i' } },


        ];
      }

      const response = (await supportTicketService.find(query)) as unknown as SupportTicketResponse;
      setTickets(response.data);
      setTotal(response.total);
    } catch (error) {
      handleError()(error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (ticket: ISupportTicket) => {
    try {
      await confirm({
        title: 'Update Ticket Status',
        description: `Are you sure you want to update the status of this ticket?`,
        confirmationText: 'Update',
        cancellationText: 'Cancel',
      });

      const statusFlow = {
        requested: 'in-progress',
        'in-progress': 'closed',
        closed: 'requested',
      };

      const newStatus = statusFlow[ticket.status as keyof typeof statusFlow];
      await supportTicketService.patch(ticket._id, { status: newStatus });
      await loadSupportTickets();
    } catch (error) {
      if (error instanceof Error) {
        handleError()(error);
      }
    }
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
    setCurrentPage(0);
  };

  // Filter handlers
  const handleStatusMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setStatusAnchorEl(event.currentTarget);
  };

  const handleTypeMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setTypeAnchorEl(event.currentTarget);
  };

  const handleStatusMenuClose = () => {
    setStatusAnchorEl(null);
  };

  const handleTypeMenuClose = () => {
    setTypeAnchorEl(null);
  };

  const handleStatusFilter = (status: string | undefined) => {
    filters.setState({ status });
    handleStatusMenuClose();
  };

  const handleTypeFilter = (type: string | undefined) => {
    filters.setState({ type });
    handleTypeMenuClose();
  };

  const handleStatusDialogOpen = (ticket: ISupportTicket) => {
    setSelectedTicket(ticket);
    setSelectedStatus(ticket.status);
    setStatusDialogOpen(true);
  };

  const handleStatusChange = async () => {
    try {
      if (!selectedTicket) return;

      await supportTicketService.patch(selectedTicket._id, {
        status: selectedStatus,
      });
      enqueueSnackbar('Ticket status updated successfully', { variant: 'success' });
      setStatusDialogOpen(false);
      await loadSupportTickets();
    } catch (error) {
      handleError()(error);
    }
  };

  useEffect(() => {
    loadSupportTickets();
  }, [currentPage, rowsPerPage, searchQuery, filters.state.status]);

  const renderFilters = (
    <Stack direction="row" spacing={1}>
      <Button
        onClick={handleStatusMenuClick}
        startIcon={<Iconify icon="ic:round-filter-list" />}
        color={filters.state.status ? 'primary' : 'inherit'}
      >
        Filter
      </Button>
      <Menu anchorEl={statusAnchorEl} open={statusMenuOpen} onClose={handleStatusMenuClose}>
        <MenuItem onClick={() => handleStatusFilter(undefined)}>All</MenuItem>
        {Object.entries(TICKET_STATUS).map(([value, { label }]) => (
          <MenuItem key={value} onClick={() => handleStatusFilter(value)}>
            {label}
          </MenuItem>
        ))}
      </Menu>
    </Stack>
  );

  return (
    <Container sx={{ mt: 3, mb: 15 }}>
      <CustomBreadcrumbs
        heading="Support Tickets"
        links={[{ name: 'Dashboard', href: '/dashboard' }, { name: 'Support Tickets' }]}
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
              flexDirection: { xs: 'column', sm: 'row' },
            }}
          >
            <Stack
              spacing={3}
              width="100%"
              flexDirection={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems="center"
            >
              <TextField
                type="text"
                fullWidth
                placeholder="Search..."
                value={searchQuery}
                onChange={handleSearch}
                sx={{ minWidth: 300, width: 350 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:search-fill" />
                    </InputAdornment>
                  ),
                }}
              />
              <Stack
                direction="row"
                justifyContent={{ xs: 'space-between', sm: 'flex-end' }}
                spacing={2}
                width="100%"
                mt={{ xs: 2, sm: 0 }}
              >
                {renderFilters}
              </Stack>
            </Stack>
          </Stack>
        }
        columns={[
          { key: 'slNo', label: 'Sl. No.', width: 80 },
          {
            key: 'subject',
            label: 'Subject',
            renderCell: (row: ISupportTicket) => row.subject,
          },
          {
            key: 'type',
            label: 'Type',
            renderCell: (row: ISupportTicket) => row.type,
          },
          {
            key: 'description',
            label: 'Description',
            renderCell: (row: ISupportTicket) => row.description,
          },
          {
            key: 'name',
            label: "Name",
          },
          {
            key: 'email',
            label: "Email",
          },
          {
            key: 'phone',
            label: "Phone",
          },
          {
            key: 'status',
            label: 'Status',
            renderCell: (row: ISupportTicket) => getStatusChip(row.status),
          },
          {
            key: 'Created At',
            renderCell: (row: ISupportTicket) => format(new Date(row.createdAt), 'yyyy-MM-dd hh:mm a'),
            label: 'Created On',
            width: 200,
          },
        ]}
        rows={tickets}
        total={total}
        loading={loading}
        actions={
          [UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.EVENT_MANAGER].includes(user?.role)
            ? [
                {
                  label: 'Update Status',
                  icon: <Iconify icon="mdi:update" />,
                  onClick: (ticket: ISupportTicket) => handleStatusDialogOpen(ticket),
                },
              ]
            : []
        }
        noDataMessage="No Support Tickets found"
        onPaginate={(page: number, perPage: number) => {
          setCurrentPage(page);
          setRowsPerPage(perPage);
        }}
      />

      <Dialog open={statusDialogOpen} onClose={() => setStatusDialogOpen(false)}>
        <DialogTitle>Update Ticket Status</DialogTitle>
        <DialogContent sx={{ width: 400, pt: 2 }}>
          <TextField
            select
            fullWidth
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            {TICKET_STATUS_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialogOpen(false)}>Cancel</Button>
          <Button color="secondary" variant="contained" onClick={handleStatusChange}>
            Update
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
