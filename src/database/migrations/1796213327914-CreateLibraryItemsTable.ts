
import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateLibraryItemsTable1796213327914
  implements MigrationInterface
{
  name = 'CreateLibraryItemsTable1796213327914';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "library_items" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL,
        "gameId" uuid NOT NULL,
        "acquiredAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_library_items"
          PRIMARY KEY ("id"),
        CONSTRAINT "FK_library_items_user"
          FOREIGN KEY ("userId")
          REFERENCES "users"("id")
          ON DELETE CASCADE,
        CONSTRAINT "FK_library_items_game"
          FOREIGN KEY ("gameId")
          REFERENCES "games"("id")
          ON DELETE RESTRICT
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_library_items_user_game_unique"
      ON "library_items" ("userId", "gameId")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE "library_items"
    `);
  }
}
