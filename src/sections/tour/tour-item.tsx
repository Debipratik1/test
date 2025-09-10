import type {ITourItem} from 'src/types/tour';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import ListItemText from '@mui/material/ListItemText';

import {paths} from 'src/routes/paths';
import {RouterLink} from 'src/routes/components';

import {fDateTime, fDateRangeShortLabel} from 'src/utils/format-time';

import {Image} from 'src/components/image';
import {Iconify} from 'src/components/iconify';
import {usePopover,CustomPopover} from 'src/components/custom-popover';

// ----------------------------------------------------------------------

type Props = {
  tour: ITourItem;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export function TourItem({tour, onView, onEdit, onDelete}: Props) {
  const popover = usePopover();

  const renderRating = (
    <Stack
      direction="row"
      alignItems="center"
      sx={{
        top: 8,
        right: 8,
        zIndex: 9,
        borderRadius: 1,
        position: 'absolute',
        p: '2px 6px 2px 4px',
        typography: 'subtitle2',
        bgcolor: 'warning.lighter',
      }}
    >
      <Iconify icon="eva:star-fill" sx={{color: 'warning.main', mr: 0.25}}/> {tour.ratingNumber}
    </Stack>
  );

  const renderPrice = (
    <Stack
      direction="row"
      alignItems="center"
      sx={{
        top: 8,
        left: 8,
        zIndex: 9,
        borderRadius: 1,
        bgcolor: 'grey.800',
        position: 'absolute',
        p: '2px 6px 2px 4px',
        color: 'common.white',
        typography: 'subtitle2',
      }}
    >

      {tour.batchNo}
    </Stack>
  );

  const renderImages = (
    <Box gap={0.5} display="flex" sx={{p: 1}}>
      <Box flexGrow={1} sx={{position: 'relative'}}>
        {renderPrice}

        <Image
          alt={tour.coverImage}
          src={tour.coverImage}
          sx={{width: 1, height: 164, borderRadius: 1}}
        />
      </Box>


    </Box>
  );

  const renderTexts = (
    <ListItemText
      sx={{p: (theme) => theme.spacing(2.5, 2.5, 2, 2.5)}}
      primary={`Posted date: ${fDateTime(tour.createdAt)}`}
      secondary={
        <Link component={RouterLink} href={paths.dashboard.tour.details(tour._id)} color="inherit">
          {tour.name}
        </Link>
      }
      primaryTypographyProps={{typography: 'caption', color: 'text.disabled'}}
      secondaryTypographyProps={{
        mt: 1,
        noWrap: true,
        component: 'span',
        color: 'text.primary',
        typography: 'subtitle1',
      }}
    />
  );

  const renderInfo = (
    <Stack
      spacing={1.5}
      sx={{position: 'relative', p: (theme) => theme.spacing(0, 2.5, 2.5, 2.5)}}
    >
      <IconButton onClick={popover.onOpen} sx={{position: 'absolute', bottom: 20, right: 8}}>
        <Iconify icon="eva:more-vertical-fill"/>
      </IconButton>

      {[
        {
          icon: <Iconify icon="mingcute:location-fill" sx={{color: 'error.main'}}/>,
          label: tour.location,
        },
        {
          icon: <Iconify icon="solar:clock-circle-bold" sx={{color: 'info.main'}}/>,
          label: fDateRangeShortLabel(tour.startDate, tour.endDate),
        },
        {
          icon: <Iconify icon="solar:users-group-rounded-bold" sx={{color: 'primary.main'}}/>,
          label: `${tour.noOfSeats} Seats`,
        },
      ].map((item) => (
        <Stack
          key={item.label}
          spacing={1}
          direction="row"
          alignItems="center"
          sx={{typography: 'body2'}}
        >
          {item.icon}
          {item.label}
        </Stack>
      ))}
    </Stack>
  );

  return (
    <>
      <Card>
        {renderImages}

        {renderTexts}

        {renderInfo}
      </Card>

      <CustomPopover
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={popover.onClose}
        slotProps={{arrow: {placement: 'right-top'}}}
      >
        <MenuList>
          <MenuItem
            onClick={() => {
              popover.onClose();
              onView();
            }}
          >
            <Iconify icon="solar:eye-bold"/>
            View
          </MenuItem>

          <MenuItem
            onClick={() => {
              popover.onClose();
              onEdit();
            }}
          >
            <Iconify icon="solar:pen-bold"/>
            Edit
          </MenuItem>

          <MenuItem
            onClick={() => {
              popover.onClose();

              onDelete();
            }}
            sx={{color: 'error.main'}}
          >
            <Iconify icon="solar:trash-bin-trash-bold"/>
            Delete
          </MenuItem>
        </MenuList>
      </CustomPopover>
    </>
  );
}
