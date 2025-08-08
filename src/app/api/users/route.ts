
import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { z } from 'zod';
import { UserSchema } from '@/models/User';
import bcrypt from 'bcryptjs';

const roleEnum = z.enum(['admin', 'author', 'user']).optional();

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const roleParam = searchParams.get('role');
    
    const role = roleEnum.safeParse(roleParam);
    
    if (roleParam && !role.success) {
        return NextResponse.json({ message: 'Invalid role specified' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const query = role.success && role.data ? { role: role.data } : {};

    const users = await db.collection('users').find(query, {
        projection: { password: 0 } // Exclude password from the result
    }).sort({ createdAt: -1 }).toArray();

    return NextResponse.json({ users }, { status: 200 });

  } catch (error) {
    console.error('Failed to fetch users:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = UserSchema.safeParse(body);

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
    
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      fullName,
      idNumber,
      password: hashedPassword,
      role: role,
      createdAt: new Date(),
    };

    const result = await db.collection('users').insertOne(newUser);
    
    const insertedUser = {
      ...newUser,
      _id: result.insertedId,
    };
    
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...userWithoutPassword } = insertedUser;

    return NextResponse.json({ message: 'User created successfully', user: userWithoutPassword }, { status: 201 });
  } catch (error) {
    console.error('Create user error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
