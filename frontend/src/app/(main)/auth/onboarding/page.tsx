'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const schema = z.object({
  country: z.string().min(1, 'Please select a country'),
  phone: z.string().min(10, 'Valid phone number required').max(15, 'Phone number too long'),
  address: z.object({
    street: z.string().min(1, 'Street address is required'),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State/Province is required'),
    postalCode: z.string().min(1, 'Postal code is required'),
  }),
  avatarUrl: z.string().url().optional().or(z.literal('')),
});

type OnboardingForm = z.infer<typeof schema>;

const COUNTRIES = [
  { value: 'india', label: 'India', code: '+91', flag: '🇮🇳' },
  { value: 'srilanka', label: 'Sri Lanka', code: '+94', flag: '🇱🇰' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [phoneError, setPhoneError] = useState<string>('');
  const [isCheckingPhone, setIsCheckingPhone] = useState(false);
  const [selectedCountryCode, setSelectedCountryCode] = useState('+91');

  const form = useForm<OnboardingForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      address: { street: '', city: '', state: '', postalCode: '' },
    },
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setUserData(data);
          if (data.preferences?.avatarUrl) {
            form.setValue('avatarUrl', data.preferences.avatarUrl);
          } else if (data.profile?.avatar) {
            form.setValue('avatarUrl', data.profile.avatar);
          }
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };
    fetchUserData();
  }, [form]);

  const checkPhoneUniqueness = async (phone: string) => {
    if (!phone || phone.length < 10) return;
    const fullPhone = `${selectedCountryCode}${phone}`;
    setIsCheckingPhone(true);
    try {
      const res = await fetch('/api/users/check-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone }),
      });
      const data = await res.json();
      setPhoneError(data.exists ? 'This phone number is already registered' : '');
    } catch (error) {
      console.error('Error checking phone:', error);
    } finally {
      setIsCheckingPhone(false);
    }
  };

  const onSubmit = async (data: OnboardingForm) => {
    if (phoneError) {
      alert('Please fix the phone number error before continuing');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/users/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          countryCode: selectedCountryCode,
          phone: `${selectedCountryCode}${data.phone}`,
        }),
      });
      const json = await res.json();
      if (!res.ok || json?.error) throw new Error(json?.error ?? 'Failed to save profile');
      router.push('/dashboard');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-600">
            <svg
              className="h-8 w-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900">Complete Your Profile</h1>
          <p className="text-gray-600">Just a few more details to get you started</p>
        </div>

        {userData && (
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage
                    src={
                      form.watch('avatarUrl') ??
                      userData?.preferences?.avatarUrl ??
                      userData?.profile?.avatar
                    }
                  />
                  <AvatarFallback className="text-sm">
                    {userData?.name?.charAt(0) ?? 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{userData?.name ?? 'User'}</h3>
                  <p className="text-sm text-gray-500">{userData?.email}</p>
                  {(userData?.preferences?.avatarUrl ?? userData?.profile?.avatar) && (
                    <Badge variant="secondary" className="mt-1 text-xs">
                      <svg
                        className="mr-1 h-3 w-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      OAuth Profile
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Contact Information</CardTitle>
            <CardDescription>We&apos;ll use this to keep you updated</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Country</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          const countryData = COUNTRIES.find((c) => c.value === value);
                          if (countryData) setSelectedCountryCode(countryData.code);
                        }}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="h-11">
                            <SelectValue placeholder="Select your country" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {COUNTRIES.map((country) => (
                            <SelectItem key={country.value} value={country.value}>
                              <span className="flex items-center gap-2">
                                <span>{country.flag}</span>
                                <span>{country.label}</span>
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Phone Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <div className="absolute top-1/2 left-3 -translate-y-1/2 text-sm font-medium text-gray-500">
                            {selectedCountryCode}
                          </div>
                          <Input
                            {...field}
                            placeholder="98765 43210"
                            className="h-11 pl-12"
                            onChange={(e) => {
                              field.onChange(e);
                              const timeoutId = setTimeout(() => {
                                checkPhoneUniqueness(e.target.value);
                              }, 500);
                              return () => clearTimeout(timeoutId);
                            }}
                          />
                        </div>
                      </FormControl>
                      {phoneError && <p className="text-sm text-red-600">{phoneError}</p>}
                      {isCheckingPhone && (
                        <p className="text-sm text-gray-500">Checking availability...</p>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    Address Information
                  </div>

                  <FormField
                    control={form.control}
                    name="address.street"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium">Street Address</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="123 Main Street, Apartment 4B"
                            className="h-11"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="address.city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">City</FormLabel>
                          <FormControl>
                            <Input placeholder="Mumbai" className="h-11" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="address.state"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">State</FormLabel>
                          <FormControl>
                            <Input placeholder="Maharashtra" className="h-11" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="address.postalCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium">Postal Code</FormLabel>
                        <FormControl>
                          <Input placeholder="400001" className="h-11" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isLoading || !!phoneError}
                  className="h-11 w-full bg-blue-600 hover:bg-blue-700"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Setting up your account...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      Complete Setup
                    </div>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            By completing this form, you agree to our terms of service and privacy policy
          </p>
        </div>
      </div>
    </div>
  );
}
