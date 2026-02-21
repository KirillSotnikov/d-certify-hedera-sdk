import { uuid } from '#random';

import {
  Entity,
  OneToOne,
  PrimaryKey,
  Property,
  Ref,
  Reference,
  UuidType,
} from '@mikro-orm/core';

import { User } from '../../user/models/user.entity';

@Entity()
export class Account {
  @PrimaryKey({ type: UuidType })
  readonly id = uuid();

  @Property()
  readonly privateKey: string;

  @Property()
  readonly hederaAccountId: string;

  @Property()
  readonly hederaPublicKey: string;

  @OneToOne()
  user: Ref<User>;

  @Property()
  readonly createdAt = new Date();

  constructor(params: ICreateParams) {
    this.privateKey = params.privateKey;
    this.hederaAccountId = params.hederaAccountId;
    this.hederaPublicKey = params.hederaPublicKey;
    this.user = Reference.createFromPK(User, params.userId);
  }
}

interface ICreateParams {
  privateKey: string;
  hederaAccountId: string;
  hederaPublicKey: string;
  userId: string;
}
