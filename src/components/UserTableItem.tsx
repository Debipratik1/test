import type {TooltipProps} from '@mui/material';
import type {User} from '@nomina/redux/types/User';

import React from 'react';
import Link from 'next/link';
import config from '@nomina/config/env';
import Iconify from '@nomina/components/iconify';

import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import {styled} from '@mui/material/styles';
import {tooltipClasses} from '@mui/material';
import ListItemText from '@mui/material/ListItemText';

const HtmlTooltip = styled(({className, ...props}: TooltipProps) => (
  <Tooltip {...props} classes={{popper: className}}/>
))(({theme}) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    // backgroundColor: '#f5f5f9',
    // color: 'rgba(0, 0, 0, 0.87)',
    maxWidth: 220,
    fontSize: theme.typography.pxToRem(12),
    // border: '1px solid #dadde9',
  },
}));
const UserTableItem = ({user, href}: { user?: User; href?: string }) => {
  if (!user) return null;

  const avatarUrl = user?.avatar ? `${config.paths.cdn}/${user.avatar}` : undefined;


  return (
    <HtmlTooltip
      title={
        <Box sx={{display: 'flex', alignItems: 'flex-start'}}>
          <Avatar
            alt={`${user.firstName || ''} ${user.lastName || ''}`.trim().replace(/\s+/g, ' ')}
            src={avatarUrl}
            sx={{mr: 2, mt: 1}}
          />

          <ListItemText
            primary={`${user.firstName} ${user.lastName}${user.employeeId ? ` ( ${user.employeeId} )` : ''}`}
            secondary={
              <div>
                <Box sx={{display: 'flex', alignItems: 'center'}}>
                  <Iconify icon="teenyicons:id-outline" width={16} sx={{flexShrink: 0, mr: 0.5}}/>
                  {user.empId}
                </Box>
                <Box sx={{display: 'flex', alignItems: 'center'}}>
                  <Iconify icon="ic:outline-email" width={16} sx={{flexShrink: 0, mr: 0.5}}/>
                  {user.email}
                </Box>
                <Button
                  size="small"
                  // variant={'outlined'}
                  color="info"
                  endIcon={<Iconify width={18} icon="oui:sort-right" sx={{mr: -0.75}}/>}
                  href={href}
                  component={Link}
                  sx={{
                    px: 1,
                  }}
                >
                  Visit Profile
                </Button>
              </div>
            }
            primaryTypographyProps={{
              noWrap: true,
              typography: 'subtitle2',
            }}
            secondaryTypographyProps={{
              mt: 0.5,
              noWrap: true,
              display: 'flex',
              component: 'span',
              alignItems: 'center',
              typography: 'caption',
              color: 'text.disabled',
            }}
          />
        </Box>
      }
      placement="top"
    >
      <Box sx={{display: 'flex', alignItems: 'center'}}>
        <Avatar
          alt={`${user.firstName || ''} ${user.lastName || ''}`.trim().replace(/\s+/g, ' ')}
          src={avatarUrl}
          sx={{mr: 2, mt: 1}}
        />

        <ListItemText
          primary={`${user.firstName} ${user.lastName}`}
          secondary={user.email}
          primaryTypographyProps={{typography: 'body2'}}
          secondaryTypographyProps={{
            component: 'span',
            color: 'text.disabled',
          }}
        />
      </Box>
    </HtmlTooltip>
  );
};

export default UserTableItem;
