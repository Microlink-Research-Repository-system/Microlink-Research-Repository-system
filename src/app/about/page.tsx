
'use client';

import React from 'react';
import { Briefcase, School, Target, Users, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';

const teamMembers = [
    { name: 'Furtuna Abera', role: 'President' },
    { name: 'Bethelhem Niguse', role: 'Dean of Research' },
    { name: 'Kemila Mohammed', role: 'Head of Computer Science' },
    { name: 'Rahwa Amaha', role: 'Head of Information Technology' },
    { name: 'Tsion Anteneh', role: 'Lead Repository Administrator' },
];

export default function AboutPage() {
  return (
    <div className="bg-background text-foreground">
      <section className="py-20 bg-primary/5">
        <div className="container mx-auto px-6 text-center">
          <School className="mx-auto h-16 w-16 text-primary" />
          <h1 className="text-4xl md:text-5xl font-bold font-headline mt-4">About Microlink IT College</h1>
          <p className="text-lg text-muted-foreground mt-4 max-w-3xl mx-auto">
            Pioneering the future of technology and innovation through dedicated research and academic excellence in Ethiopia.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
               <h2 className="text-3xl font-bold font-headline">Our Story</h2>
               <p className="text-muted-foreground">
                Founded in 2005, Microlink Information Technology College has been at the forefront of technological education in the region. Our mission is to empower students with the knowledge, skills, and ethical framework to become leaders in the ever-evolving world of IT. The Microlink Repository Hub was established to foster a vibrant research community, enabling our students and faculty to share their work with a global audience.
               </p>
               <p className="text-muted-foreground">
                We believe in the power of open access to information and collaboration to solve complex problems and drive innovation forward.
               </p>
            </div>
            <div className="relative w-52 h-52 rounded-lg overflow-hidden shadow-lg mx-auto">
                <Image 
                    src="https://media.licdn.com/dms/image/v2/C4E0BAQHKmJS6EROU3g/company-logo_200_200/company-logo_200_200/0/1630612345164?e=2147483647&v=beta&t=EIySEFVmHuefibYC1mGT-uXKK9ShQPm_Tf4yGWdiAO0"
                    alt="Microlink IT College building"
                    fill
                    className="object-cover"
                />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-8">
            <Card>
              <CardHeader className="flex flex-row items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-md">
                    <Target className="w-8 h-8 text-primary" />
                </div>
                <CardTitle>Our Mission</CardTitle>
              </CardHeader>
              <CardContent>
                To provide accessible, high-quality education in information technology, fostering innovation and producing ethical, competent professionals who can contribute to global technological advancement.
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center gap-4">
                 <div className="p-3 bg-primary/10 rounded-md">
                    <Eye className="w-8 h-8 text-primary" />
                </div>
                <CardTitle>Our Vision</CardTitle>
              </CardHeader>
              <CardContent>
                To be a leading center of excellence in IT education and research, recognized for our innovative teaching methods, impactful research, and our commitment to the success of our students.
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      
      <section className="py-16">
        <div className="container mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold font-headline mb-12">Meet Our Leadership</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
                {teamMembers.map((member) => (
                    <div key={member.name} className="flex flex-col items-center">
                        <h3 className="text-xl font-semibold">{member.name}</h3>
                        <p className="text-muted-foreground">{member.role}</p>
                    </div>
                ))}
            </div>
        </div>
      </section>

    </div>
  );
}
