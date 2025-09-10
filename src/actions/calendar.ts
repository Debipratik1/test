import { useCallback, useEffect, useState } from 'react';
import { venueCalendarService } from 'src/request';
import type { ICalendarEvent } from 'src/types/calendar';
import useHandleError from 'src/hooks/useHandleError';

type UseGetEventsProps = {
  venueId: string;
  start?: string;
  end?: string;
};

const EVENT_TYPE_MAP = {
  booking: {
    color: '#2196F3',
    textColor: '#fff',
  },
  block: {
    color: '#FF5252',
    textColor: '#fff',
  },
};

export function useGetEvents({ venueId, start, end }: UseGetEventsProps) {
  const [events, setEvents] = useState<ICalendarEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const handleError = useHandleError();

  const fetchData = useCallback(async () => {
    if (!venueId || !start || !end) return;

    setLoading(true);
    try {
      const res = await venueCalendarService.find({ venue: venueId?._id, start, end });

      const blockEvents = res.blocks.map((block) => {
        const cfg = EVENT_TYPE_MAP.block;
        return {
          id: block._id,
          title: `${block.reason || 'Blocked'}`,
          start: block.start,
          end: block.end,
          extendedProps: {
      type: 'block',
      reason: block.reason || '',
    },
          backgroundColor: cfg.color,
          textColor: cfg.textColor,
        };
      });

      const bookingEvents = res.bookings.map((booking) => {
        const cfg = EVENT_TYPE_MAP.booking;
        return {
          id: booking._id,
          title: `${booking.title || 'Booking'}`,
          start: booking.start,
          end: booking.end,
          extendedProps: { type: 'booking' },
          backgroundColor: cfg.color,
          textColor: cfg.textColor,
        };
      });

      setEvents([...blockEvents, ...bookingEvents]);
    } catch (err) {
      handleError()(err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [venueId, start, end]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const inDelete = useCallback((id: string) => {
    setEvents((prev) => prev.filter((event) => event.id !== id));
  }, []);

  return {
    events,
    eventsLoading: loading,
    eventsError: error,
    eventsEmpty: !loading && events.length === 0,
    inDelete,
    refetch: fetchData,
  };
}
