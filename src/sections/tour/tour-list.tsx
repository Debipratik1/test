import type { ITourItem } from 'src/types/tour';

import React, { useState, useCallback } from 'react';

import Box from '@mui/material/Box';

import { useRouter } from 'src/routes/hooks';

import { TourItem } from './tour-item';

// ----------------------------------------------------------------------

type Props = {
  tours: ITourItem[];
};

export function TourList({ tours }: Props) {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 30; // Change this to the number of items you want per page

  const handleView = useCallback((id: string) => {
    router.push(`/batch/${id}`);
  }, [router]);

  const handleEdit = useCallback((id: string) => {
    router.push(`/batch/${id}/edit`);
  }, [router]);

  const handleDelete = useCallback((id: string) => {
    // eslint-disable-next-line no-alert
    alert(`Delete: ${id}`);

  }, []);

  // Calculate the current items to display
  const indexOfLastTour = currentPage * itemsPerPage;
  const indexOfFirstTour = indexOfLastTour - itemsPerPage;
  const currentTours = tours.slice(indexOfFirstTour, indexOfLastTour);

  // Calculate total pages
  const totalPages = Math.ceil(tours.length / itemsPerPage);

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setCurrentPage(value);
  };

  return (
    <>
      <Box
        gap={3}
        display="grid"
        gridTemplateColumns={{ xs: 'repeat(1, 1fr)', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }}
      >
        {currentTours.map((tour) => (
          <TourItem
            key={tour._id}
            tour={tour}
            onView={() => handleView(tour._id)}
            onEdit={() => handleEdit(tour._id)}
            onDelete={() => handleDelete(tour._id)}
          />

        ))}
      </Box>

      {/* {totalPages > 1 && (
        <Pagination
          count={totalPages}
          page={currentPage}
          onChange={handlePageChange}
          sx={{
            mt: { xs: 5, md: 8 },
            [`& .${paginationClasses.ul}`]: { justifyContent: 'center' },
          }}
        />
      )} */}
    </>
  );
}
