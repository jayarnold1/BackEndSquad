import { prisma } from '../lib/prisma';

export class ForumService {
  static async createForum(data: any) {
    return await prisma.forum.create({
      data: {
        name: data.name,
        description: data.description,
        category: data.category
      }
    });
  }

  static async getAllForums() {
    return await prisma.forum.findMany({
      include: {
        _count: { select: { messages: true } }
      }
    });
  }

  static async getForumMessages(forumId: number) {
    return await prisma.forumMessage.findMany({
      where: { forumId },
      include: {
        user: { select: { fullName: true, profileImage: true, role: true } },
        _count: { select: { likes: true, replies: true } }
      },
      orderBy: { createdAt: 'asc' }
    });
  }

  static async sendMessage(forumId: number, userId: string, message: string, parentId?: number) {
    return await prisma.forumMessage.create({
      data: {
        forumId,
        userId,
        message,
        parentId: parentId ? Number(parentId) : null
      },
      include: {
        user: { select: { fullName: true } }
      }
    });
  }

  static async updateMessage(id: number, userId: string, message: string) {
    const msg = await prisma.forumMessage.findUnique({ where: { id } });
    if (!msg) throw new Error('Message not found');
    if (msg.userId !== userId) throw new Error('Access denied');

    return await prisma.forumMessage.update({
      where: { id },
      data: { message }
    });
  }

  static async deleteMessage(id: number, userId: string, role: string) {
    const msg = await prisma.forumMessage.findUnique({ where: { id } });
    if (!msg) throw new Error('Message not found');
    
    if (msg.userId !== userId && role !== 'ADMIN') throw new Error('Access denied');

    return await prisma.forumMessage.delete({
      where: { id }
    });
  }

  static async toggleLike(messageId: number, userId: string) {
    const existingLike = await prisma.forumMessageLike.findUnique({
      where: {
        messageId_userId: { messageId, userId }
      }
    });

    if (existingLike) {
      await prisma.forumMessageLike.delete({
        where: { id: existingLike.id }
      });
      return { liked: false };
    } else {
      await prisma.forumMessageLike.create({
        data: { messageId, userId }
      });
      return { liked: true };
    }
  }

  static async updateForum(id: number, data: any) {
    return await prisma.forum.update({
      where: { id },
      data
    });
  }

  static async deleteForum(id: number) {
    return await prisma.forum.delete({
      where: { id }
    });
  }

  static async getForumById(id: number) {
    const forum = await prisma.forum.findUnique({
      where: { id },
      include: {
        _count: { select: { messages: true } }
      }
    });

    if (!forum) throw new Error('Forum not found');

    // Count unique members (users who have sent at least one message)
    const uniqueMembers = await prisma.forumMessage.groupBy({
      by: ['userId'],
      where: { forumId: id }
    });

    return {
      ...forum,
      memberCount: uniqueMembers.length
    };
  }
}
