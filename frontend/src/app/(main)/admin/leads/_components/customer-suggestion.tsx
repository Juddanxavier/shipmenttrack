'use client';

import { useState, useEffect } from 'react';
import { Search, User, Mail, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Customer {
  $id: string;
  email: string;
  name: string;
  phone: string;
  country: string;
  createdAt: string;
}

interface CustomerSuggestionProps {
  onCustomerSelect: (customer: Customer) => void;
  onManualEntry: () => void;
}

export function CustomerSuggestion({ onCustomerSelect, onManualEntry }: CustomerSuggestionProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [adminCountry, setAdminCountry] = useState<string>('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchCustomers();
  }, [pagination.page]);

  // Debounced search effect
  useEffect(() => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    const timeout = setTimeout(() => {
      setPagination((prev) => ({ ...prev, page: 1 })); // Reset to first page on search
      fetchCustomers();
    }, 300); // 300ms debounce

    setSearchTimeout(timeout);

    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [searchTerm]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });

      if (searchTerm) {
        params.append('search', searchTerm);
      }

      const response = await fetch(`/api/customers/suggestions?${params}`);

      if (response.ok) {
        const data = await response.json();
        setCustomers(data.customers || []);
        setAdminCountry(data.adminCountry || '');
        setPagination(data.pagination || { page: 1, limit: 20, total: 0, totalPages: 0 });
      } else {
        console.error('Failed to fetch customers');
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  const getCountryFlag = (country: string) => {
    switch (country) {
      case 'india':
        return '🇮🇳';
      case 'srilanka':
        return '🇱🇰';
      default:
        return '🌍';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Loading Customer Suggestions...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground py-8 text-center">
            Loading customers from your region...
          </div>
        </CardContent>
      </Card>
    );
  }

  if (customers.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            No Existing Customers Found
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="py-8 text-center">
            <p className="text-muted-foreground mb-4">
              No existing customers found in your region.
            </p>
            <Button onClick={onManualEntry} variant="outline">
              Enter Customer Details Manually
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Customer Suggestions
          {adminCountry && (
            <Badge variant="secondary" className="ml-2">
              {getCountryFlag(adminCountry)}{' '}
              {adminCountry.charAt(0).toUpperCase() + adminCountry.slice(1)}
            </Badge>
          )}
        </CardTitle>
        <p className="text-muted-foreground text-sm">
          Select an existing customer or enter details manually
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform" />
          <Input
            placeholder="Search customers by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
          {searchTerm && (
            <div className="absolute top-1/2 right-3 -translate-y-1/2">
              <div className="border-primary h-4 w-4 animate-spin rounded-full border-2 border-t-transparent"></div>
            </div>
          )}
        </div>

        {/* Customer List */}
        <ScrollArea className="h-64">
          <div className="space-y-2">
            {customers.length === 0 && !loading ? (
              <div className="py-8 text-center">
                <p className="text-muted-foreground">
                  {searchTerm ? 'No customers found matching your search.' : 'No customers found.'}
                </p>
                {searchTerm && (
                  <Button variant="link" onClick={() => setSearchTerm('')} className="mt-2">
                    Clear search
                  </Button>
                )}
              </div>
            ) : (
              customers.map((customer) => (
                <div
                  key={customer.$id}
                  className="hover:bg-muted/50 cursor-pointer rounded-lg border p-3 transition-colors"
                  onClick={() => onCustomerSelect(customer)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <span className="font-medium">{customer.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {getCountryFlag(customer.country)} {customer.country}
                        </Badge>
                      </div>
                      <div className="text-muted-foreground flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {customer.email}
                        </div>
                        {customer.phone && (
                          <div className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {customer.phone}
                          </div>
                        )}
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      Select
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t pt-4">
            <div className="text-muted-foreground text-sm">
              Showing {(pagination.page - 1) * pagination.limit + 1} to{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}{' '}
              customers
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
              >
                Previous
              </Button>
              <span className="text-sm">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}

        {/* Manual Entry Option */}
        <div className="border-t pt-4">
          <Button onClick={onManualEntry} variant="outline" className="w-full">
            Enter Customer Details Manually
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
