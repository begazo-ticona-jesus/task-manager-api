import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from './entities/message.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
  ) {}

  async saveMessage(data: {
    projectId: number;
    userId: number;
    message: string;
  }): Promise<Message> {
    const message = this.messageRepository.create({
      content: data.message,
      sender: { id: data.userId },
      project: { id: data.projectId },
    });

    return await this.messageRepository.save(message);
  }

  async getProjectMessages(projectId: number, limit: number = 50): Promise<Message[]> {
    return await this.messageRepository.find({
      where: { project: { id: projectId } },
      relations: ['user', 'task'],
      order: { id: 'DESC' },
      take: limit,
    });
  }
}
