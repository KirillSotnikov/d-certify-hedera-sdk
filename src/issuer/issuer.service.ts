import { EntityManager } from '@mikro-orm/core';
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Wallet } from 'ethers';

import { IpfsService } from '../ipfs/ipfs.service';
import { MailService } from '../mail/mail.service';
import { Customer } from '../user/models/customer.entity';
import { UserService } from '../user/user.service';

import { HederaClient } from './hedera-client';
import {
  ISSUER_ADMIN_ACCOUNT_ID,
  ISSUER_ADMIN_KEY,
  ISSUER_CUSTOMER_URL,
  ISSUER_NFT_TOKEN_ID,
  ISSUER_TOPIC_ID,
  IssuerConfig,
  PUBLIC_IPFS_URL_TEMPLATE,
} from './issuer.config';
import { Account } from './models/account.entity';
import { Issue } from './models/issue.entity';
import { IssueMetadata } from './types/issue-metadata.interface';

@Injectable()
export class IssuerService {
  private readonly hederaClient: HederaClient;
  constructor(
    private readonly em: EntityManager,
    private readonly userService: UserService,
    private readonly ipfsService: IpfsService,
    private readonly issuerConfig: IssuerConfig,
    private readonly eventEmitter: EventEmitter2,
    private readonly mailService: MailService
  ) {
    this.hederaClient = new HederaClient({
      accountId: this.issuerConfig[ISSUER_ADMIN_ACCOUNT_ID],
      privateKey: this.issuerConfig[ISSUER_ADMIN_KEY],
    });
  }

  private extractIpfsCid = (value: string): string | null => {
    const patterns = [
      /\/ipfs\/([^/?#]+)/i,
      /^ipfs:\/\/([^/?#]+)/i,
      /^https?:\/\/([^./]+)\.ipfs\./i,
    ];

    for (const pattern of patterns) {
      const match = value.match(pattern);

      if (match?.[1]) {
        return match[1];
      }
    }

    return null;
  };

  private async retrieveNftInfo(issue: Issue) {
    const nft = await this.hederaClient.getNftInfo(
      issue.tokenMetadata.tokenId,
      issue.tokenMetadata.serial
    );
    const cid = this.extractIpfsCid(nft.metadata);
    const url = cid
      ? this.issuerConfig[PUBLIC_IPFS_URL_TEMPLATE].replace('{file_id}', cid)
      : nft.metadata;
    console.log('retrieveNftInfo.url', url);
    const metadata: IssueMetadata = await fetch(url).then((res) => res.json());
    return {
      ...nft,
      ...metadata,
    };
  }

  findIssueById(issueId: string) {
    return this.em.findOne(Issue, issueId, {
      populate: ['customer', 'issuer'],
    });
  }

  async getDocumentInfo(issueId: string) {
    const issue = await this.findIssueById(issueId);
    if (!issue) throw new NotFoundException('Issue not found');
    const tokenMetadata = await this.retrieveNftInfo(issue);
    return {
      issue,
      tokenMetadata,
    };
  }

  async verifyDocument(file: File) {
    const cid = await this.ipfsService.predictCID(file);
    const issue = await this.em.findOne(Issue, {
      tokenMetadata: {
        documentCid: cid,
      },
    });
    if (!issue) throw new NotFoundException('Issue not found');
    const tokenMetadata = await this.retrieveNftInfo(issue);
    return {
      issue,
      tokenMetadata,
    };
  }

  getAllIssuerDocuments(issuerId: string) {
    return this.em.find(
      Issue,
      { issuer: issuerId },
      { populate: ['customer', 'issuer'], orderBy: { createdAt: 'DESC' } }
    );
  }

  getAllCustomerDocuments(customerId: string) {
    return this.em.find(
      Issue,
      { customer: customerId },
      { populate: ['customer', 'issuer'], orderBy: { createdAt: 'DESC' } }
    );
  }

  async confirmIssue(customerId: string, issueId: string) {
    const customer = await this.userService.findCustomerById(customerId);
    if (!customer) throw new NotFoundException('Customer not found');
    const issue = await this.findIssueById(issueId);
    if (!issue) throw new NotFoundException('Issue not found');
    if (issue.customer.id !== customerId)
      throw new ForbiddenException('Customer doesnt own the issue');

    await this.hederaClient.associateNft(issue.tokenMetadata.tokenId, {
      id: customer.account.getEntity().hederaAccountId,
      privateKey: customer.account.getEntity().privateKey,
    });

    const { transactionId } = await this.hederaClient.transferNft({
      tokenId: issue.tokenMetadata.tokenId,
      serial: issue.tokenMetadata.serial,
      receiverAccountId: customer.account.getEntity().hederaAccountId,
    });
    issue.setTokenTransferTxId(transactionId);
    await this.em.persistAndFlush(issue);

    const event = {
      type: 'issue-confirmed',
      payload: {
        issueId: issue.id,
      },
    };
    this.eventEmitter.emit(event.type, event.payload);
    return issue;
  }

  async issueDocument(
    payload: IIssueDocumentPayload,
    options: { sendEmail: boolean }
  ) {
    const issueDate = new Date();
    const issuer = await this.userService.findIssuerById(payload.issuerId);
    if (!issuer) {
      throw new NotFoundException('Issuer not found');
    }
    const predictedDocumentCid = await this.ipfsService.predictCID(
      payload.file
    );
    const existIssue = await this.em.findOne(Issue, {
      tokenMetadata: {
        documentCid: predictedDocumentCid,
      },
    });
    if (existIssue) {
      throw new ForbiddenException('Document already exist');
    }

    if (payload.id) {
      const existIssueById = await this.em.findOne(Issue, payload.id);
      if (existIssueById) {
        throw new ForbiddenException('Document with provided ID already exist');
      }
    }

    const { customer, account } = await this.prepareCustomer(payload.customer);

    const { cid: documentCid } = await this.ipfsService.uploadFile(
      payload.file
    );
    const documentUrl = this.ipfsService.prepareUrl(documentCid);

    const metadata = {
      type: 'diploma',
      issuer: {
        name: issuer.name,
        email: issuer.email,
        accountId: issuer.account.getEntity().hederaAccountId,
      },
      customer: {
        name: customer.name,
        email: customer.email,
        accountId: account.hederaAccountId,
      },
      credential: {
        title: payload.title,
        cid: documentCid,
        issuedAt: issueDate.toISOString(),
      },
      storage: {
        file: documentUrl,
      },
    } as IssueMetadata;
    const metadataFile = new File([JSON.stringify(metadata)], 'metadata.json', {
      type: 'application/json',
    });
    const { cid: metadataCid } = await this.ipfsService.uploadFile(
      metadataFile
    );
    const metadataUrl = this.ipfsService.prepareUrl(metadataCid);

    const { transactionId, serial } = await this.hederaClient.mintNft({
      metadata: Buffer.from(metadataUrl),
      tokenId: this.issuerConfig[ISSUER_NFT_TOKEN_ID],
    });

    const issue = new Issue({
      id: payload.id,
      title: payload.title,
      tokenMetadata: {
        tokenId: this.issuerConfig[ISSUER_NFT_TOKEN_ID],
        serial,
        mintTransactionId: transactionId,
        metadataCid,
        documentCid,
      },
      customerId: customer.id,
      issuerId: issuer.id,
    });
    await this.em.persistAndFlush(issue);

    const event = {
      type: 'issue-created',
      payload: {
        issueId: issue.id,
      },
    };
    this.eventEmitter.emit(event.type, event.payload);

    if (options.sendEmail) {
      const emailFileUrl = this.issuerConfig[PUBLIC_IPFS_URL_TEMPLATE].replace(
        '{file_id}',
        documentCid
      );
      console.log('emailFileUrl', emailFileUrl);
      setTimeout(() => {
        const extension = this.getFileExtension(payload.file.type);
        this.mailService
          .sendCustomerDocumentIssued({
            issuerName: issuer.name,
            email: customer.email,
            link: this.issuerConfig[ISSUER_CUSTOMER_URL],
            file: extension
              ? { name: `${payload.title}${extension}`, url: emailFileUrl }
              : undefined,
          })
          .then(() => {
            console.log('Email sent', customer.email);
          })
          .catch((err) => {
            console.error(
              `Failed to send customer email ${customer.email}`,
              err
            );
          });
      }, 60_000);
    }

    return issue;
  }

  private getFileExtension(fileType: string): string {
    const mimeTypeToExtension: Record<string, string> = {
      'application/pdf': '.pdf',
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'application/msword': '.doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        '.docx',
      'application/vnd.ms-excel': '.xls',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
        '.xlsx',
      'application/vnd.ms-powerpoint': '.ppt',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation':
        '.pptx',
      'text/plain': '.txt',
      'text/csv': '.csv',
    };

    return mimeTypeToExtension[fileType] ?? '';
  }

  async sendIssueCreatedAuditMessage(issueId: string) {
    const issue = await this.em.findOneOrFail(Issue, issueId, {
      populate: ['issuer', 'customer', 'issuer.account', 'customer.account'],
    });
    const message = {
      event: 'DIPLOMA_ISSUED',
      issuer: issue.issuer.getEntity().account.getEntity().hederaAccountId,
      customer: issue.customer.getEntity().account.getEntity().hederaAccountId,
      tokenId: issue.tokenMetadata.tokenId,
      serial: issue.tokenMetadata.serial,
      timestamp: Date.now(),
    };
    const { transactionId, messageId } =
      await this.hederaClient.sendTopicMessage(
        this.issuerConfig[ISSUER_TOPIC_ID],
        JSON.stringify(message)
      );
    issue.setConsensusMetadata({
      topicId: this.issuerConfig[ISSUER_TOPIC_ID],
      creation: {
        messageId,
        transactionId,
      },
    });
    await this.em.persistAndFlush(issue);
  }

  async sendIssueConfirmedAuditMessage(issueId: string) {
    const issue = await this.em.findOneOrFail(Issue, issueId, {
      populate: ['issuer', 'customer', 'issuer.account', 'customer.account'],
    });
    const message = {
      event: 'DIPLOMA_ISSUE_CONFIRMED',
      issuer: issue.issuer.getEntity().account.getEntity().hederaAccountId,
      customer: issue.customer.getEntity().account.getEntity().hederaAccountId,
      tokenId: issue.tokenMetadata.tokenId,
      serial: issue.tokenMetadata.serial,
      timestamp: Date.now(),
    };
    const { transactionId, messageId } =
      await this.hederaClient.sendTopicMessage(
        this.issuerConfig[ISSUER_TOPIC_ID],
        JSON.stringify(message)
      );
    issue.setConfirmationConsensusMetadata({
      messageId,
      transactionId,
    });
    await this.em.persistAndFlush(issue);
  }

  private async prepareCustomer(payload: IIssueDocumentPayload['customer']) {
    const existCustomer = await this.userService.findCustomerByEmail(
      payload.email
    );
    if (existCustomer)
      return {
        customer: existCustomer as Customer,
        account: existCustomer.account.getEntity(),
      };
    const customer = await this.userService.createCustomer({
      email: payload.email,
      name: payload.name,
    });
    const account = await this.createAccount(customer.id);

    return {
      customer,
      account,
    };
  }

  async createAccount(userId: string) {
    const wallet = Wallet.createRandom();
    const { accountId, publicKey } = await this.hederaClient.createAccount(
      wallet.publicKey
    );

    const account = new Account({
      privateKey: wallet.privateKey,
      hederaAccountId: accountId,
      hederaPublicKey: publicKey,
      userId,
    });
    await this.em.persistAndFlush(account);
    return account;
  }
}

interface IIssueDocumentPayload {
  id?: string;
  file: File;
  issuerId: string;
  title: string;
  customer: {
    name: string;
    email: string;
  };
}
