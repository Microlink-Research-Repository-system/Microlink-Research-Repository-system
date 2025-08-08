
import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ReviewSchema } from '@/models/Review';
import { z } from 'zod';
import { ObjectId } from 'mongodb';


export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = ReviewSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ message: 'Invalid input', errors: validation.error.flatten().fieldErrors }, { status: 400 });
    }

    const { submissionId, ...reviewData } = validation.data;
    
    const client = await clientPromise;
    const db = client.db();
    
    const newReview = {
        ...reviewData,
        submissionId: new ObjectId(submissionId),
        createdAt: new Date(),
    }

    await db.collection('reviews').insertOne(newReview);

    return NextResponse.json({ message: 'Review submitted successfully' }, { status: 201 });
  } catch (error) {
    console.error('Submit review error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const authorId = searchParams.get('authorId');
        const reviewerId = searchParams.get('reviewerId');

        const client = await clientPromise;
        const db = client.db();

        const query: { authorId?: string; reviewerId?: string } = {};
        if (authorId) {
            query.authorId = authorId;
        } else if (reviewerId) {
            query.reviewerId = reviewerId;
        } else {
             return NextResponse.json({ message: 'An author or reviewer ID is required' }, { status: 400 });
        }


        const reviews = await db.collection('reviews').find(query).sort({ createdAt: -1 }).toArray();

        return NextResponse.json({ reviews }, { status: 200 });

    } catch (error) {
        console.error('Failed to fetch reviews:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}
