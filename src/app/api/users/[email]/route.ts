import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { z } from 'zod';
import { ObjectId } from 'mongodb';

const updateUserSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
});

export async function PATCH(req: NextRequest, { params }: { params: { email: string } }) {
  try {
    const { email: idNumber } = params;
    
    const body = await req.json();
    const validation = updateUserSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ message: 'Invalid input', errors: validation.error.flatten().fieldErrors }, { status: 400 });
    }
    
    const { fullName } = validation.data;

    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection('users').findOneAndUpdate(
      { idNumber: idNumber },
      { $set: { fullName } },
      { returnDocument: 'after', projection: { password: 0 } }
    );
    
    if (!result) {
        return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'User updated successfully', user: result }, { status: 200 });

  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
