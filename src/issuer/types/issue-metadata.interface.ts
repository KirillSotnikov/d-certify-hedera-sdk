export interface IssueMetadata {
  type: string;
  issuer: {
    name: string;
    email: string;
    accountId: string;
  };
  customer: {
    name: string;
    email: string;
    accountId: string;
  };
  credential: {
    title: string;
    cid: string;
    issuedAt: string;
  };
  storage: {
    file: string;
  };
}
