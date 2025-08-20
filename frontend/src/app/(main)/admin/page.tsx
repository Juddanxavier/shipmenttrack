'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  Package,
  BarChart3,
  Settings,
  Plus,
  TrendingUp,
  Calendar,
  DollarSign,
} from 'lucide-react';
import { databases } from '@/config/appwrite.config';

interface AdminStats {
  totalLeads: number;
  pendingLeads: number;
  totalCustomers: number;
  monthlyRevenue: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats>({
    totalLeads: 0,
    pendingLeads: 0,
    totalCustomers: 0,
    monthlyRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        // Fetch leads to get stats using Appwrite client
        const response = await databases.listDocuments(
          process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
          process.env.NEXT_PUBLIC_APPWRITE_LEADS_COLLECTION_ID!,
          ['orderDesc("$createdAt")', 'limit(100)'],
        );

        const leads = response.documents || [];

        setStats({
          totalLeads: leads.length,
          pendingLeads: leads.filter((lead: any) => lead.status === 'new').length,
          totalCustomers: new Set(leads.map((lead: any) => lead.customerEmail)).size,
          monthlyRevenue: 0, // TODO: Calculate from confirmed leads
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const adminFeatures = [
    {
      title: 'Leads Management',
      description: 'Create and manage customer leads',
      icon: Package,
      href: '/admin/leads',
      color: 'bg-blue-500',
      stats: `${stats.totalLeads} total leads`,
    },
    {
      title: 'Customer Management',
      description: 'View and manage customer accounts',
      icon: Users,
      href: '/admin/customers',
      color: 'bg-green-500',
      stats: `${stats.totalCustomers} customers`,
    },
    {
      title: 'Analytics & Reports',
      description: 'View business analytics and reports',
      icon: BarChart3,
      href: '/admin/analytics',
      color: 'bg-purple-500',
      stats: 'View insights',
    },
    {
      title: 'Settings',
      description: 'Configure system settings',
      icon: Settings,
      href: '/admin/settings',
      color: 'bg-gray-500',
      stats: 'System config',
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2"></div>
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your business operations and customer leads
          </p>
        </div>
        <Badge variant="secondary" className="bg-purple-100 text-purple-800">
          Admin
        </Badge>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Package className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalLeads}</div>
            <p className="text-muted-foreground text-xs">{stats.pendingLeads} pending</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCustomers}</div>
            <p className="text-muted-foreground text-xs">Unique customers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.monthlyRevenue.toLocaleString()}</div>
            <p className="text-muted-foreground text-xs">
              <span className="text-green-600">+20.1%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Orders</CardTitle>
            <TrendingUp className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-muted-foreground text-xs">In progress</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {adminFeatures.map((feature) => (
          <Card key={feature.title} className="transition-shadow hover:shadow-md">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <div className={`rounded-lg p-2 ${feature.color}`}>
                  <feature.icon className="h-4 w-4 text-white" />
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </div>
              <CardDescription>{feature.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-muted-foreground text-sm">{feature.stats}</p>
                <Link href={feature.href}>
                  <Button size="sm" variant="outline">
                    <Plus className="mr-1 h-4 w-4" />
                    Manage
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest updates and actions in your system</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="rounded-lg bg-blue-100 p-2">
                <Package className="h-4 w-4 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">New lead created</p>
                <p className="text-muted-foreground text-xs">John Doe from USA to India</p>
              </div>
              <span className="text-muted-foreground text-xs">2 hours ago</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="rounded-lg bg-green-100 p-2">
                <Users className="h-4 w-4 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Customer registered</p>
                <p className="text-muted-foreground text-xs">jane@example.com</p>
              </div>
              <span className="text-muted-foreground text-xs">4 hours ago</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="rounded-lg bg-purple-100 p-2">
                <BarChart3 className="h-4 w-4 text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Monthly report generated</p>
                <p className="text-muted-foreground text-xs">August 2024 summary</p>
              </div>
              <span className="text-muted-foreground text-xs">1 day ago</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
