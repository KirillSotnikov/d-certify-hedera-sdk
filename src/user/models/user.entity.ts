import { uuid } from '#random';

import {
  Collection,
  Entity,
  Enum,
  OneToMany,
  OneToOne,
  PrimaryKey,
  Property,
  Ref,
  Unique,
  UuidType,
} from '@mikro-orm/core';

import { Account } from '../../issuer/models/account.entity';
import type { Issue } from '../../issuer/models/issue.entity';
import { UserRole } from '../types/user-role.enum';

@Entity({
  discriminatorColumn: 'role',
  abstract: true,
})
@Unique({ properties: ['email', 'role'] })
export abstract class User {
  @PrimaryKey({ type: UuidType })
  readonly id = uuid();

  @Property()
  readonly name: string;

  @Property()
  readonly email: string;

  @Enum(() => UserRole)
  readonly role: UserRole;

  @OneToOne(() => Account, (account) => account.user, { nullable: true })
  account: Ref<Account>;

  @Property()
  readonly createdAt = new Date();

  constructor(role: UserRole, params: ICreateUserParams) {
    this.role = role;
    this.name = params.name;
    this.email = params.email;
  }
}

export interface ICreateUserParams {
  name: string;
  email: string;
}
