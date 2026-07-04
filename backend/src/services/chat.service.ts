import { prisma } from '../lib/prisma';

export class ChatService {
  static async sendMessage(senderId: string, receiverId: string | null, message: string) {
    let finalReceiverId = receiverId;
    
    if (!finalReceiverId) {
      const admin = await prisma.user.findFirst({
        where: { role: 'ADMIN' }
      });
      if (!admin) throw new Error('No admin available to receive message');
      finalReceiverId = admin.id;
    }

    const newMessage = await prisma.message.create({
      data: {
        senderId,
        receiverId: finalReceiverId,
        message,
        messageType: 'text'
      },
      include: {
        sender: {
          select: { fullName: true, role: true }
        }
      }
    });

    const sender = await prisma.user.findUnique({ where: { id: senderId } });
    const receiver = await prisma.user.findUnique({ where: { id: finalReceiverId } });

    if (sender?.role === 'USER' && receiver?.role === 'DOCTOR') {
      setTimeout(async () => {
        try {
          await prisma.message.create({
            data: {
              senderId: finalReceiverId!,
              receiverId: senderId,
              message: `Halo ${sender.fullName}! Terima kasih telah menghubungi saya. Saya akan segera meninjau pesan Anda dan memberikan tanggapan medis yang sesuai. Mohon tunggu sebentar.`,
              messageType: 'text'
            }
          });
        } catch (err) {
          console.error('Failed to send auto-reply:', err);
        }
      }, 1000); 
    }

    return newMessage;
  }

  static async getChatHistory(userId1: string, userId2: string) {
    await prisma.message.updateMany({
      where: {
        senderId: userId2,
        receiverId: userId1,
        isRead: false
      },
      data: { isRead: true }
    });

    return await prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId1, receiverId: userId2 },
          { senderId: userId2, receiverId: userId1 }
        ]
      },
      orderBy: { createdAt: 'asc' },
      include: {
        sender: {
          select: { fullName: true, role: true, profileImage: true }
        }
      }
    });
  }

  static async getDoctorChatList(doctorId: string) {
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { receiverId: doctorId },
          { senderId: doctorId }
        ]
      },
      orderBy: { createdAt: 'desc' },
      include: {
        sender: { select: { id: true, fullName: true, role: true, profileImage: true } },
        receiver: { select: { id: true, fullName: true, role: true, profileImage: true } }
      }
    });

    const participants = new Map();
    messages.forEach(m => {
      const otherUser = m.senderId === doctorId ? m.receiver : m.sender;
      if (otherUser && !participants.has(otherUser.id)) {
        participants.set(otherUser.id, otherUser);
      }
    });

    return Array.from(participants.values());
  }

  static async getAdminChatList() {
    const messages = await prisma.message.findMany({
      distinct: ['senderId'],
      where: {
        sender: { role: 'USER' }
      },
      include: {
        sender: {
          select: { id: true, fullName: true, email: true, profileImage: true }
        }
      }
    });
    return messages.map(m => m.sender);
  }

  static async markAsRead(receiverId: string, senderId: string) {
    return await prisma.message.updateMany({
      where: {
        senderId,
        receiverId,
        isRead: false
      },
      data: { isRead: true }
    });
  }

  static async getCSList() {
    return await prisma.user.findMany({
      where: { role: 'ADMIN' },
      select: { id: true, fullName: true, profileImage: true, role: true }
    });
  }
}
