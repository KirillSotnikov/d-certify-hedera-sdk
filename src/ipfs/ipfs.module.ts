import { Module } from '@nestjs/common';

import { IpfsConfig } from './ipfs.config';
import { IpfsService } from './ipfs.service';

@Module({
  providers: [IpfsService, IpfsConfig],
  exports: [IpfsService],
})
export class IpfsModule {}
