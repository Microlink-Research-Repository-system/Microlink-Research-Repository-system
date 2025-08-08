
import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { z } from 'zod';
import { ObjectId } from 'mongodb';
import { SubmissionEditSchema } from '@/models/Submission';

const updateStatusSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  rejectionReason: z.string().optional(),
});

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: 'Invalid submission ID' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Atomically find the document and increment the views count
    const submission = await db.collection('submissions').findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $inc: { views: 1 } },
        { returnDocument: 'after' }
    );
    
    if (!submission) {
        return NextResponse.json({ message: 'Submission not found' }, { status: 404 });
    }

    return NextResponse.json({ submission }, { status: 200 });

  } catch (error) {
    console.error('Get submission error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const { id } = params;
        if (!ObjectId.isValid(id)) {
            return NextResponse.json({ message: 'Invalid submission ID' }, { status: 400 });
        }
        
        const formData = await req.formData();
        const file = formData.get('file') as File | null;
        const featuredImage = formData.get('featuredImage') as File | null;

        const dataToValidate = {
            title: formData.get('title'),
            abstract: formData.get('abstract'),
            keywords: formData.get('keywords'),
            authorId: formData.get('authorId'),
            authorName: formData.get('authorName'),
            // Pass the file object directly for validation, not a FileList
            ...(file && file.size > 0 && { file: file }),
            ...(featuredImage && featuredImage.size > 0 && { featuredImage: featuredImage }),
        };

        const validatedData = SubmissionEditSchema.safeParse(dataToValidate);

        if (!validatedData.success) {
            console.error('Validation Errors:', validatedData.error.flatten().fieldErrors);
            return NextResponse.json({ message: 'Invalid input', errors: validatedData.error.flatten().fieldErrors }, { status: 400 });
        }

        const { title, abstract, keywords } = validatedData.data;

        const updateData: any = {
            title,
            abstract,
            keywords: keywords.split(',').map(k => k.trim()),
            status: 'pending', // Re-set to pending for re-approval
        };

        if (validatedData.data.file) {
            const file = validatedData.data.file;
            const fileBuffer = await file.arrayBuffer();
            updateData.fileData = Buffer.from(fileBuffer).toString('base64');
            updateData.fileName = file.name;
            updateData.fileType = file.type;
            updateData.fileSize = file.size;
        }

        if (validatedData.data.featuredImage) {
            const image = validatedData.data.featuredImage;
            const imageBuffer = await image.arrayBuffer();
            const imageMimeType = image.type;
            updateData.featuredImage = `data:${imageMimeType};base64,${Buffer.from(imageBuffer).toString('base64')}`;
        }
        
        const client = await clientPromise;
        const db = client.db();

        const result = await db.collection('submissions').updateOne(
            { _id: new ObjectId(id) },
            { $set: updateData }
        );

        if (result.matchedCount === 0) {
            return NextResponse.json({ message: 'Submission not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Submission updated successfully' }, { status: 200 });

    } catch (error) {
        console.error('Update submission error:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}


export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: 'Invalid submission ID' }, { status: 400 });
    }

    const body = await req.json();
    const validation = updateStatusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ message: 'Invalid input', errors: validation.error.flatten().fieldErrors }, { status: 400 });
    }

    const { status, rejectionReason } = validation.data;

    const client = await clientPromise;
    const db = client.db();
    
    let updateOperation: any;

    if (status === 'rejected') {
        if (!rejectionReason || rejectionReason.length < 10) {
            return NextResponse.json({ message: 'A rejection reason of at least 10 characters is required.'}, { status: 400 });
        }
        updateOperation = { 
            $set: { 
                status: 'rejected', 
                rejectionReason: rejectionReason,
                rejectedAt: new Date() 
            } 
        };
    } else { // status === 'approved'
        updateOperation = {
            $set: {
                status: 'approved',
                approvedAt: new Date()
            },
            $unset: {
                rejectionReason: ""
            }
        };
    }

    const result = await db.collection('submissions').findOneAndUpdate(
      { _id: new ObjectId(id) },
      updateOperation,
      { returnDocument: 'after', projection: { fileData: 0 } }
    );
    
    if (!result) {
        return NextResponse.json({ message: 'Submission not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Submission status updated successfully', submission: result }, { status: 200 });

  } catch (error) {
    console.error('Update submission error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: 'Invalid submission ID' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection('submissions').deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ message: 'Submission not found' }, { status: 404 });
    }

    // Also delete associated reviews
    await db.collection('reviews').deleteMany({ submissionId: new ObjectId(id) });

    return NextResponse.json({ message: 'Submission deleted successfully' }, { status: 200 });

  } catch (error) {
    console.error('Delete submission error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
