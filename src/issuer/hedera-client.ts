import {
  AccountCreateTransaction,
  AccountId,
  Client,
  Hbar,
  PrivateKey,
  PublicKey,
  TokenAssociateTransaction,
  TokenMintTransaction,
  TokenNftInfoQuery,
  TopicMessageSubmitTransaction,
  TransferTransaction,
} from '@hiero-ledger/sdk';
import { NotFoundException } from '@nestjs/common';

export class HederaClient {
  private readonly client: Client;
  private readonly privateKey: PrivateKey;
  private readonly accountId: AccountId;

  constructor({
    accountId,
    privateKey,
  }: {
    accountId: string;
    privateKey: string;
  }) {
    this.privateKey = PrivateKey.fromStringECDSA(privateKey);
    this.accountId = AccountId.fromString(accountId);
    this.client = Client.forTestnet();
    this.client.setOperator(this.accountId, this.privateKey);
  }

  async createAccount(publicKey: string, initialBalance = 2) {
    const accountPublicKey = PublicKey.fromStringECDSA(publicKey);
    const txCreateAccount = new AccountCreateTransaction()
      .setECDSAKeyWithAlias(accountPublicKey)
      .setInitialBalance(new Hbar(initialBalance));

    const txCreateAccountResponse = await txCreateAccount.execute(this.client);

    const receiptCreateAccountTx = await txCreateAccountResponse.getReceipt(
      this.client
    );

    return {
      accountId: receiptCreateAccountTx.accountId?.toString() as string,
      publicKey: accountPublicKey.toString(),
      transactionId:
        txCreateAccountResponse.transactionId?.toString() as string,
    };
  }

  async mintNft({ metadata, tokenId }: IMintNftPayload) {
    const txTokenMint = new TokenMintTransaction()
      .setTokenId(tokenId)
      .setMetadata([metadata])
      .freezeWith(this.client);

    const signTxTokenMint = await txTokenMint.sign(this.privateKey);
    const txTokenMintResponse = await signTxTokenMint.execute(this.client);
    const receiptTokenMintTx = await txTokenMintResponse.getReceipt(
      this.client
    );

    return {
      serial: receiptTokenMintTx.serials[0].toString(),
      transactionId: txTokenMintResponse.transactionId.toString(),
    };
  }

  async associateNft(
    tokenId: string,
    account: { id: string; privateKey: string }
  ) {
    const privateKey = PrivateKey.fromStringECDSA(account.privateKey);
    const associateTx = await new TokenAssociateTransaction()
      .setAccountId(account.id)
      .setTokenIds([tokenId])
      .freezeWith(this.client)
      .sign(privateKey);

    const associateTxSubmit = await associateTx.execute(this.client);

    console.log(111, associateTxSubmit.transactionId.toString());
    return {
      transactionId: associateTxSubmit.transactionId.toString(),
    };
  }

  async transferNft({
    tokenId,
    serial,
    receiverAccountId,
  }: {
    tokenId: string;
    serial: string;
    receiverAccountId: string;
  }) {
    const txTransfer = new TransferTransaction()
      .addNftTransfer(tokenId, serial, this.accountId, receiverAccountId)
      .freezeWith(this.client);

    const signTxTransfer = await txTransfer.sign(this.privateKey);

    const txTransferResponse = await signTxTransfer.execute(this.client);

    return {
      transactionId: txTransferResponse.transactionId.toString(),
    };
  }

  async getNftInfo(tokenId: string, serial: string) {
    const nftInfosQuery = await new TokenNftInfoQuery()
      .setNftId(`${tokenId}/${serial}`)
      .execute(this.client);

    const nft = nftInfosQuery[0];
    if (!nft) throw new NotFoundException('NFT not found');
    return {
      tokenId: nft.nftId.tokenId.toString(),
      serial: nft.nftId.serial.toString(),
      metadata: nft.metadata?.toString(),
      createdAt: nft.creationTime.toString(),
    };
  }

  async sendTopicMessage(topicId: string, message: string) {
    const sendResponse = await new TopicMessageSubmitTransaction({
      topicId,
      message,
    }).execute(this.client);

    const getReceipt = await sendResponse.getReceipt(this.client);

    return {
      transactionId: sendResponse.transactionId.toString(),
      messageId: getReceipt.topicSequenceNumber?.toString() as string,
    };
  }
}

interface IMintNftPayload {
  metadata: Buffer;
  // receiver: string;
  tokenId: string;
}
