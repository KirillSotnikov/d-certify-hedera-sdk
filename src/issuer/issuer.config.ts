import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';

export const ISSUER_ADMIN_KEY = 'ISSUER_ADMIN_KEY';
export const ISSUER_ADMIN_ACCOUNT_ID = 'ISSUER_ADMIN_ACCOUNT_ID';
export const ISSUER_NFT_TOKEN_ID = 'ISSUER_NFT_TOKEN_ID';
export const ISSUER_TOPIC_ID = 'ISSUER_TOPIC_ID';
export const ISSUER_CUSTOMER_URL = 'ISSUER_CUSTOMER_URL';

export const PUBLIC_IPFS_URL_TEMPLATE = 'PUBLIC_IPFS_URL_TEMPLATE';

const validator = z.object({
  [ISSUER_ADMIN_KEY]: z.string().min(1),
  [ISSUER_ADMIN_ACCOUNT_ID]: z.string().min(1),
  [ISSUER_NFT_TOKEN_ID]: z.string().min(1),
  [ISSUER_TOPIC_ID]: z.string().min(1),
  [ISSUER_CUSTOMER_URL]: z.string().url(),

  [PUBLIC_IPFS_URL_TEMPLATE]: z.string().url(),
});

@Injectable()
export class IssuerConfig implements IIssuerConfig {
  private readonly logger = new Logger(this.constructor.name);

  readonly [ISSUER_ADMIN_KEY]: IIssuerConfig['ISSUER_ADMIN_KEY'];
  readonly [ISSUER_ADMIN_ACCOUNT_ID]: IIssuerConfig['ISSUER_ADMIN_ACCOUNT_ID'];
  readonly [ISSUER_NFT_TOKEN_ID]: IIssuerConfig['ISSUER_NFT_TOKEN_ID'];
  readonly [ISSUER_TOPIC_ID]: IIssuerConfig['ISSUER_TOPIC_ID'];
  readonly [ISSUER_CUSTOMER_URL]: IIssuerConfig['ISSUER_CUSTOMER_URL'];

  readonly [PUBLIC_IPFS_URL_TEMPLATE]: IIssuerConfig['PUBLIC_IPFS_URL_TEMPLATE'];

  constructor(configService: ConfigService) {
    this[PUBLIC_IPFS_URL_TEMPLATE] = configService.get(
      PUBLIC_IPFS_URL_TEMPLATE,
      'https://ipfs.io/ipfs/{file_id}'
    );
    this[ISSUER_ADMIN_KEY] = configService.get(ISSUER_ADMIN_KEY, '');
    this[ISSUER_CUSTOMER_URL] = configService.get(
      ISSUER_CUSTOMER_URL,
      'http://localhost:3001'
    );
    this[ISSUER_ADMIN_ACCOUNT_ID] = configService.get(
      ISSUER_ADMIN_ACCOUNT_ID,
      ''
    );
    this[ISSUER_NFT_TOKEN_ID] = configService.get(ISSUER_NFT_TOKEN_ID, '');
    this[ISSUER_TOPIC_ID] = configService.get(ISSUER_TOPIC_ID, '');

    this.validate();
  }

  validate() {
    validator.parse(this);
  }
}

export type IIssuerConfig = z.infer<typeof validator>;
