import {
  FileFieldsInterceptor,
  MemoryStorageFile,
  UploadedFiles,
} from '@blazity/nest-file-fastify';
import {
  Controller,
  Get,
  Inject,
  Param,
  Post,
  UseInterceptors,
} from '@nestjs/common';

import { PublicRoute } from '../auth/public-route.decorator';

import { IssueRo } from './dtos/issue.ro';
import { IssuerService } from './issuer.service';

@PublicRoute()
@Controller('verification')
export class VerificationController {
  @Inject() private readonly service: IssuerService;

  @Get('documents/:id')
  async getCustomerDocuments(@Param('id') id: string) {
    const { issue, tokenMetadata } = await this.service.getDocumentInfo(id);
    return {
      issue: IssueRo.fromEntity(issue),
      tokenMetadata,
    };
  }

  @Post('documents/file')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'file', maxCount: 1 }]))
  async confirmDocument(
    @UploadedFiles()
    files: {
      file: [MemoryStorageFile];
    }
  ) {
    const memoryFile = files.file[0];
    const file = new File([memoryFile.buffer], memoryFile.fieldname, {
      type: memoryFile.mimetype,
    });
    return this.service.verifyDocument(file);
  }
}
