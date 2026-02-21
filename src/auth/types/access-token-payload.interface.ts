import { UserRole } from '../../user/types/user-role.enum';

export interface IAccessTokenPayloadInterface {
  id: string;
  email: string;
  role: UserRole;
}
