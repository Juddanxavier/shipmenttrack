'use client';

import { createContext, useContext, useEffect, useState } from 'react';

type CountryType = 'india' | 'srilanka';

const countryContext = createContext<CountryType>('india');

const useCountry = () => {
  useContext(countryContext);
};

const CountryProvider = ({ children }: { children: React.ReactNode }) => {
  const [country, setCountry] = useState<CountryType>('india');

  useEffect(() => {
    const cookie = document.cookie.split(';').find((row) => row.startsWith('country='));
    const value = cookie?.split('=')[1] as CountryType;
    if (value) setCountry(value);
  }, []);

  return <countryContext.Provider value={country}>{children}</countryContext.Provider>;
};

export { useCountry, CountryProvider };
