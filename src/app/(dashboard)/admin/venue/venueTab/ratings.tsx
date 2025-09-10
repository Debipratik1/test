import {
  Box,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  TablePagination,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useUser } from 'src/contexts/user-context';
import { ratingServices } from 'src/request';
import { Star, StarBorder } from '@mui/icons-material';

type AboutTabProps = {
  venue: any;
};

export default function AdminRatingsTab({ venue }: AboutTabProps) {
  const [loading, setLoading] = useState<boolean>(true);
  const [ratings, setRatings] = useState<any[]>([]);
  const { user } = useUser();
  const [page, setPage] = useState(0);
  const rowsPerPage = 20;
  const [hasMore, setHasMore] = useState(true);

  if (!venue) return null;

  const loadRatings = () => {
    setLoading(true);

    const query: any = {
      $limit: rowsPerPage,
      $skip: page * rowsPerPage,
      $sort: { createdAt: -1 },
      venue: venue?._id,
      $populate: 'ratedBy',
    };

    ratingServices
      .find(query)
      .then((res) => {
        const data = res?.data || [];
        setRatings(data);
        setHasMore(data.length === rowsPerPage); 
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadRatings();
  }, [page]);

  const handleChangePage = (_: any, newPage: number) => {
    setPage(newPage);
  };

  return (
    <Box>
      {loading ? (
        <CircularProgress />
      ) : ratings.length === 0 ? (
        <Typography>No ratings yet.</Typography>
      ) : (
        <List>
          {ratings.map((rating) => (
            <ListItem key={rating._id} alignItems="flex-start" divider>
              <ListItemText
                primary={
                  <Box display="flex" alignItems="center">
                    {[...Array(5)].map((_, index) =>
                      index < rating.rating ? (
                        <Star key={index} sx={{ color: 'gold' }} fontSize="small" />
                      ) : (
                        <StarBorder key={index} sx={{ color: 'gold' }} fontSize="small" />
                      )
                    )}
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                      ({rating.rating})
                    </Typography>
                  </Box>
                }
                secondary={
                  <>
                    <Typography variant="body2" color="text.secondary">
                      {rating.comment}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {[
                        rating?.ratedBy?.firstName,
                        rating?.ratedBy?.middleName,
                        rating?.ratedBy?.lastName,
                      ]
                        .filter(Boolean)
                        .join(' ') || ''}
                    </Typography>
                    <Typography variant="caption" color="text.disabled">
                      {new Date(rating.createdAt).toLocaleString()}
                    </Typography>
                  </>
                }
              />
            </ListItem>
          ))}
        </List>
      )}

      <TablePagination
        component="div"
        count={(page + 1) * rowsPerPage + (hasMore ? 1 : 0)} 
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[rowsPerPage]}
        labelDisplayedRows={({ from, to }) => `${from}-${to}`}
        nextIconButtonProps={{
          disabled: !hasMore,
        }}
        backIconButtonProps={{
          disabled: page === 0,
        }}
      />
    </Box>
  );
}
