
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { UploadCloud, File as FileIcon, X, Loader2, Image as ImageIcon, ArrowLeft, RefreshCw } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/auth-context';
import { useSearchParams, useRouter } from 'next/navigation';
import { SubmissionPostSchema, SubmissionEditSchema, Submission } from '@/models/Submission';
import Link from 'next/link';

export default function UploadPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const router = useRouter();
    const searchParams = useSearchParams();
    const editId = searchParams.get('edit');

    const [isLoading, setIsLoading] = React.useState(false);
    const [isFetchingData, setIsFetchingData] = React.useState(!!editId);
    
    // The client-side schema still expects a FileList for the form hook
    const clientSidePostSchema = SubmissionPostSchema.extend({
        file: z.instanceof(FileList).refine(files => files.length > 0, 'File is required.'),
        featuredImage: z.instanceof(FileList).optional(),
    });
    const clientSideEditSchema = clientSidePostSchema.extend({
        file: z.instanceof(FileList).optional()
    });

    const formSchema = editId ? clientSideEditSchema : clientSidePostSchema;

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: "",
            abstract: "",
            keywords: "",
            file: undefined,
            featuredImage: undefined,
        },
    });

    React.useEffect(() => {
        if (editId) {
            const fetchSubmissionData = async () => {
                setIsFetchingData(true);
                try {
                    const response = await fetch(`/api/submissions/${editId}`);
                    if (!response.ok) throw new Error('Failed to fetch submission data.');
                    const { submission }: { submission: Submission } = await response.json();
                    
                    form.reset({
                        title: submission.title,
                        abstract: submission.abstract,
                        keywords: submission.keywords.join(', '),
                        file: undefined, // FileList cannot be recreated, user must re-upload if they want to change it
                        featuredImage: undefined,
                    });
                } catch (error) {
                    toast({
                        variant: 'destructive',
                        title: 'Error',
                        description: 'Could not load publication data for editing.',
                    });
                    router.push('/dashboard/author/submissions');
                } finally {
                    setIsFetchingData(false);
                }
            };
            fetchSubmissionData();
        }
    }, [editId, form, router, toast]);

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        if (!user) {
            toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to submit.' });
            return;
        }

        setIsLoading(true);
        const formData = new FormData();
        formData.append('title', values.title);
        formData.append('abstract', values.abstract);
        formData.append('keywords', values.keywords);
        
        if (values.file && values.file.length > 0) {
            formData.append('file', values.file[0]);
        }
        if (values.featuredImage && values.featuredImage.length > 0) {
            formData.append('featuredImage', values.featuredImage[0]);
        }
        
        formData.append('authorId', user.idNumber);
        formData.append('authorName', user.fullName);

        try {
            const url = editId ? `/api/submissions/${editId}` : '/api/submissions';
            const method = editId ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                body: formData,
            });

            if (response.ok) {
                toast({
                    title: 'Success!',
                    description: `Your submission has been ${editId ? 'updated' : 'sent for review'}.`,
                });
                router.push('/dashboard/author/submissions');
            } else {
                const errorData = await response.json();
                toast({
                    variant: 'destructive',
                    title: 'Submission Failed',
                    description: errorData.message || 'An unexpected error occurred.',
                });
            }
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'An unexpected error occurred. Please try again.',
            });
        } finally {
            setIsLoading(false);
        }
    };
    
    const documentFile = form.watch('file');
    const displayDocumentFile = documentFile && documentFile.length > 0 ? documentFile[0] : null;

    const featuredImageFile = form.watch('featuredImage');
    const displayImageFile = featuredImageFile && featuredImageFile.length > 0 ? featuredImageFile[0] : null;

    const renderFileInput = (
        name: "file" | "featuredImage",
        label: string,
        description: string,
        displayFile: File | null,
        accept: string,
        required: boolean
    ) => (
         <FormField
            control={form.control}
            name={name}
            render={({ field: { onChange, value, ...rest }}) => (
                <FormItem>
                    <FormLabel>{label} {editId && '(Leave blank to keep existing)'}</FormLabel>
                    <FormControl>
                        <div className="flex items-center justify-center w-full">
                            <label htmlFor={`${name}-upload`} className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted`}>
                                {displayFile ? (
                                     <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <div className="flex items-center gap-2 bg-background border rounded-lg p-2">
                                            {name === 'file' ? <FileIcon className="w-6 h-6 text-primary" /> : <ImageIcon className="w-6 h-6 text-primary" />}
                                            <span className="text-sm font-medium">{displayFile.name}</span>
                                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => {
                                                e.preventDefault();
                                                form.setValue(name, undefined, { shouldValidate: true });
                                            }}>
                                                <X className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
                                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                        <p className="text-xs text-muted-foreground">{description}</p>
                                    </div>
                                )}
                                <Input 
                                    id={`${name}-upload`}
                                    type="file" 
                                    className="hidden"
                                    accept={accept}
                                    {...rest}
                                    onChange={(e) => {
                                        onChange(e.target.files && e.target.files.length > 0 ? e.target.files : undefined);
                                    }}
                                />
                            </label>
                        </div> 
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
    );
    
    if (isFetchingData) {
        return (
             <div className="flex items-center justify-center h-96">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
             </div>
        )
    }

    return (
        <div>
        <div className="flex items-center justify-between mb-6">
             <h1 className="text-3xl font-bold">{editId ? 'Edit Submission' : 'Upload New Submission'}</h1>
             {editId && (
                <Button asChild variant="outline">
                    <Link href="/dashboard/author/submissions">
                        <ArrowLeft className="mr-2" />
                        Cancel
                    </Link>
                </Button>
             )}
        </div>
        <Card>
            <CardHeader>
            <CardTitle>{editId ? 'Update Your Research' : 'Submit Your Research'}</CardTitle>
            <CardDescription>Fill out the form below to {editId ? 'update your submission' : 'submit your paper or article'}.</CardDescription>
            </CardHeader>
            <CardContent>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6">
                <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                                <Input placeholder="Enter the title of your research" {...field} required/>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="abstract"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Abstract</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Provide a brief abstract" rows={5} {...field} required/>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="keywords"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Keywords</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., AI, Machine Learning, Web Development" {...field} required/>
                            </FormControl>
                             <p className="text-sm text-muted-foreground">
                                Separate keywords with commas.
                            </p>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="grid md:grid-cols-2 gap-6">
                    {renderFileInput('file', 'Upload Document', 'PDF, DOCX, or TXT (MAX. 10MB)', displayDocumentFile, '.pdf,.doc,.docx,.txt', !editId)}
                    {renderFileInput('featuredImage', 'Featured Image (Optional)', 'PNG, JPG, GIF (MAX. 2MB)', displayImageFile, 'image/png,image/jpeg,image/gif', false)}
                </div>
                
                <div className="flex justify-end gap-2">
                <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {editId ? <><RefreshCw className="mr-2 h-4 w-4" /> Update Submission</> : 'Submit for Review'}
                </Button>
                </div>
            </form>
            </Form>
            </CardContent>
        </Card>
        </div>
    );
}
