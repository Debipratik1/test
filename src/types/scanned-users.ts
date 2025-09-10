export interface ScannedUser {
  _id: string;
  firstName: string;
  lastName: string;
  userRole: string | null;
}

export interface ScannedUserResponse {
  scanned: ScannedUser[];
  unscanned: ScannedUser[];
}

export interface ScannedUsersModalProps {
  open: boolean;
  onClose: () => void;
  scannedUsers: ScannedUserResponse | null;
  activeTab: number;
  agendaId: string;
  onTabChange: (event: React.SyntheticEvent, newValue: number) => void;
}
