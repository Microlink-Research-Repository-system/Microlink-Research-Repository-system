
import { z } from 'zod';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_FILE_TYPES = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];

// Base schema for validation, checking for a single File object
const fileSchema = z.any()
  .refine((file): file is File => file instanceof File, 'File is required.')
  .refine((file) => file.size <= MAX_FILE_SIZE, `Max file size is 10MB.`)
  .refine(
    (file) => ACCEPTED_FILE_TYPES.includes(file.type),
    ".pdf, .docx, and .txt files are accepted."
  );

const imageSchema = z.any()
  .refine((file): file is File => file instanceof File, 'Image is required.')
  .refine((file) => file.size <= MAX_IMAGE_SIZE, `Max image size is 2MB.`)
  .refine(
    (file) => ACCEPTED_IMAGE_TYPES.includes(file.type),
    ".jpg, .jpeg, .png, .gif, and .webp files are accepted."
  );


// Schema for creating a new submission, now simplified for server-side validation
export const SubmissionPostSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  abstract: z.string().min(1, 'Abstract is required'),
  keywords: z.string().min(1, 'Keywords are required'),
  authorId: z.string(),
  authorName: z.string().min(1),
  file: fileSchema,
  featuredImage: imageSchema.optional(),
});

// Schema for editing an existing submission
export const SubmissionEditSchema = SubmissionPostSchema.extend({
    file: fileSchema.optional(), // File is optional when editing
    featuredImage: imageSchema.optional(),
});


// Schema for data retrieved from DB (without file object)
export const SubmissionSchema = z.object({
  _id: z.string(),
  title: z.string(),
  abstract: z.string(),
  keywords: z.array(z.string()),
  authorId: z.string(),
  authorName: z.string(),
  fileName: z.string(),
  fileType: z.string(),
  fileSize: z.number(),
  fileData: z.string().optional(), // Base64 encoded file
  featuredImage: z.string().optional(), // Base64 encoded image or URL
  status: z.enum(['pending', 'approved', 'rejected']),
  rejectionReason: z.string().optional(),
  createdAt: z.string(),
  tag: z.enum(['TOP DOWNLOAD', 'FEATURED', 'NEW']).optional(),
  views: z.number().optional(),
  downloads: z.number().optional(),
});


export type Submission = z.infer<typeof SubmissionSchema>;
