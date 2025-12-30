"use client";
import React, { useState, useEffect } from "react";
import { RiArrowDropDownLine } from "react-icons/ri";
import clsx from "clsx";
import { toast } from "sonner";
import { useCountries, CountryOption } from "@/hooks/useCountries";

type PhoneInputWithCountryProps = {
  phoneCode?: string;
  phoneNumber?: string;
  onChange?: (data: { phoneCode: string; phoneNumber: string }) => void;
  className?: string;
  inputClassName?: string;
  dropdownClassName?: string;
  isPublic?: boolean;
};

export default function PhoneInputWithCountry({
  phoneCode = "+91",
  phoneNumber = "",
  onChange,
  className = "",
  inputClassName = "",
  dropdownClassName = "",
  isPublic = true,
}: PhoneInputWithCountryProps) {
  const { countries, loading, error } = useCountries({ isPublic });
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<CountryOption | null>(
    null
  );
  const [localNumber, setLocalNumber] = useState(phoneNumber || "");

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  useEffect(() => {
    if (countries.length > 0) {
      const match =
        countries.find((c) => phoneCode.includes(c.code)) ||
        countries.find((c) => c.code === "+91") ||
        countries[0];
      setSelectedCountry(match);
    }
  }, [countries, phoneCode]);

  useEffect(() => {
    setLocalNumber(phoneNumber || "");
  }, [phoneNumber]);

  const handleSelect = (country: CountryOption) => {
    setSelectedCountry(country);
    setIsOpen(false);
    onChange?.({ phoneCode: country.code, phoneNumber: localNumber });
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.trim().replace(/\D/g, "");
    setLocalNumber(value);

    if (selectedCountry) {
      onChange?.({
        phoneCode: selectedCountry.code,
        phoneNumber: value,
      });
    }
  };

  //
  useEffect(() => {
    if (selectedCountry && onChange) {
      onChange({
        phoneCode: selectedCountry.code,
        phoneNumber: localNumber,
      });
    }
  }, [selectedCountry, localNumber]);

  return (
    <div
      className={clsx(
        "flex items-center gap-2 w-full border border-gray-300 px-2 py-2 h-[43px] rounded text-sm bg-transparent text-white relative",
        className
      )}
    >
      {selectedCountry?.flag ? (
        <img
          src={selectedCountry.flag}
          alt="Flag"
          className="w-5 h-5 object-cover rounded-sm"
        />
      ) : (
        <div className="w-5 h-5 bg-gray-300 rounded-sm" />
      )}

      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-1 text-white bg-transparent outline-none"
        >
          {selectedCountry
            ? `${selectedCountry.label} ${selectedCountry.code}`
            : phoneCode}
          <RiArrowDropDownLine size={25} />
        </button>

        {isOpen && (
          <div
            className={clsx(
              "absolute left-[-30px] z-10 mt-2 w-40 bg-white text-black rounded shadow max-h-60 overflow-y-auto",
              dropdownClassName
            )}
          >
            {countries.map((country) => (
              <div
                key={`${country.label}-${country.code}`}
                className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSelect(country)}
              >
                <img
                  src={country.flag}
                  alt={country.label}
                  className="w-5 h-5 object-cover rounded-sm"
                />
                <span>
                  {country.label} {country.code}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <input
        type="tel"
        placeholder="Enter phone number"
        value={localNumber}
        onChange={handlePhoneChange}
        className={clsx(
          "flex-1 text-sm bg-transparent text-white outline-none px-2 py-1 placeholder-white border-l border-[#ededed9e]",
          inputClassName
        )}
      />
    </div>
  );
}
