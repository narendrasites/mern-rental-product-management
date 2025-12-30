import { z } from "zod";

export const schemaRegistry = {
  signup: {
    schema: z
      .object({
        firstname: z
          .string()
          .min(2, { message: "Name must be at least 2 characters" }),
        lastname: z.string().optional(),
        email: z
          .string()
          .refine((val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
            message: "Invalid email address",
          }),
        phone_number: z
          .string()
          .min(10, { message: "Phone number must be at least 10 digits" })
          .max(20, { message: "Phone number must be at most 20 characters" })
          .regex(/^[\+]?[0-9\s\-\(\)]+$/, {
            message: "Phone number format is invalid",
          }),
        password: z
          .string()
          .min(6, { message: "Password must be at least 6 characters" }),
        confirmPassword: z.string().min(6, {
          message: "Confirm Password must be at least 6 characters",
        }),
      })
      .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
      }),

    defaults: {
      firstname: "",
      lastname: "",
      phone_number: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  },

  login: {
    schema: z.object({
      email: z.string().email("Invalid email"),
      password: z.string().min(4, "Password is required"),
    }),
    defaultValues: {
      email: "",
      password: "",
    },
  },

  forgotPassword: {
    schema: z.object({
      email: z
        .string()
        .email("Enter a valid email address")
        .min(1, "Email is required"),
    }),
  },

  resetPassword: {
    schema: z
      .object({
        otp: z.string().min(6, "OTP must be 6 digits"),
        newPassword: z
          .string()
          .min(6, "Password must be at least 6 characters"),
        confirmPassword: z.string().min(6, "Confirm your password"),
      })
      .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
      }),
  },

profile: {
    schema: z.object({
      firstname: z.string().min(1, "First name required"),
      lastname: z.string().min(1, "Last name required"),
      email: z.string().email("Invalid email"),
      phone_number: z.string().min(10, "Phone number required"),
      profile_pic: z.string().optional().nullable(),
    }),

    defaults: {
      firstname: "",
      lastname: "",
      email: "",
      phone_number: "",
      profile_pic: null,
    }
  },

  changePassword: {
    schema: z
      .object({
        currentPassword: z.string().min(6, {
          message: "Current password must be at least 6 characters",
        }),
        newPassword: z
          .string()
          .min(6, { message: "New password must be at least 6 characters" }),
        confirmPassword: z.string().min(6, {
          message: "Confirm password must be at least 6 characters",
        }),
      })
      .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
      }),
    defaults: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  },

  adminAddCountry: {
    schema: z.object({
      country_name: z.string().min(1, { message: "Country name is required" }),
      country_code: z.string().min(1, { message: "Country code is required" }),
      phone_code: z.string().min(1, { message: "Phone code is required" }),
      currency_name: z
        .string()
        .min(1, { message: "Currency name is required" }),
      currency_code: z
        .string()
        .min(1, { message: "Currency code is required" }),
      currency_symbol: z
        .string()
        .min(1, { message: "Currency symbol is required" }),
      time_zone: z.string().min(1, { message: "Timezone is required" }),
      status: z.boolean().optional(),
      country_flag: z.any().optional(),
    }),
    defaults: {
      country_name: "",
      country_code: "",
      phone_code: "",
      currency_name: "",
      currency_code: "",
      currency_symbol: "",
      time_zone: "",
      status: true,
      country_flag: null,
    },
  },

  experience: {
    schema: z
      .object({
        role: z.string().min(1, { message: "Role is required" }),
        company: z.string().optional(),
        currentlyWorking: z.boolean().optional(),

        startDate: z
          .preprocess((val) => {
            if (!val) return null;
            if (val instanceof Date) return val;
            if (typeof val === "string") {
              const d = new Date(val);
              return isNaN(d.getTime()) ? val : d;
            }
            return val;
          }, z.instanceof(Date).or(z.null()))
          .optional(),

        endDate: z
          .preprocess((val) => {
            if (!val) return null;
            if (val instanceof Date) return val;
            if (typeof val === "string") {
              const d = new Date(val);
              return isNaN(d.getTime()) ? val : d;
            }
            return val;
          }, z.instanceof(Date).or(z.null()))
          .optional(),

        description: z.string().optional(),
      })
      .refine(
        (obj) => {
          if (obj.currentlyWorking)
            return obj.endDate === null || obj.endDate === undefined;
          if (obj.startDate && obj.endDate)
            return obj.endDate.getTime() >= obj.startDate.getTime();
          return true;
        },
        {
          message:
            "End date must be empty if currently working, or must be later than start date",
          path: ["endDate"],
        }
      ),

    defaults: {
      role: "",
      company: "",
      startDate: null,
      endDate: null,
      currentlyWorking: false,
      work: "",
    },
  },

  tester_profile: {
    schema: z.object({
      firstname: z
        .string()
        .min(2, { message: "First name must be at least 2 characters" }),
      lastname: z.string().optional(),
      email: z.string().email("Invalid email"),
      phone_number: z
        .string()
        .min(10, { message: "Phone number must be at least 10 digits" })
        .max(20, { message: "Phone number must be at most 20 characters" })
        .regex(/^[\+]?[0-9\s\-\(\)]+$/, {
          message: "Phone number format is invalid",
        }),
      phone_code: z.string().optional(),
      professionalTitle: z.string().optional(),
      country: z.string().optional(),
      time_zone: z.string().optional(),

      bio: z
        .string()
        .min(50, { message: "Bio must be at least 50 characters" })
        .max(500, { message: "Bio must be at most 500 characters" })
        .optional(),
    }),

    defaults: {
      firstname: "",
      lastname: "",
      email: "",
      phone_number: "",
      phone_code: "",
      professionalTitle: "",
      country: "India",
      time_zone: "",
      bio: "",
    },
  },

  adminAddDomain: {
    schema: z.object({
      domain_name: z.string().min(1, { message: "Domain name is required" }),
      description: z.string().max(500).optional().or(z.literal("")),
    }),
    defaults: {
      domain_name: "",
      description: "",
    },
  },

  adminAddSkill: {
    schema: z.object({
      skill_name: z.string().min(2).max(50),
    }),
    defaults: {
      skill_name: "",
    },
  },

  adminAddSkillCategory: {
    schema: z.object({
      category_name: z.string().min(2).max(100),
      description: z.string().max(500).optional().or(z.literal("")),
    }),
    defaults: {
      category_name: "",
      description: "",
    },
  },

  adminAddCategory: {
    schema: z.object({
      name: z.string().min(2).max(50),
      status: z.boolean().optional(),
    }),
    defaults: {
      name: "",
      status: true,
    },
  },

  adminAddSubCategory: {
    schema: z.object({
      subcategory_name: z.string().min(2).max(50),
      category_id: z.string().min(1, { message: "Category is required" }),
      status: z.boolean().optional(),
    }),
    defaults: {
      subcategory_name: "",
      category_id: "",
      status: true,
    },
  },

  clientAddClientProject: {
    schema: z.object({
      title: z.string().min(2),
      description: z.string().min(10),
      file: z.any().optional(),
      project_type: z.enum(["Fixed", "Hourly"]),
      budget: z.string().min(1),
      amount_currency: z.string().min(1),
      expected_deliverables: z.string().min(2),
      required_skills: z
        .array(z.object({ label: z.string(), value: z.string() }))
        .min(1),
      domain: z
        .array(z.object({ label: z.string(), value: z.string() }))
        .min(1),
      skill_category: z
        .array(z.object({ label: z.string(), value: z.string() }))
        .min(1),
    }),

    defaults: {
      title: "",
      description: "",
      file: undefined,
      project_type: "Fixed",
      budget: "",
      amount_currency: "INR",
      expected_deliverables: "",
      required_skills: [],
      domain: [],
      skill_category: [],
    },
  },

  clientReview: {
    schema: z.object({
      name: z.string().min(1),
      email: z.string().email(),
      review: z.string().min(5),
      rating: z.coerce.number().min(1).max(5),
    }),
    defaults: {
      name: "",
      email: "",
      review: "",
      rating: 1,
    },
  },
} as const;

// ✅ REQUIRED FOR BUILD SUCCESS
export type SchemaKey = keyof typeof schemaRegistry;
