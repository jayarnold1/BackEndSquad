import { prisma } from '../lib/prisma';

export class ReviewService {
  static async createReview(userId: string, data: any) {
    const { doctorId, rating, comment } = data;

    // 1. Create the review
    const review = await prisma.review.create({
      data: {
        userId,
        doctorId: parseInt(doctorId),
        rating: parseInt(rating),
        comment
      },
      include: {
        user: { select: { fullName: true } }
      }
    });

    // 2. Recalculate doctor's average rating
    await this.recalculateDoctorRating(parseInt(doctorId));

    return review;
  }

  static async getDoctorReviews(doctorId: number) {
    return await prisma.review.findMany({
      where: { doctorId },
      include: {
        user: { select: { fullName: true, profileImage: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async updateReview(id: number, userId: string, data: any) {
    const review = await prisma.review.findUnique({ where: { id } });

    if (!review) throw new Error('Review not found');
    if (review.userId !== userId) throw new Error('Access denied');

    const { rating, comment } = data;

    const updatedReview = await prisma.review.update({
      where: { id },
      data: {
        rating: rating ? parseInt(rating) : undefined,
        comment
      }
    });

    await this.recalculateDoctorRating(review.doctorId);

    return updatedReview;
  }

  static async deleteReview(id: number, userId: string) {
    const review = await prisma.review.findUnique({ where: { id } });

    if (!review) throw new Error('Review not found');
    if (review.userId !== userId) throw new Error('Access denied');

    await prisma.review.delete({
      where: { id }
    });

    await this.recalculateDoctorRating(review.doctorId);
  }

  private static async recalculateDoctorRating(doctorId: number) {
    const doctorReviews = await prisma.review.findMany({
      where: { doctorId }
    });

    if (doctorReviews.length === 0) {
      await prisma.doctor.update({
        where: { id: doctorId },
        data: { rating: 0, reviewCount: 0 }
      });
      return;
    }

    const totalRating = doctorReviews.reduce((acc, curr) => acc + curr.rating, 0);
    const averageRating = totalRating / doctorReviews.length;

    await prisma.doctor.update({
      where: { id: doctorId },
      data: {
        rating: averageRating,
        reviewCount: doctorReviews.length
      }
    });
  }
}
