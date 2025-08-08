import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { UserSchema } from '@/models/User';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // We only validate the shape here, the final role validation happens later
    const validation = UserSchema.omit({ role: true, email: true }).merge(z.object({ 
        role: z.enum(['user', 'author']),
        idNumber: z.string().min(1, 'ID Number is required'),
    })).safeParse(body);

    if (!validation.success) {
        return NextResponse.json({ message: 'Invalid input', errors: validation.error.flatten().fieldErrors }, { status: 400 });
    }
    
    const { fullName, idNumber, password, role } = validation.data;

    const client = await clientPromise;
    const db = client.db();

    const existingUser = await db.collection('users').findOne({ idNumber });
    if (existingUser) {
      return NextResponse.json({ message: 'User with this ID Number already exists' }, { status: 409 });
    }

    const userCount = await db.collection('users').countDocuments();
    const finalRole = userCount === 0 ? 'admin' : role;
    
    const hashedPassword = await bcrypt.hash(password, 10);

    await db.collection('users').insertOne({
      fullName,
      idNumber,
      password: hashedPassword,
      role: finalRole,
      createdAt: new Date(),
    });

    return NextResponse.json({ message: 'User created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
