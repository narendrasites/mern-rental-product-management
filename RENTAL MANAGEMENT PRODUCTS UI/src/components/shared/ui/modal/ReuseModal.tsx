"use client";

import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useEffect, useRef, useState, useCallback } from "react";
import { Controller } from "react-hook-form";
import { useSmartForm } from "@/hooks/useSmartForm";
import { SchemaKey } from "@/lib/validation/schemaRegistry";
import Select from "react-select";
import { FieldType, SelectOption } from "@/types/form";
import DatePicker from "react-datepicker";
import { FiX } from "react-icons/fi";
import CancelButton from "../button/CancelButton";
import SaveButton from "../button/SaveButton";
import Textarea from "../textarea/Textarea";

interface ReuseModalProps {
  show: boolean;
  handleClose: () => void;
  title: string;
  schemaKey: SchemaKey;
  fields: FieldType[];
  onSubmit: (data: any) => void;
  defaultValues?: Record<string, any>;
  loading?: boolean;
}

// Helper function to determine if two values are equal for select components
const areValuesEqual = (a: any, b: any): boolean => {
  if (a === b) return true;
  if (a && b && typeof a === "object" && typeof b === "object") {
    if (a._id && b._id) return a._id === b._id;
    if (a.value && b.value) return a.value === b.value;
    return JSON.stringify(a) === JSON.stringify(b);
  }
  return false;
};

// Helper to find option by value in single select scenarios
const findOption = (
  options: SelectOption[],
  value: any
): SelectOption | null => {
  if (!value) return null;
  return options.find((option) => areValuesEqual(option.value, value)) || null;
};

// Helper to find options by values in multi-select scenarios
const findOptions = (
  options: SelectOption[],
  values: any[]
): SelectOption[] => {
  if (!values || !Array.isArray(values)) return [];
  return options.filter((option) =>
    values.some((value) => areValuesEqual(option.value, value))
  );
};

const ReuseModal = ({
  show,
  handleClose,
  title,
  schemaKey,
  fields,
  onSubmit,
  defaultValues = {},
  loading = false,
}: ReuseModalProps) => {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useSmartForm(schemaKey);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const prevDefaultsRef = useRef<string | null>(null);

  // Memoize the custom styles to prevent unnecessary re-renders
  const customStyles = useRef({
    control: (provided: any) => ({
      ...provided,
      backgroundColor: "transparent",
      border: "1px solid #fff",
      borderRadius: "4px",
      color: "#fff",
      display: "flex",
      alignItems: "center",
      cursor: "pointer",
      fontSize: "14px",
      minHeight: "44px",
    }),
    placeholder: (provided: any) => ({
      ...provided,
      color: "#fff",
    }),
    singleValue: (provided: any) => ({
      ...provided,
      color: "#fff",
    }),
    input: (provided: any) => ({
      ...provided,
      color: "#fff",
    }),
    dropdownIndicator: (provided: any) => ({
      ...provided,
      color: "#fff",
      padding: "0 6px",
    }),
    menu: (provided: any) => ({
      ...provided,
      backgroundColor: "#fff",
      color: "#000",
      zIndex: 9999, // Ensure dropdown appears above modal
      borderRadius: "6px",
      marginTop: "4px",
    }),
    menuPortal: (provided: any) => ({
      ...provided,
      zIndex: 9999,
    }),
  }).current;

  // Improved reset logic with deep comparison
  useEffect(() => {
    if (!show) return;

    const serialized = JSON.stringify(defaultValues);
    if (prevDefaultsRef.current !== serialized) {
      prevDefaultsRef.current = serialized;
      reset(defaultValues);

      // Reset file inputs
      Object.keys(fileInputRefs.current).forEach((key) => {
        const input = fileInputRefs.current[key];
        if (input) input.value = "";
      });
    }
  }, [show, reset, defaultValues]);

  // Cleanup on close
  useEffect(() => {
    if (!show) {
      reset({});
      prevDefaultsRef.current = null;
    }
  }, [show, reset]);

  const onSubmitWrapper = async (data: any) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toDateOrNull = (v: any): Date | null => {
    if (v == null || v === "") return null;
    if (v instanceof Date && !isNaN(v.getTime())) return v;
    if (typeof v === "string" || typeof v === "number") {
      const d = new Date(v);
      return isNaN(d.getTime()) ? null : d;
    }
    return null;
  };
  // -------------------

  // Helper function to transform backend data to select options
  const transformToSelectOptions = (
    data: any[],
    idKey: string = "value",
    labelKey: string = "label"
  ): SelectOption[] => {
    return data.map((item) => ({
      label: item[labelKey],
      value: item[idKey],
      // Original data bhi retain karein agar zaroorat ho
      original: item,
    }));
  };

  // Helper to find option by value with custom keys
  const findOptionWithCustomKeys = (
    options: SelectOption[],
    value: any,
    idKey: string = "value"
  ): SelectOption | null => {
    if (!value) return null;

    return (
      options.find((option) => {
        // Compare based on different possible value formats
        if (typeof value === "object" && value[idKey]) {
          return option.value === value[idKey];
        }
        return option.value === value;
      }) || null
    );
  };

  // Updated getSelectValue function
  const getSelectValue = useCallback((field: FieldType, value: any) => {
    const isMulti = field.isMulti;
    const valueFormat = field.valueFormat || "object";
    const idKey = field.idKey || "value";
    const options = field.options || [];

    if (isMulti) {
      if (!value || !Array.isArray(value)) return [];

      if (valueFormat === "id") {
        // Array of IDs se array of options
        return value
          .map((id) => findOptionWithCustomKeys(options, id, idKey))
          .filter(Boolean);
      }

      return value;
    } else {
      if (valueFormat === "id") {
        // ID se full option object
        return findOptionWithCustomKeys(options, value, idKey);
      }

      return value;
    }
  }, []);

  // Updated handleSelectChange function
  const handleSelectChange = useCallback(
    (field: FieldType, onChange: (value: any) => void) => {
      const isMulti = field.isMulti;
      const valueFormat = field.valueFormat || "object";
      const idKey = field.idKey || "value";

      return (selected: any) => {
        if (isMulti) {
          const selectedArray = Array.isArray(selected) ? selected : [];

          if (valueFormat === "id") {
            // Store only the IDs
            onChange(selectedArray.map((item: any) => item.value));
          } else if (valueFormat === "array-of-objects") {
            // Store array of objects with specific format
            onChange(
              selectedArray.map((item: any) => ({
                [field.backendIdKey || "_id"]: item.value,
                [field.backendLabelKey || "name"]: item.label,
              }))
            );
          } else {
            // Store full objects
            onChange(selectedArray);
          }
        } else {
          if (valueFormat === "id") {
            // Store only the ID
            onChange(selected?.value || null);
          } else {
            // Store full object
            onChange(selected || null);
          }
        }
      };
    },
    []
  );

  return (
    <Transition appear show={show} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={handleClose} static>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
        </Transition.Child>

        <div className="fixed inset-0 flex items-center justify-center px-4 py-8">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <Dialog.Panel className="w-full max-w-3xl transform overflow-hidden rounded-2xl text-white bg-fuchsia-950 p-6 text-left align-middle shadow-xl transition-all">
              <div className="flex items-center justify-between mb-4">
                <Dialog.Title className="text-xl font-semibold">
                  {title}
                </Dialog.Title>

                <button
                  onClick={handleClose}
                  className="text-white text-[25px] cursor-pointer focus:outline-none hover:opacity-70 transition-opacity"
                  aria-label="Close"
                >
                  <FiX />
                </button>
              </div>

              <form
                onSubmit={handleSubmit(onSubmitWrapper)}
                className="space-y-4"
                encType="multipart/form-data"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {fields.map((field) => {
                    if (field.type === "multi-group") {
                      const groupData = watch(field.name as any) || [];

                      return (
                        <div
                          key={field.name}
                          className={`${field.className || "col-span-12"}`}
                        >
                          <label className="text-sm font-medium text-white mb-1 block">
                            {field.label}
                          </label>

                          {groupData.map((_: any, index: number) => (
                            <div // Avoid using Date.now() in keys
                              key={`${field.name}-${index}`}
                              className="border rounded-md p-4 mb-4 bg-gray-50 space-y-2"
                            >
                              {" "}
                              {field.subFields?.map((sub) => {
                                const fieldPath = `${field.name}.${index}.${sub.key}`;

                                if (sub.type === "text") {
                                  return (
                                    <div key={sub.key} className="space-y-1">
                                      <label className="text-xs font-medium text-white">
                                        {sub.label}
                                      </label>
                                      <input
                                        type="text"
                                        placeholder={sub.placeholder}
                                        {...register(fieldPath as any)}
                                        className="w-full border rounded-md px-3 py-2 text-sm placeholder-[#fff] text-white"
                                      />
                                    </div>
                                  );
                                }

                                if (sub.type === "file") {
                                  return (
                                    <div key={sub.key} className="space-y-1">
                                      <label className="text-xs font-medium text-white">
                                        {sub.label}
                                      </label>
                                      <input
                                        type="file"
                                        multiple={sub.multiple}
                                        accept={sub.allowedTypes?.join(",")}
                                        onChange={(e) => {
                                          const files = e.target.files;
                                          if (!files) return;
                                          setValue(
                                            fieldPath as any,
                                            Array.from(files)
                                          );
                                        }}
                                        className="block w-full text-sm text-text-white border rounded-md file:bg-blue-600 file:text-white file:px-4 file:py-2 file:border-0 file:rounded-md hover:file:bg-blue-700"
                                      />
                                    </div>
                                  );
                                }
                                return null;
                              })}
                            </div>
                          ))}

                          <button
                            type="button"
                            onClick={() =>
                              setValue(field.name as any, [...groupData, {}])
                            }
                            className="text-sm text-blue-600 hover:underline cursor-pointer"
                          >
                            + Add Item
                          </button>
                        </div>
                      );
                    }

                    // Checkbox field rendering
                    if (field.type === "checkbox") {
                      return (
                        <div
                          key={field.name}
                          className="flex items-center gap-2 col-span-2 sm:col-span-1"
                        >
                          <input
                            type="checkbox"
                            {...register(field.name as any)}
                            id={field.name}
                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <label
                            htmlFor={field.name}
                            className="text-white text-sm cursor-pointer select-none"
                          >
                            {field.label}
                          </label>
                        </div>
                      );
                    }

                    // Regular fields
                    return (
                      <div key={field.name} className="flex flex-col gap-1">
                        <label className="text-[13px] !font-medium text-white font1">
                          {field.label}
                        </label>

                        {field.type === "select" ? (
                          <Controller
                            name={field.name as any}
                            control={control}
                            render={({ field: selectField }) => {
                              const isMulti = (field as any).isMulti;
                              const options = (field as any).options || [];
                              const value = getSelectValue(
                                field,
                                selectField.value
                              );

                              return (
                                <Select
                                  {...selectField}
                                  options={options}
                                  isMulti={isMulti}
                                  value={value}
                                  onChange={handleSelectChange(
                                    field,
                                    selectField.onChange
                                  )}
                                  isClearable={!isMulti}
                                  styles={customStyles}
                                  menuPortalTarget={
                                    typeof document !== "undefined"
                                      ? document.body
                                      : undefined
                                  }
                                  menuPosition="fixed"
                                />
                              );
                            }}
                          />
                        ) : field.type === "textarea" ? (
                          <div className="grid grid-cols-12 gap-4">
                            <Textarea
                              rows={field.rows || 3}
                              cols={field.cols}
                              placeholder={field.placeholder || ""}
                              {...register(field.name as any)}
                              // className="w-full border border-gray-700
                              // rounded-[5px] text-white px-4 py-2 text-sm focus:outline-none
                              // focus:ring-0 focus:border-gray-300 placeholder-[#fff]"
                            />
                          </div>
                        ) : field.type === "datepicker" ? (
                          <Controller
                            control={control}
                            name={field.name as any}
                            render={({ field: dateField }) => {
                              const mode = (field.mode as string) || "date";
                              const showTimeSelect =
                                mode === "time" || mode === "datetime";
                              const showTimeOnly = mode === "time";
                              const showMonthYearPicker =
                                mode === "month" || mode === "month-year";
                              const showYearPicker = mode === "year";

                              let dateFormat = "dd/MM/yyyy";
                              if (mode === "time") dateFormat = "HH:mm";
                              if (mode === "datetime")
                                dateFormat = "dd/MM/yyyy HH:mm";
                              if (mode === "month" || mode === "month-year")
                                dateFormat = "MM/yyyy";
                              if (mode === "year") dateFormat = "yyyy";

                              const selectedDate = toDateOrNull(
                                dateField?.value
                              );

                              return (
                                <DatePicker
                                  selected={selectedDate}
                                  onChange={(val: Date | null) => {
                                    dateField?.onChange?.(val ?? null);
                                  }}
                                  showTimeSelect={showTimeSelect}
                                  showTimeSelectOnly={showTimeOnly}
                                  showMonthYearPicker={showMonthYearPicker}
                                  showYearPicker={showYearPicker}
                                  dateFormat={dateFormat}
                                  placeholderText={
                                    field.placeholder || "Select date"
                                  }
                                  className="w-full border border-gray-300 rounded-[5px] px-4 py-2 text-sm text-black"
                                  timeIntervals={15}
                                  isClearable
                                  customInput={
                                    <input
                                      type="text"
                                      className="w-full border border-gray-300 rounded-[5px] px-4 py-2 text-sm text-black"
                                    />
                                  }
                                />
                              );
                            }}
                          />
                        ) : field.type === "file" ? (
                          <input
                            type="file"
                            ref={(el) => {
                              fileInputRefs.current[field.name] = el;
                            }}
                            multiple={(field as any).multiple}
                            accept={(field as any).allowedTypes?.join(",")}
                            onChange={(e) => {
                              const files = e.target.files;
                              if (!files) return;
                              setValue(
                                field.name as any,
                                (field as any).multiple
                                  ? Array.from(files)
                                  : files[0]
                              );
                            }}
                            className="block w-full text-sm text-white border rounded-md file:bg-blue-600 file:text-white file:px-4 file:py-2 file:border-0 file:rounded-md hover:file:bg-blue-700 placeholder-[#fff]"
                          />
                        ) : (
                          <input
                            type={field.type}
                            placeholder={field.placeholder || ""}
                            {...register(field.name as any)}
                            className="w-full border border-gray-300 rounded-[5px] px-4 py-3 text-sm focus:outline-none text-white focus:ring-0 focus:border-gray-300 placeholder-[#fff]"
                          />
                        )}

                        {/* Safe error handling for build */}
                        {typeof field.name === "string" &&
                          Object.prototype.hasOwnProperty.call(
                            errors,
                            field.name
                          ) && (
                            <p className="text-red-600 text-xs mt-1">
                              {(errors as Record<string, any>)?.[
                                field.name
                              ]?.message?.toString()}
                            </p>
                          )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <CancelButton onClick={handleClose} />
                  <SaveButton isSubmitting={isSubmitting || loading} />
                </div>
              </form>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ReuseModal;
