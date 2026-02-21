import { Migration } from '@mikro-orm/migrations';

export class Migration20260219060436 extends Migration {

  async up(): Promise<void> {
    this.addSql('create table "user" ("id" uuid not null, "name" varchar(255) not null, "email" varchar(255) not null, "role" text check ("role" in (\'issuer\', \'customer\')) not null, "created_at" timestamptz(0) not null, constraint "user_pkey" primary key ("id"));');
    this.addSql('create index "user_role_index" on "user" ("role");');
    this.addSql('alter table "user" add constraint "user_email_role_unique" unique ("email", "role");');

    this.addSql('create table "issue" ("id" uuid not null, "title" varchar(255) not null, "token_metadata" jsonb not null, "consensus_metadata" jsonb null, "customer_id" uuid not null, "issuer_id" uuid not null, "created_at" timestamptz(0) not null, constraint "issue_pkey" primary key ("id"));');

    this.addSql('create table "account" ("id" uuid not null, "private_key" varchar(255) not null, "hedera_account_id" varchar(255) not null, "hedera_public_key" varchar(255) not null, "user_id" uuid not null, "created_at" timestamptz(0) not null, constraint "account_pkey" primary key ("id"));');
    this.addSql('alter table "account" add constraint "account_user_id_unique" unique ("user_id");');

    this.addSql('create table "verification_code" ("id" serial primary key, "value" varchar(255) not null, "email" varchar(255) not null, "role" varchar(255) not null, "created_at" timestamptz(0) not null, "deleted_at" timestamptz(0) null);');

    this.addSql('alter table "issue" add constraint "issue_customer_id_foreign" foreign key ("customer_id") references "user" ("id") on update cascade;');
    this.addSql('alter table "issue" add constraint "issue_issuer_id_foreign" foreign key ("issuer_id") references "user" ("id") on update cascade;');

    this.addSql('alter table "account" add constraint "account_user_id_foreign" foreign key ("user_id") references "user" ("id") on update cascade;');
  }

  async down(): Promise<void> {
    this.addSql('alter table "issue" drop constraint "issue_customer_id_foreign";');

    this.addSql('alter table "issue" drop constraint "issue_issuer_id_foreign";');

    this.addSql('alter table "account" drop constraint "account_user_id_foreign";');

    this.addSql('drop table if exists "user" cascade;');

    this.addSql('drop table if exists "issue" cascade;');

    this.addSql('drop table if exists "account" cascade;');

    this.addSql('drop table if exists "verification_code" cascade;');
  }

}
