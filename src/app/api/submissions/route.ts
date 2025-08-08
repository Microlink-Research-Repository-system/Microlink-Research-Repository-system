
'use server';

import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { SubmissionPostSchema } from '@/models/Submission';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    
    const file = formData.get('file') as File | null;
    const featuredImage = formData.get('featuredImage') as File | null;

    const dataToValidate = {
      title: formData.get('title'),
      abstract: formData.get('abstract'),
      keywords: formData.get('keywords'),
      authorId: formData.get('authorId'),
      authorName: formData.get('authorName'),
      // Pass the file object directly for validation
      ...(file && { file: file }),
      ...(featuredImage && featuredImage.size > 0 && { featuredImage: featuredImage }),
    };
    
    const validatedData = SubmissionPostSchema.safeParse(dataToValidate);

    if (!validatedData.success) {
      console.error('Validation Errors:', validatedData.error.flatten().fieldErrors);
      return NextResponse.json({ message: 'Invalid input', errors: validatedData.error.flatten().fieldErrors }, { status: 400 });
    }

    const { title, abstract, keywords, authorId, authorName, file: validatedFile, featuredImage: validatedImage } = validatedData.data;

    const fileBuffer = await validatedFile.arrayBuffer();
    const fileData = Buffer.from(fileBuffer).toString('base64');

    let featuredImageData;
    if (validatedImage) {
        const imageBuffer = await validatedImage.arrayBuffer();
        const imageMimeType = validatedImage.type;
        featuredImageData = `data:${imageMimeType};base64,${Buffer.from(imageBuffer).toString('base64')}`;
    }

    const submissionData = {
      title,
      abstract,
      keywords: keywords.split(',').map(k => k.trim()),
      authorId,
      authorName,
      fileName: validatedFile.name,
      fileType: validatedFile.type,
      fileSize: validatedFile.size,
      fileData,
      featuredImage: featuredImageData,
      status: 'pending' as const,
      createdAt: new Date(),
      views: 0,
      downloads: 0,
    };

    const client = await clientPromise;
    const db = client.db();

    await db.collection('submissions').insertOne(submissionData);

    return NextResponse.json({ message: 'Submission created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Submission error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const authorId = searchParams.get('authorId');
        const status = searchParams.get('status');

        const client = await clientPromise;
        const db = client.db();

        const query: { authorId?: string, status?: string } = {};
        if (authorId) {
            query.authorId = authorId;
        }
        if (status) {
            query.status = status;
        }

        const submissions = await db.collection('submissions').find(query, {
          projection: { fileData: 0 } // Exclude fileData from list view
        }).sort({ createdAt: -1 }).toArray();

        return NextResponse.json({ submissions }, { status: 200 });

    } catch (error) {
        console.error('Failed to fetch submissions:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}
