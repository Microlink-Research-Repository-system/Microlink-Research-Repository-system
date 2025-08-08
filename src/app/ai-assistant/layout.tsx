

'use client';

import * as React from 'react';

export default function AiAssistantLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 flex flex-col bg-primary/5">
        {children}
      </main>
    </div>
  );
}
