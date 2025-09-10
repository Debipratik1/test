import type { ScannedUser } from 'src/types/scanned-users';

import { List, Typography } from '@mui/material';

import { ScannedUserItem } from './scanned-user-item';

interface ScannedUsersListProps {
  users: ScannedUser[];
  isScannedTab: boolean;
}

export function ScannedUsersList({ users, isScannedTab }: ScannedUsersListProps) {
  // console.log('Users in ScannedUsersList:', users);

  if (!users || !Array.isArray(users)) {
    return (
      <Typography color="text.secondary" align="center" py={3}>
        No users available
      </Typography>
    );
  }

  if (users.length === 0) {
    return (
      <Typography color="text.secondary" align="center" py={3}>
        {isScannedTab ? 'No scanned users found' : 'No unscanned users found'}
      </Typography>
    );
  }

  return (
    <List>
      {users.map((user) =>
        // console.log('Individual user:', user);
         <ScannedUserItem key={user._id} user={user} isScanned={isScannedTab} />
      )}
    </List>
  );
}
