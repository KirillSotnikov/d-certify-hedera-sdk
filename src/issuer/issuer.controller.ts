import {
  FileFieldsInterceptor,
  MemoryStorageFile,
  UploadedFiles,
} from '@blazity/nest-file-fastify';
import {
  Body,
  Controller,
  Get,
  Inject,
  InternalServerErrorException,
  Post,
  UseInterceptors,
} from '@nestjs/common';

import { AuthData, IAuthData } from '../auth/authorized-user.decorator';

import { IssueRo } from './dtos/issue.ro';
import { IssuerService } from './issuer.service';

@Controller('issuer')
export class IssuerController {
  @Inject() private readonly service: IssuerService;

  @Get('documents')
  async getIssuerDocuments(@AuthData() authData: IAuthData) {
    const documents = await this.service.getAllIssuerDocuments(authData.id);
    return documents.map(IssueRo.fromEntity);
  }

  @Post('documents')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'file', maxCount: 1 }]))
  async createDocument(
    @AuthData() authData: IAuthData,
    @UploadedFiles()
    files: { file: [MemoryStorageFile] },
    @Body()
    body: {
      id?: string;
      title: string;
      customerName: string;
      customerEmail: string;
      sendEmail: string;
    }
  ) {
    const memoryFile = files.file[0];
    const file = new File([memoryFile.buffer], memoryFile.fieldname, {
      type: memoryFile.mimetype,
    });
    const { id } = await this.service.issueDocument(
      {
        id: body.id,
        issuerId: authData.id,
        customer: {
          name: body.customerName,
          email: body.customerEmail,
        },
        title: body.title,
        file,
      },
      {
        sendEmail: body.sendEmail === 'true',
      }
    );
    const issue = await this.service.findIssueById(id);
    if (!issue) throw new InternalServerErrorException();
    return IssueRo.fromEntity(issue);
  }
}
