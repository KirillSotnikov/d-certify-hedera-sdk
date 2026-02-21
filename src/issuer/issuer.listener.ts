import { CreateRequestContext, MikroORM } from '@mikro-orm/core';
import {
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import { UserService } from '../user/user.service';

import { IssuerService } from './issuer.service';

@Injectable()
export class IssuerListener {
  @Inject() private readonly orm: MikroORM;
  @Inject() private readonly userService: UserService;
  @Inject() private readonly issuerService: IssuerService;

  @OnEvent('issue-created')
  @CreateRequestContext()
  async issueCreated({ issueId }: { issueId: string }) {
    await this.issuerService.sendIssueCreatedAuditMessage(issueId);
  }

  @OnEvent('issue-confirmed')
  @CreateRequestContext()
  async issueConfirmed({ issueId }: { issueId: string }) {
    await this.issuerService.sendIssueConfirmedAuditMessage(issueId);
  }

  @OnEvent('user-created')
  @CreateRequestContext()
  async userCreated({ userId }: { userId: string }) {
    const user = await this.userService.findUserById(userId);
    if (!user) throw new InternalServerErrorException('User not found');
    await this.issuerService.createAccount(user.id);
  }
}
