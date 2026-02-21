import { Migration } from '@mikro-orm/migrations';

export class Migration20260219063719 extends Migration {

  async up(): Promise<void> {
    this.addSql('alter table "verification_code" alter column "id" type bigint using ("id"::bigint);');
  }

  async down(): Promise<void> {
    this.addSql('alter table "verification_code" alter column "id" type int using ("id"::int);');
  }

}
