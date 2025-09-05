import { Board } from '../../board/entities/board.entity';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, Unique } from 'typeorm';

@Entity('column_board')
@Unique('UQ_column_board_title', ['title'])
export class ColumnBoard {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'varchar',
    nullable: false,
    length: 100,
  })
  title: string;

  @Column({
    type: 'int',
    nullable: false,
  })
  orderOnBoard: number;

  @ManyToOne(() => Board, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'board_id' })
  board: Board;
}
