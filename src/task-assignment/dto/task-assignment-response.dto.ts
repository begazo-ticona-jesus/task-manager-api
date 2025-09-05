import { Expose, Type } from 'class-transformer';
import { Task } from '../../task/entities/task.entity';
import { User } from '../../user/entities/user.entity';

export class TaskAssignmentResponseDto {
  @Expose()
  id: number;

  @Expose()
  @Type(() => Task)
  task: Task;

  @Expose()
  @Type(() => User)
  user: User;
}
