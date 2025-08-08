
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Loader2, Search, ArrowLeft } from 'lucide-react';
import { RepositoryItem } from '@/components/repository-item';
import type { Submission } from '@/models/Submission';
import { Button } from '@/components/ui/button';

const SearchPageContent = () => {
    const searchParams = useSearchParams();
    const query = searchParams.get('q') || '';
    const category = searchParams.get('category') || '';
    
    const [items, setItems] = React.useState<Submission[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);

    React.useEffect(() => {
        const fetchItems = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const response = await fetch('/api/submissions?status=approved');
                if (!response.ok) {
                    throw new Error('Failed to fetch repository items');
                }
                const data = await response.json();
                setItems(data.submissions || []);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An unknown error occurred');
            } finally {
                setIsLoading(false);
            }
        };
        fetchItems();
    }, []);

    const filteredItems = React.useMemo(() => {
        return items.filter(item => {
            const matchesQuery = query 
                ? item.title.toLowerCase().includes(query.toLowerCase()) ||
                  item.authorName.toLowerCase().includes(query.toLowerCase()) ||
                  item.keywords.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
                : true;
            
            const matchesCategory = category
                ? item.keywords.some(k => k.toLowerCase() === category.toLowerCase())
                : true;

            return matchesQuery && matchesCategory;
        });
    }, [items, query, category]);
    
    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                </div>
            );
        }

        if (error) {
            return <p className="text-center text-destructive">{error}</p>;
        }

        if (filteredItems.length === 0) {
            return (
                <div className="text-center text-muted-foreground py-16">
                    <Search className="mx-auto h-12 w-12" />
                    <h2 className="mt-4 text-xl font-semibold">No Results Found</h2>
                    <p className='mb-6'>Your search for "{query || category}" did not match any documents.</p>
                     <Button asChild>
                        <Link href="/">
                            <ArrowLeft className="mr-2" />
                            Back to Home
                        </Link>
                    </Button>
                </div>
            );
        }

        return (
            <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {filteredItems.map(item => (
                    <RepositoryItem key={item._id} item={item} />
                ))}
            </div>
        );
    };

    return (
        <div className="container py-12">
            <h1 className="text-3xl font-bold tracking-tight mb-2">Search Results</h1>
            <p className="text-muted-foreground mb-8">
                {query && <>Showing results for: <strong className="text-foreground">"{query}"</strong></>}
                {category && <>Showing results for category: <strong className="text-foreground">"{category}"</strong></>}
            </p>
            {renderContent()}
        </div>
    );
};


export default function SearchPage() {
    return (
        // You need to wrap the component in a Suspense boundary because useSearchParams()
        // suspends the component rendering on the server.
        <React.Suspense fallback={
            <div className="flex justify-center items-center h-screen">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        }>
            <SearchPageContent />
        </React.Suspense>
    )
}
