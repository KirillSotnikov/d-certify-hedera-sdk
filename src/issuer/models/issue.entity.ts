import { uuid } from '#random';

import {
  Entity,
  JsonType,
  ManyToOne,
  PrimaryKey,
  Property,
  Ref,
  Reference,
  UuidType,
} from '@mikro-orm/core';

import { Customer } from '../../user/models/customer.entity';
import { Issuer } from '../../user/models/issuer.entity';
import { IIssueConsensusMetadata } from '../types/issue-consensus-metadata.interface';
import { IIssueMetadata } from '../types/issue-token-metadata.interface';

@Entity()
export class Issue {
  @PrimaryKey({ type: UuidType })
  readonly id = uuid();

  @Property()
  readonly title: string;

  @Property({ type: JsonType })
  tokenMetadata: IIssueMetadata;

  @Property({ type: JsonType, nullable: true })
  consensusMetadata: IIssueConsensusMetadata | null = null;

  @ManyToOne(() => Customer, { ref: true })
  customer: Ref<Customer>;

  @ManyToOne(() => Issuer, { ref: true })
  issuer: Ref<Issuer>;

  @Property()
  readonly createdAt = new Date();

  constructor(params: ICreateParams) {
    if (params.id) this.id = params.id;
    this.title = params.title;
    this.tokenMetadata = params.tokenMetadata;
    this.customer = Reference.createFromPK(Customer, params.customerId);
    this.issuer = Reference.createFromPK(Issuer, params.issuerId);
  }

  setConsensusMetadata(consensusMetadata: IIssueConsensusMetadata) {
    this.consensusMetadata = consensusMetadata;
  }

  setConfirmationConsensusMetadata(confirmationMetadata: {
    messageId: string;
    transactionId: string;
  }) {
    this.consensusMetadata = {
      ...(this.consensusMetadata as IIssueConsensusMetadata),
      confirmation: confirmationMetadata,
    };
  }

  setTokenTransferTxId(transferTxId: string) {
    this.tokenMetadata = {
      ...this.tokenMetadata,
      transferTransactionId: transferTxId,
    };
  }
}

interface ICreateParams {
  id?: string;
  title: string;
  tokenMetadata: IIssueMetadata;
  customerId: string;
  issuerId: string;
}
