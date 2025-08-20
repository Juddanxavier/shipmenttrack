'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, User, Mail, Phone, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface Customer {
  $id: string;
  email: string;
  name: string;
  phone: string;
  country: string;
  createdAt: string;
}

interface CustomerSearchProps {
  value: string;
  onChange: (value: string) => void;
  onCustomerSelect: (customer: Customer) => void;
}

export function CustomerSearch({ value, onChange, onCustomerSelect }: CustomerSearchProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounced search effect
  useEffect(() => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    // Always fetch customers (show all when no search term, search when term provided)
    const timeout = setTimeout(() => {
      fetchCustomers();
    }, 300); // 300ms debounce

    setSearchTimeout(timeout);

    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [searchTerm]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        search: searchTerm,
        limit: '10', // Limit suggestions to 10
      });

      const response = await fetch(`/api/customers/suggestions?${params}`);

      if (response.ok) {
        const data = await response.json();
        setCustomers(data.customers ?? []);
        setShowDropdown((data.customers ?? []).length > 0);

        // Log for debugging
      } else {
        console.error('Failed to fetch customers');
        toast.error('Failed to fetch customers', {
          description: 'Please try again or check your connection.',
        });
        setCustomers([]);
        setShowDropdown(false);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      toast.error('Error fetching customers', {
        description: error instanceof Error ? error.message : 'Please try again.',
      });
      setCustomers([]);
      setShowDropdown(false);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setSearchTerm(newValue);
    onChange(newValue);
    setSelectedIndex(-1);
  };

  const handleCustomerSelect = (customer: Customer) => {
    setSearchTerm(customer.name);
    onChange(customer.name);
    onCustomerSelect(customer);
    setShowDropdown(false);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => (prev < customers.length - 1 ? prev + 1 : prev));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && customers[selectedIndex]) {
          handleCustomerSelect(customers[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowDropdown(false);
        setSelectedIndex(-1);
        break;
    }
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

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <Search className="text-muted-foreground absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform" />
        <Input
          ref={inputRef}
          placeholder="Search for existing customer or type new name..."
          value={searchTerm}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (customers.length > 0) {
              setShowDropdown(true);
            }
          }}
          className="pl-10 pr-10"
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="border-primary h-4 w-4 animate-spin rounded-full border-2 border-t-transparent"></div>
          </div>
        )}
        {!loading && showDropdown && (
          <ChevronDown className="text-muted-foreground absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 transform" />
        )}
      </div>

      {/* Dropdown */}
      {showDropdown && (
        <div className="bg-popover absolute z-50 mt-1 w-full rounded-md border shadow-lg">
          <div className="max-h-60 overflow-auto p-1">
            {customers.length === 0 ? (
              <div className="text-muted-foreground px-3 py-2 text-sm">
                {searchTerm ? (
                  <div className="py-2 text-center">
                    <p>No customers found matching &quot;{searchTerm}&quot;</p>
                    <p className="mt-1 text-xs">You can continue typing to create a new customer</p>
                  </div>
                ) : (
                  <div className="py-2 text-center">
                    <p>No customers found in your region</p>
                    <p className="mt-1 text-xs">Start typing to create a new customer</p>
                  </div>
                )}
              </div>
            ) : (
              customers.map((customer, index) => (
                <div
                  key={customer.$id}
                  className={cn(
                    'flex cursor-pointer items-center justify-between rounded-sm px-3 py-2 text-sm transition-colors',
                    selectedIndex === index
                      ? 'bg-accent text-accent-foreground'
                      : 'hover:bg-accent hover:text-accent-foreground',
                  )}
                  onClick={() => handleCustomerSelect(customer)}
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-muted flex h-8 w-8 items-center justify-center rounded-full">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{customer.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {getCountryFlag(customer.country)} {customer.country}
                        </Badge>
                      </div>
                      <div className="text-muted-foreground flex items-center gap-4 text-xs">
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
                  </div>
                  <Button size="sm" variant="ghost" className="h-6 px-2 text-xs">
                    Select
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
