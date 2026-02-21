export interface IIssueConsensusMetadata {
  topicId: string;
  creation: {
    messageId: string;
    transactionId: string;
  };
  confirmation?: {
    messageId: string;
    transactionId: string;
  };
}
