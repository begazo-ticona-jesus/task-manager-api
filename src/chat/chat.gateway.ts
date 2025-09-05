import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { ChatService } from './chat.service';

@WebSocketGateway({
  cors: {
    origin: '*', // Config según frontend
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  constructor(private readonly chatService: ChatService) {}

  // Cuando un cliente se conecta
  handleConnection(client: Socket) {
    console.log(`Cliente conectado: ${client.id}`);
  }

  // Cuando un cliente se desconecta
  handleDisconnect(client: Socket) {
    console.log(`Cliente desconectado: ${client.id}`);
  }

  // Cliente se une a una sala (proyecto/board)
  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @MessageBody() data: { projectId: number; userId: number },
    @ConnectedSocket() client: Socket,
  ) {
    const roomName = `project_${data.projectId}`;
    await client.join(roomName);

    client.emit('joinedRoom', {
      message: `Te uniste al chat del proyecto ${data.projectId}`,
      room: roomName,
    });

    // Notificar a otros usuarios
    client.to(roomName).emit('userJoined', {
      userId: data.userId,
      message: `Usuario ${data.userId} se unió al chat`,
    });
  }

  // Enviar mensaje
  @SubscribeMessage('sendMessage')
  async handleMessage(
    @MessageBody()
    data: {
      projectId: number;
      userId: number;
      message: string;
    },
    @ConnectedSocket() client: Socket,
  ) {
    // Guardar mensaje en BD
    const savedMessage = await this.chatService.saveMessage(data);

    const roomName = `project_${data.projectId}`;

    // Enviar a todos en la sala
    client.to(roomName).emit('newMessage', {
      id: savedMessage.id,
      userId: data.userId,
      message: data.message,
    });
  }

  // Notificación de usuario escribiendo
  @SubscribeMessage('typing')
  handleTyping(
    @MessageBody() data: { projectId: number; userId: number; isTyping: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    const roomName = `project_${data.projectId}`;
    client.to(roomName).emit('userTyping', data);
  }
}
