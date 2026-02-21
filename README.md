# D-Certify Hedera API

Backend API service for **D-Certify** - a decentralized credential issuance and verification system built for the **ETHDenver** hackathon. This service enables issuers (e.g. universities, institutions) to issue verifiable credentials as documents stored on IPFS and attested on the **Hedera** network via NFTs.

## Overview

D-Certify allows:

- **Issuers** to sign in, upload documents (e.g. diplomas, certificates), assign them to customers, and mint **Hedera NFTs** whose metadata points to the document and credential data on IPFS.
- **Customers** to sign in, list their issued documents, and confirm receipt.
- **Verification** of document ownership and integrity via Hedera consensus and IPFS content addressing.

The API handles authentication (email one-time code), file uploads, IPFS pinning (Pinata), Hedera account creation, token association, and NFT minting with on-chain metadata.

## Tech Stack

- **Runtime:** Node.js 22+
- **Framework:** NestJS 10, Fastify
- **Database:** PostgreSQL (MikroORM)
- **Cache:** Redis (optional)
- **Blockchain:** Hedera (Hashgraph) — `@hiero-ledger/sdk`
- **Storage:** IPFS via Pinata
- **Auth:** JWT + email OTP (Passport, JWT)
- **Other:** Pino logging, class-validator, Zod

## Main Features

| Area | Description |
|------|-------------|
| **Auth** | Issuer and customer sign-in via email; one-time code verification; JWT access tokens |
| **Issuer API** | List issuer’s documents; create document (upload file + customer info), resulting in IPFS upload + Hedera NFT mint |
| **Customer API** | List customer’s documents; confirm a document by ID |
| **Verification** | Fetch document by ID; upload file for verification (e.g. compare with on-chain/IPFS data) |
| **Hedera** | Create accounts, associate NFT token, mint NFTs with metadata (document URL), submit topic messages |
| **IPFS** | Upload files and metadata to Pinata; resolve gateway URLs; predict CIDs |

## Getting Started

### Prerequisites

- Node.js ≥ 22  
- pnpm  
- PostgreSQL  
- (Optional) Redis  
- Pinata account (IPFS)  
- Hedera testnet account and NFT token (for issuance)

### Install

```bash
pnpm install
```

### Configuration

Copy the example env and set your values:

```bash
cp .env.example .env
```

Key variables:

- `PORT` — API port (default 8080)
- `MIKRO_ORM_CLIENT_URL` — PostgreSQL connection string
- `IPFS_JWT`, `IPFS_GATEWAY` — Pinata JWT and gateway URL
- `ISSUER_TOPIC_ID`, `ISSUER_NFT_TOKEN_ID`, `ISSUER_ADMIN_ACCOUNT_ID`, `ISSUER_ADMIN_KEY` — Hedera issuer config
- `MAIL_SERVICE_EMAIL`, `MAIL_SERVICE_PASSWORD` — For sending OTP emails

### Database

Run migrations:

```bash
pnpm db:migration:up
```

### Run

```bash
# Development (watch mode)
pnpm start:dev

# Production build
pnpm build
pnpm start:prod
```

API base URL: `http://localhost:8080` (or your `PORT`). Health/readiness endpoints and API routes are mounted under the configured prefix (e.g. `/api` if set in app config).

## Scripts

| Script | Description |
|--------|-------------|
| `pnpm start:dev` | Start in watch mode |
| `pnpm build` | Build for production |
| `pnpm start:prod` | Run production build |
| `pnpm test:spec` | Run unit tests |
| `pnpm db:migration:up` | Apply DB migrations |
| `pnpm db:dev:migration:create` | Create a new migration |
| `pnpm lint` | Type-check, ESLint, Prettier |

## Project Structure (high level)

- `src/` — NestJS app: `auth`, `issuer`, `user`, `ipfs`, `mail`, server bootstrap
- `lib/` — Shared utilities: hashing, random (e.g. UUID), helpers, types
- `src/issuer/` — Issuer/customer controllers, IssuerService, HederaClient, issue/account entities
- `src/auth/` — Auth controller and service (email OTP + JWT)
