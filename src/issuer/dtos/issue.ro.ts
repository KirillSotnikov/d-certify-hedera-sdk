import { Loaded } from '@mikro-orm/core';

import { Issue } from '../models/issue.entity';
import { IIssueConsensusMetadata } from '../types/issue-consensus-metadata.interface';
import { IIssueMetadata } from '../types/issue-token-metadata.interface';

export class IssueRo {
  id: string;
  consensusMetadata?: IIssueConsensusMetadata;
  createdAt: Date;
  customer: {
    name: string;
    email: string;
  };
  issuer: {
    name: string;
    email: string;
  };
  title: string;
  tokenMetadata: IIssueMetadata;

  static fromEntity(issue: Loaded<Issue, 'customer' | 'issuer'>): IssueRo {
    const customer = issue.customer.getEntity();
    const issuer = issue.issuer.getEntity();
    return {
      id: issue.id,
      title: issue.title,
      tokenMetadata: issue.tokenMetadata,
      consensusMetadata: issue.consensusMetadata ?? undefined,
      createdAt: issue.createdAt,
      customer: {
        name: customer.name,
        email: customer.email,
      },
      issuer: {
        name: issuer.name,
        email: issuer.email,
      },
    };
  }
}
