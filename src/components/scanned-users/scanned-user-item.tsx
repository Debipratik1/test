import type { ScannedUser } from 'src/types/scanned-users';

import { Avatar, ListItem, ListItemText, ListItemAvatar } from '@mui/material';

import { Label } from '../label';

interface ScannedUserItemProps {
  user: ScannedUser;
  isScanned: boolean;
}

export function ScannedUserItem({ user, isScanned }: ScannedUserItemProps) {


  return (
    <ListItem>
      <ListItemAvatar>
        <Avatar
          src={user?.profile ? `${process.env.NEXT_PUBLIC_S3_URL}${user?.profile}` : undefined}
          alt={`${user.firstName} ${user.lastName}`}
        >
          {!user?.profile && (
            <>
              {user.firstName?.charAt(0)}
              {user.lastName?.charAt(0)}
            </>
          )}
        </Avatar>

      </ListItemAvatar>
      <ListItemText
        primary={`${user.firstName || ''} ${user.lastName || ''}`.trim()}
        secondary={user.userRole?.name || 'No Role'}
      />
      <Label color={isScanned ? 'success' : 'error'} variant="soft">
        {isScanned ? 'Scanned' : 'Not Scanned'}
      </Label>
    </ListItem>
  );
}
