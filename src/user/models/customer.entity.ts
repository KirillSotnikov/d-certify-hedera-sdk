import { Collection, Entity, OneToMany } from '@mikro-orm/core';

import { Issue } from '../../issuer/models/issue.entity';
import { UserRole } from '../types/user-role.enum';

import { ICreateUserParams, User } from './user.entity';

@Entity({ discriminatorValue: UserRole.CUSTOMER })
export class Customer extends User {
  @OneToMany(() => Issue, (issue) => issue.customer)
  customerIssues = new Collection<Issue>(this);

  constructor(params: ICreateUserParams) {
    super(UserRole.CUSTOMER, params);
  }
}
