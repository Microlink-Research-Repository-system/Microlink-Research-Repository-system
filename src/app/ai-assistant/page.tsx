
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Bot, Loader2, User, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { assistantFlow } from '@/ai/flows/assistant';
import { useAuth } from '@/context/auth-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

const AssistantPageContent = () => {
    const { user, isLoading: isAuthLoading } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();

    const getInitialMessage = () => {
        const source = searchParams.get('source');
        const title = searchParams.get('title');
        const author = searchParams.get('author');

        if (source === 'research' && title && author) {
            return `Hello! I see you're interested in "${title}" by ${author}. How can I help you with this research?`;
        }
        return "Hello! How can I help you explore the research repository today?";
    }

    const [messages, setMessages] = React.useState<ChatMessage[]>([
        { role: 'assistant', content: getInitialMessage() }
    ]);
    const [input, setInput] = React.useState('');
    const [isChatLoading, setIsChatLoading] = React.useState(false);
    const messagesEndRef = React.useRef<HTMLDivElement>(null);

     const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

     const getInitials = (name: string) => {
        if (!name) return '';
        const names = name.split(' ');
        return names.map(n => n[0]).join('').toUpperCase();
    }

     React.useEffect(() => {
        // Scroll to bottom when messages change
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage: ChatMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        
        const currentInput = input;
        setInput('');
        setIsChatLoading(true);

        try {
            const assistantResponse = await assistantFlow({ query: currentInput });
            const assistantMessage: ChatMessage = { role: 'assistant', content: assistantResponse };
            setMessages(prev => [...prev, assistantMessage]);
        } catch (error) {
            const errorMessage: ChatMessage = { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsChatLoading(false);
        }
    };
    
    if (isAuthLoading) {
        return (
            <div className="flex-1 flex justify-center items-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        )
    }

    if (!user) {
        return (
             <div className="flex-1 flex justify-center items-center p-4">
                <Card className="w-full max-w-md text-center">
                    <CardHeader>
                        <CardTitle>Authentication Required</CardTitle>
                        <CardDescription>
                            You must be logged in to use the AI Assistant.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                        <Button asChild>
                            <Link href="/login">
                                <User className="mr-2" /> Login
                            </Link>
                        </Button>
                        <Button asChild variant="outline">
                             <Link href="/signup">
                                <UserPlus className="mr-2" /> Sign Up
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="flex-1 flex justify-center items-stretch p-4">
            <Card className="w-full max-w-3xl flex flex-col shadow-2xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Bot /> AI Assistant</CardTitle>
                    <CardDescription>Ask me anything about the research in our repository.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow overflow-y-auto pr-4 space-y-4">
                    {messages.map((message, index) => (
                        <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                             {message.role === 'assistant' && (
                                <Avatar className="w-8 h-8">
                                    <div className="flex items-center justify-center w-full h-full rounded-full bg-primary text-primary-foreground">
                                        <Bot className="w-5 h-5" />
                                    </div>
                                </Avatar>
                            )}
                            <div className={`rounded-lg p-3 max-w-[80%] ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                <p className="whitespace-pre-wrap">{message.content}</p>
                            </div>
                            {message.role === 'user' && user && (
                                <Avatar className="w-8 h-8">
                                     <AvatarImage src={`https://avatar.vercel.sh/${user.idNumber}.png`} alt={user.fullName} />
                                    <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
                                </Avatar>
                            )}
                        </div>
                    ))}
                    {isChatLoading && (
                         <div className="flex items-start gap-3">
                             <Avatar className="w-8 h-8">
                                <div className="flex items-center justify-center w-full h-full rounded-full bg-primary text-primary-foreground">
                                    <Bot className="w-5 h-5" />
                                </div>
                            </Avatar>
                            <div className="rounded-lg p-3 bg-muted flex items-center gap-2">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Thinking...</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </CardContent>
                <div className="p-4 border-t">
                    <div className="relative">
                        <Textarea
                            placeholder="Type your message here..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            rows={1}
                            className="pr-20 min-h-[40px]"
                            disabled={isChatLoading}
                        />
                        <Button
                            onClick={handleSend}
                            disabled={isChatLoading || !input.trim()}
                            className="absolute right-2 top-1/2 -translate-y-1/2"
                            size="sm"
                        >
                            {isChatLoading ? 'Sending...' : 'Send'}
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
}


export default function AiAssistantPage() {
    return (
        <React.Suspense fallback={<div>Loading...</div>}>
            <AssistantPageContent />
        </React.Suspense>
    )
}
