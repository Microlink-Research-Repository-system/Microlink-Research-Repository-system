import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { z } from 'zod';
import { ObjectId } from 'mongodb';

const bookmarkSchema = z.object({
  userId: z.string(),
  itemId: z.string(),
  isBookmarked: z.boolean(),
});

const getBookmarkSchema = z.object({
    userId: z.string(),
});

// GET user's bookmarks
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const validatedParams = getBookmarkSchema.safeParse({
            userId: searchParams.get('userId'),
        });
        
        if (!validatedParams.success) {
            return NextResponse.json({ message: 'Invalid input', errors: validatedParams.error.flatten().fieldErrors }, { status: 400 });
        }
        
        const { userId } = validatedParams.data;
        
        const client = await clientPromise;
        const db = client.db();

        const user = await db.collection('users').findOne({ idNumber: userId });
        if (!user) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }

        const bookmarks = user.bookmarks || [];

        return NextResponse.json({ bookmarks }, { status: 200 });

    } catch (error) {
        console.error('Get bookmarks error:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}


// POST to add/remove a bookmark
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = bookmarkSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ message: 'Invalid input', errors: validation.error.flatten().fieldErrors }, { status: 400 });
    }

    const { userId, itemId, isBookmarked } = validation.data;

    const client = await clientPromise;
    const db = client.db();

    const updateOperation = isBookmarked
      ? { $addToSet: { bookmarks: itemId } }
      : { $pull: { bookmarks: itemId } };

    const result = await db.collection('users').updateOne(
      { idNumber: userId },
      updateOperation
    );

    if (result.matchedCount === 0) {
        return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Bookmark updated successfully' }, { status: 200 });

  } catch (error) {
    console.error('Bookmark error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
