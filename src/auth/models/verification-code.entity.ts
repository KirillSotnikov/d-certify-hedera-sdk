import { Entity, PrimaryKey, Property, BigIntType } from '@mikro-orm/core';
import { Type } from 'class-transformer';

import { UserRole } from '../../user/types/user-role.enum';

@Entity()
export class VerificationCode {
  @PrimaryKey({ type: BigIntType })
  readonly id = Math.floor(Date.now() * Math.random());

  @Property()
  readonly value: string;

  @Property()
  readonly email: string;

  @Property()
  readonly role: UserRole;

  @Type(() => Date)
  @Property()
  readonly createdAt: Date = new Date();

  @Type(() => Date)
  @Property({ nullable: true })
  deletedAt?: Date;

  constructor(params: ICreateParams) {
    this.value = params.value;
    this.email = params.email;
    this.role = params.role;
  }

  static create(params: ICreateParams) {
    return new VerificationCode(params);
  }

  isValid(value: string) {
    return this.value === value;
  }

  delete() {
    this.deletedAt = new Date();
  }
}

interface ICreateParams {
  value: string;
  email: string;
  role: UserRole;
}
