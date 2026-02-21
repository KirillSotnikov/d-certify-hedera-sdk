import { UserRole } from '../../user/types/user-role.enum';

export interface IAuthorizedRequest {
  user: { email: string; id: string; role: UserRole };
}
