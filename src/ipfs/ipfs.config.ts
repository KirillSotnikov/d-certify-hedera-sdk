import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';

export const IPFS_GATEWAY = 'IPFS_GATEWAY';
export const IPFS_JWT = 'IPFS_JWT';

const validator = z.object({
  [IPFS_GATEWAY]: z.string().min(1),
  [IPFS_JWT]: z.string().min(1),
});

@Injectable()
export class IpfsConfig implements IIpfsConfig {
  private readonly logger = new Logger(this.constructor.name);

  readonly [IPFS_GATEWAY]: IIpfsConfig['IPFS_GATEWAY'];
  readonly [IPFS_JWT]: IIpfsConfig['IPFS_JWT'];

  constructor(configService: ConfigService) {
    this[IPFS_GATEWAY] = configService.get(IPFS_GATEWAY, '');
    this[IPFS_JWT] = configService.get(IPFS_JWT, '');

    this.validate();
  }

  validate() {
    validator.parse(this);
  }
}

export type IIpfsConfig = z.infer<typeof validator>;
