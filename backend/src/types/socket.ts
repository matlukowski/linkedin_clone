import { Socket as SocketIOSocket } from 'socket.io';
import { IUser } from '../models/Users';

export interface CustomSocket extends SocketIOSocket {
  userId: string;
  user: IUser;
}