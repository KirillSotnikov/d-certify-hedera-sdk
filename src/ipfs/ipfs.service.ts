import { EntityManager } from '@mikro-orm/core';
import { Injectable } from '@nestjs/common';
import { PinataSDK } from 'pinata';

import { predictCID } from '../../lib/crypto';

import { IPFS_JWT, IPFS_GATEWAY, IpfsConfig } from './ipfs.config';

@Injectable()
export class IpfsService {
  private readonly pinata: PinataSDK;
  constructor(
    private readonly em: EntityManager,
    private readonly config: IpfsConfig
  ) {
    this.pinata = new PinataSDK({
      pinataJwt: this.config[IPFS_JWT],
      pinataGateway: this.config[IPFS_GATEWAY],
    });
  }

  async predictCID(file: File) {
    return predictCID(file);
  }

  async uploadFile(file: File) {
    const upload = await this.pinata.upload.public.file(file);

    return {
      cid: upload.cid,
    };
  }

  prepareUrl(cid: string) {
    return `https://ipfs.io/ipfs/${cid}`;
  }
}
