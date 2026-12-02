
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

import { User } from '../../users/entities/user.entity.js';
import { Games } from '../../games/entities/game.entity.js';

@Entity('library_items')
@Index(
  'IDX_library_items_user_game_unique',
  ['userId', 'gameId'],
  { unique: true },
)
export class LibraryItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'uuid' })
  gameId: string;

  @ManyToOne(() => Games, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'gameId' })
  game: Games;

  @CreateDateColumn()
  acquiredAt: Date;
}
