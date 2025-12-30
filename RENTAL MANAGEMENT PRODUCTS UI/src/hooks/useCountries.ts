"use client";
import { useEffect, useState } from "react";
import axios from "axios";

export type CountryOption = {
  name: string;
  code: string;
  label: string;
  flag: string;
};

export const useCountries = ({ isPublic = true }: { isPublic?: boolean }) => {
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCountries = async () => {
      setLoading(true);
      try {
        const response = await axios.get("https://restcountries.com/v3.1/all");

        const formatted = response.data
          .filter((c: any) => c.idd?.root)
          .map((c: any) => ({
            name: c.name.common,
            label: c.cca2,
            code: `${c.idd.root}${c.idd.suffixes ? c.idd.suffixes[0] : ""}`,
            flag: c.flags?.svg,
          }))
          .sort((a: any, b: any) => a.name.localeCompare(b.name));

        setCountries(formatted);
      } catch (err: any) {
        console.error("Error fetching countries:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCountries();
  }, [isPublic]);

  return { countries, loading, error };
};
