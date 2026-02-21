import { Collection, Entity, OneToMany } from '@mikro-orm/core';

import { Issue } from '../../issuer/models/issue.entity';
import { UserRole } from '../types/user-role.enum';

import { ICreateUserParams, User } from './user.entity';

@Entity({ discriminatorValue: UserRole.ISSUER })
export class Issuer extends User {
  @OneToMany(() => Issue, (issue) => issue.issuer)
  issuerIssues = new Collection<Issue>(this);

  constructor(params: ICreateUserParams) {
    super(UserRole.ISSUER, params);
  }
}
