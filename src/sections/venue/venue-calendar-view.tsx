'use client';

import { useEffect, useState } from 'react';
import Calendar from '@fullcalendar/react';
import listPlugin from '@fullcalendar/list';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import timelinePlugin from '@fullcalendar/timeline';
import interactionPlugin from '@fullcalendar/interaction';

import {
  Box,
  Stack,
  Typography,
  Card,
  Button,
  Dialog,
  DialogTitle,
  useTheme,
} from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import { useSetState } from 'src/hooks/use-set-state';
import useHandleError from 'src/hooks/useHandleError';

import { fDate, fIsAfter, fIsBetween } from 'src/utils/format-time';
import { Iconify } from 'src/components/iconify';
import { subMilliseconds } from 'date-fns';
import { CALENDAR_COLOR_OPTIONS } from 'src/_mock/_calendar';
import { updateEvent, useGetEvents } from 'src/actions/calendar';

import { useCalendar } from '../calendars/hooks/use-calendar';
import { useEvent } from '../calendars/hooks/use-event';

import { CalendarFiltersResult } from '../calendars/calendar-filters-result';
import { StyledCalendar } from '../calendars/styles';
import { CalendarToolbar } from '../calendars/calendar-toolbar';
import { CalendarForm } from '../calendars/calendar-form';
import { CalendarFilters } from '../calendars/calendar-filters';
import DateBlockAddForm from './date-block-form';
import { format } from 'date-fns';

import type { ICalendarEvent, ICalendarFilters } from 'src/types/calendar';
import { useSnackbar } from 'notistack';
import { useUser } from 'src/contexts/user-context';
import { UserRole } from 'src/constants/UserRole';

type VenueCalendarProps = {
  venue: string;
};

export function VenueCalendar({ venue, fetchData }: VenueCalendarProps) {
  const theme = useTheme();
  const handleError = useHandleError();

  const openFilters = useBoolean();
  const quickAdd = useBoolean();

  const filters = useSetState<ICalendarFilters>({
    colors: [],
    startDate: null,
    endDate: null,
  });

  const { user } = useUser();
  const dateError = fIsAfter(filters.state.startDate, filters.state.endDate);

  const {
    calendarRef,
    view,
    date,
    onDatePrev,
    onDateNext,
    onDateToday,
    onDropEvent,
    onChangeView,
    onSelectRange,
    onClickEvent,
    onResizeEvent,
    onInitialView,
    openForm,
    onOpenForm,
    onCloseForm,
    selectEventId,
    selectedRange,
    onClickEventInFilters,
  } = useCalendar();

  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);

  const { events = [], eventsLoading, inDelete, refetch } = useGetEvents({
    venueId: venue,
    start: startDate || undefined,
    end: endDate || undefined,
  });

  const currentEvent = useEvent(events, selectEventId, selectedRange, openForm);
  const { enqueueSnackbar } = useSnackbar();


  useEffect(() => {
    onInitialView();
  }, [onInitialView]);

  const dataFiltered = applyFilter({
    inputData: events,
    filters: filters.state,
    dateError,
  });

  const canReset =
    filters.state.colors.length > 0 ||
    (!!filters.state.startDate && !!filters.state.endDate);

  const renderResults = (
    <CalendarFiltersResult
      filters={filters}
      totalResults={dataFiltered.length}
      sx={{ mb: { xs: 3, md: 5 } }}
    />
  );

  const flexProps = { flex: '1 1 auto', display: 'flex', flexDirection: 'column' };

  return (
    <Box sx={{ pt: 3 }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: { xs: 3, md: 5 } }}
      >
        <Typography>Check availability and block your preferred dates</Typography>
        {user?.role !== UserRole.SK_ADMIN && user?.role !== UserRole.SK_EMPLOYEE && (
          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={quickAdd.onTrue}
            color="primary"
          >
            Block Date
          </Button>
        )}

      </Stack>

      {canReset && renderResults}

      <Card sx={{ ...flexProps, minHeight: '80vh' }}>
        <StyledCalendar sx={{ ...flexProps, '.fc.fc-media-screen': { flex: '1 1 auto' } }}>
          <CalendarToolbar
            date={fDate(date)}
            view={view}
            canReset={canReset}
            loading={eventsLoading}
            onNextDate={onDateNext}
            onPrevDate={onDatePrev}
            onToday={onDateToday}
            onChangeView={onChangeView}
            onOpenFilters={openFilters.onTrue}
          />

          <Calendar
            weekends
            editable
            droppable
            selectable
            rerenderDelay={10}
            allDayMaintainDuration
            eventResizableFromStart
            ref={calendarRef}
            initialDate={date}
            initialView={view}
            dayMaxEventRows={3}
            eventDisplay="block"
            events={dataFiltered}
            headerToolbar={false}
            eventClick={(arg) => {
              const type = arg.event.extendedProps?.type;
              if (type === 'block') {
                onClickEvent(arg);
              } else {
                enqueueSnackbar('Bookings cannot be edited', { variant: 'info' });
              }
            }}

            datesSet={(arg) => {
              const startISO = arg.start.toISOString();
              const endInclusive = subMilliseconds(arg.end, 1).toISOString();
              setStartDate(startISO);
              setEndDate(endInclusive);
            }}
            eventContent={(arg) => {
              const start = arg.event.start ? format(arg.event.start, 'hh:mm a') : '';
              const title = arg.event.title;
              return (
                <div
                  title={title}
                  style={{
                    backgroundColor: arg.event.backgroundColor || '#1976d2',
                    color: 'white',
                    borderRadius: '4px',
                    padding: '2px 4px',
                    fontSize: '12px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    cursor: 'pointer',
                  }}
                >
                  {start} - {title}
                </div>
              );
            }}
            eventDrop={(arg) => onDropEvent(arg, updateEvent)}
            eventResize={(arg) => onResizeEvent(arg, updateEvent)}
            plugins={[
              listPlugin,
              dayGridPlugin,
              timelinePlugin,
              timeGridPlugin,
              interactionPlugin,
            ]}
            aspectRatio={3}
          />
        </StyledCalendar>
      </Card>

      <Dialog
        fullWidth
        maxWidth="xs"
        open={openForm}
        onClose={onCloseForm}
        transitionDuration={{
          enter: theme.transitions.duration.shortest,
          exit: theme.transitions.duration.shortest - 80,
        }}
        PaperProps={{
          sx: {
            display: 'flex',
            overflow: 'hidden',
            flexDirection: 'column',
            '& form': {
              minHeight: 0,
              display: 'flex',
              flex: '1 1 auto',
              flexDirection: 'column',
            },
          },
        }}
      >
        <DialogTitle sx={{ minHeight: 76 }}>
          {openForm && <>{currentEvent?.id ? 'Edit' : 'Block'} Date</>}
        </DialogTitle>

        <CalendarForm
          currentEvent={currentEvent}
          colorOptions={CALENDAR_COLOR_OPTIONS}
          onClose={onCloseForm}
          onDeleteEvent={inDelete}
          fetchData={refetch}
        />
      </Dialog>

      <CalendarFilters
        events={events}
        filters={filters}
        canReset={canReset}
        dateError={dateError}
        open={openFilters.value}
        onClose={openFilters.onFalse}
        onClickEvent={onClickEventInFilters}
        colorOptions={CALENDAR_COLOR_OPTIONS}
      />

      <DateBlockAddForm
        open={quickAdd.value}
        onSubmit={() => {
          setStartDate(startDate);
          setEndDate(endDate);
        }}
        onClose={quickAdd.onFalse}
        venueId={venue}
        fetchData={refetch}
      />
    </Box>
  );
}

// ----------------------------------------------------------------------

type ApplyFilterProps = {
  dateError: boolean;
  filters: ICalendarFilters;
  inputData: ICalendarEvent[];
};

function applyFilter({ inputData, filters, dateError }: ApplyFilterProps): ICalendarEvent[] {
  const { colors, startDate, endDate } = filters;

  let filtered = [...inputData];

  if (colors.length > 0) {
    filtered = filtered.filter((event) => colors.includes(event.color || ''));
  }

  if (!dateError && startDate && endDate) {
    filtered = filtered.filter((event) => fIsBetween(event.start, startDate, endDate));
  }

  return filtered;
}
