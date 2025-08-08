
import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { z } from 'zod';
import { ObjectId } from 'mongodb';

const updateReviewSchema = z.object({
  authorReply: z.string().min(10, 'Reply must be at least 10 characters.'),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: 'Invalid review ID' }, { status: 400 });
    }

    const body = await req.json();
    const validation = updateReviewSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ message: 'Invalid input', errors: validation.error.flatten().fieldErrors }, { status: 400 });
    }

    const { authorReply } = validation.data;

    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection('reviews').findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { authorReply: authorReply } },
      { returnDocument: 'after' }
    );

    if (!result) {
      return NextResponse.json({ message: 'Review not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Review updated successfully', review: result }, { status: 200 });

  } catch (error) {
    console.error('Update review error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
