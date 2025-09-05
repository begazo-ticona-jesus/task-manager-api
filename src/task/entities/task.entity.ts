import { ColumnBoard } from '../../column-board/entities/column-board.entity';
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity('task')
export class Task {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'varchar',
    nullable: false,
    length: 100,
  })
  title: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  description: string;

  @ManyToOne(() => ColumnBoard, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'column_board_id' })
  column: ColumnBoard;

  @Column({
    type: 'int',
    nullable: false,
  })
  orderOnColumn: number;
}
