
import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: 'Invalid submission ID' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection('submissions').updateOne(
      { _id: new ObjectId(id) },
      { $inc: { downloads: 1 } }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ message: 'Submission not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Download count updated' }, { status: 200 });

  } catch (error) {
    console.error('Update download count error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
