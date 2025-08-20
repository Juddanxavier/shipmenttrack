'use client';

import { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { account } from '@/config/appwrite.config';

import { OAuthButtons } from './oauth-buttons';

// Helper UI text functions to keep component complexity low
function getEmailButtonText(isLoading: boolean, otpSent: boolean): string {
  if (isLoading && otpSent) return 'Verifying...';
  if (isLoading && !otpSent) return 'Sending OTP...';
  if (!isLoading && otpSent) return 'Verify OTP';
  return 'Send OTP';
}

function getPhoneButtonText(isLoading: boolean, otpSent: boolean): string {
  if (isLoading && otpSent) return 'Verifying...';
  if (isLoading && !otpSent) return 'Sending OTP...';
  if (!isLoading && otpSent) return 'Verify OTP';
  return 'Send OTP';
}

// Email OTP Form Schema
const EmailOTPSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  otp: z.string().optional(),
});

// Phone OTP Form Schema
const PhoneOTPSchema = z.object({
  phone: z.string().min(10, { message: 'Please enter a valid phone number.' }),
  otp: z.string().optional(),
});

type EmailOTPForm = z.infer<typeof EmailOTPSchema>;
type PhoneOTPForm = z.infer<typeof PhoneOTPSchema>;

export function LoginForm() {
  const [activeTab, setActiveTab] = useState('email-otp');
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [userId, setUserId] = useState('');
  const [phrase, setPhrase] = useState<string | null>(null);
  const [devSecret, setDevSecret] = useState<string | null>(null);

  // Email OTP Form
  const emailOTPForm = useForm<EmailOTPForm>({
    resolver: zodResolver(EmailOTPSchema),
    defaultValues: {
      email: '',
      otp: '',
    },
  });

  // Phone OTP Form
  const phoneOTPForm = useForm<PhoneOTPForm>({
    resolver: zodResolver(PhoneOTPSchema),
    defaultValues: {
      phone: '',
      otp: '',
    },
  });

  async function sendEmailOtp(email: string) {
    const response = await fetch('/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method: 'email', identifier: email }),
    });
    const json = await response.json();
    if (!response.ok || json?.error) {
      throw new Error(json?.error ?? 'Failed to send OTP');
    }
    setUserId(json.userId);
    setPhrase(json.phrase ?? null);
    setDevSecret(json.secret ?? null);
    if (json.secret) {
      emailOTPForm.setValue('otp', String(json.secret));
    }
    setOtpSent(true);
    toast.success('OTP sent', {
      description: json.phrase
        ? `Security phrase: ${json.phrase}`
        : 'Please check your email for the verification code.',
    });
  }

  async function verifyEmailOtp(currentUserId: string, otpValue: string) {
    const response = await fetch('/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method: 'email', userId: currentUserId, otp: otpValue }),
      credentials: 'include',
    });
    const json = await response.json();
    if (!response.ok || json?.error) {
      throw new Error(json?.error ?? 'OTP verification failed');
    }
    toast.success('Login successful', { description: 'Welcome back!' });
    window.location.href = '/auth/success';
  }

  // Email OTP Login
  const onEmailOTPSubmit = async (data: EmailOTPForm) => {
    setIsLoading(true);
    try {
      if (!otpSent) {
        await sendEmailOtp(data.email);
        return;
      }
      const otpValue = data.otp?.trim() ?? '';
      if (!/^\d{6}$/.test(otpValue)) {
        throw new Error('Please enter a valid 6-digit OTP.');
      }
      await verifyEmailOtp(userId, otpValue);
    } catch (error) {
      toast.error('Email OTP failed', {
        description: error instanceof Error ? error.message : 'An unexpected error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Phone OTP Login
  const onPhoneOTPSubmit = async (data: PhoneOTPForm) => {
    setIsLoading(true);
    try {
      if (!otpSent) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setOtpSent(true);
        toast.success('OTP sent', {
          description: 'Please check your phone for the verification code.',
        });
      } else {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        toast.success('Login successful', {
          description: 'Welcome back!',
        });
        setOtpSent(false);
        phoneOTPForm.reset();
      }
    } catch (error) {
      toast.error('Phone OTP failed', {
        description: error instanceof Error ? error.message : 'An unexpected error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Reset OTP state when switching tabs
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setOtpSent(false);
  };

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="email-otp">Email OTP</TabsTrigger>
        <TabsTrigger value="phone-otp">Phone OTP</TabsTrigger>
      </TabsList>

      {/* Email OTP Tab */}
      <TabsContent value="email-otp">
        <Form {...emailOTPForm}>
          <form onSubmit={emailOTPForm.handleSubmit(onEmailOTPSubmit)} className="space-y-4">
            <FormField
              control={emailOTPForm.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input
                      id="email-otp"
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      disabled={otpSent}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {otpSent && (
              <FormField
                control={emailOTPForm.control}
                name="otp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>OTP Code</FormLabel>
                    <FormControl>
                      <Input
                        id="otp"
                        type="text"
                        placeholder="Enter 6-digit code"
                        maxLength={6}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            {otpSent && phrase && (
              <div className="text-muted-foreground text-xs">
                Security phrase: <span className="text-foreground font-medium">{phrase}</span>
              </div>
            )}
            {/* Dev helper */}
            {otpSent && devSecret && process.env.NODE_ENV !== 'production' && (
              <div className="bg-muted rounded-md px-3 py-2 text-xs">
                <span className="text-muted-foreground">Dev code:</span>{' '}
                <span className="font-medium tracking-widest">{devSecret}</span>
              </div>
            )}
            <Button className="w-full" type="submit" disabled={isLoading}>
              {getEmailButtonText(isLoading, otpSent)}
            </Button>

            <div className="relative py-2">
              <div className="bg-muted absolute inset-x-0 top-1/2 h-px -translate-y-1/2" />
              <div className="bg-background text-muted-foreground relative mx-auto w-fit px-2 text-xs">
                or
              </div>
            </div>

            <OAuthButtons />
          </form>
        </Form>
      </TabsContent>

      {/* Phone OTP Tab */}
      <TabsContent value="phone-otp">
        <Form {...phoneOTPForm}>
          <form onSubmit={phoneOTPForm.handleSubmit(onPhoneOTPSubmit)} className="space-y-4">
            <FormField
              control={phoneOTPForm.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      id="phone-otp"
                      type="tel"
                      placeholder="+91 98765 43210"
                      autoComplete="tel"
                      disabled={otpSent}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {otpSent && (
              <FormField
                control={phoneOTPForm.control}
                name="otp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>OTP Code</FormLabel>
                    <FormControl>
                      <Input
                        id="phone-otp-code"
                        type="text"
                        placeholder="Enter 6-digit code"
                        maxLength={6}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <Button className="w-full" type="submit" disabled={isLoading}>
              {getPhoneButtonText(isLoading, otpSent)}
            </Button>
          </form>
        </Form>
      </TabsContent>
    </Tabs>
  );
}
