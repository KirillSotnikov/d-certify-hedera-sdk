import { EntityManager } from '@mikro-orm/core';
import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

import { Customer } from './models/customer.entity';
import { Issuer } from './models/issuer.entity';
import { User } from './models/user.entity';
import { UserRole } from './types/user-role.enum';

@Injectable()
export class UserService {
  @Inject() private readonly em: EntityManager;
  @Inject() private readonly eventEmitter: EventEmitter2;

  async createCustomer(payload: ICreateUserPayload) {
    const customer = new Customer({
      email: payload.email,
      name: payload.name,
    });
    await this.em.persistAndFlush(customer);

    return customer;
  }

  async createIssuer(payload: ICreateUserPayload) {
    const issuer = new Issuer({
      email: payload.email,
      name: payload.name,
    });
    await this.em.persistAndFlush(issuer);

    return issuer;
  }

  async findUserById(id: string) {
    return this.em.findOne(User, id);
  }

  findUserByEmailAndRole(email: string, role: UserRole) {
    return this.em.findOne(User, {
      role,
      email,
    });
  }

  async findOrCreateUserByEmailAndRole({
    role,
    email,
    name,
  }: {
    email: string;
    role: UserRole;
    name?: string;
  }): Promise<User> {
    const existUser = await this.findUserByEmailAndRole(email, role);
    if (existUser) return existUser;

    const user = await this.createUser({
      email,
      role,
      name: name ?? 'Default User',
    });
    const event = {
      type: 'user-created',
      payload: {
        userId: user.id,
      },
    };
    this.eventEmitter.emit(event.type, event.payload);

    return user;
  }

  private async createUser({
    role,
    email,
    name,
  }: {
    email: string;
    role: UserRole;
    name: string;
  }): Promise<User> {
    switch (role) {
      case UserRole.CUSTOMER:
        return this.createCustomer({ email, name: name });
      case UserRole.ISSUER:
        return this.createIssuer({ email, name: name });
    }
  }

  async findCustomerByEmail(email: string) {
    return this.em.findOne(Customer, { email }, { populate: ['account'] });
  }

  async findCustomerById(id: string) {
    return this.em.findOne(Customer, id, { populate: ['account'] });
  }

  async findIssuerById(id: string) {
    return this.em.findOne(Issuer, id, { populate: ['account'] });
  }
}

interface ICreateUserPayload {
  name: string;
  email: string;
}
