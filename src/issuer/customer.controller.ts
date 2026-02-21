import {
  Controller,
  Get,
  Inject,
  InternalServerErrorException,
  Param,
  Post,
} from '@nestjs/common';

import { AuthData, IAuthData } from '../auth/authorized-user.decorator';

import { IssueRo } from './dtos/issue.ro';
import { IssuerService } from './issuer.service';

@Controller('customer')
export class CustomerController {
  @Inject() private readonly service: IssuerService;

  @Get('documents')
  async getCustomerDocuments(@AuthData() authData: IAuthData) {
    const documents = await this.service.getAllCustomerDocuments(authData.id);
    return documents.map(IssueRo.fromEntity);
  }

  @Post('documents/:id/confirm')
  async confirmDocument(
    @AuthData() authData: IAuthData,
    @Param('id') id: string
  ) {
    await this.service.confirmIssue(authData.id, id);
    const issue = await this.service.findIssueById(id);
    if (!issue) throw new InternalServerErrorException();
    return IssueRo.fromEntity(issue);
  }
}
