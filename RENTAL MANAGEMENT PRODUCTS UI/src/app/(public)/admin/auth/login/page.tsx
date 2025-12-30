"use client";

import { useState } from "react";
import Link from "next/link";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useSmartForm } from "@/hooks/useSmartForm";
import PublicGuard from "@/lib/guards/PublicGuard";
import { schemaRegistry } from "@/lib/validation/schemaRegistry";
import z from "zod";
import useRequest from "@/hooks/useRequest";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setToken, setRole, setUsername } from "@/lib/auth";
import SaveButton from "@/components/shared/ui/button/SaveButton";
import Checkboxs, {
  type CheckboxItem,
} from "@/components/shared/ui/checkbox/Checkboxs";
import { storage } from "@/lib/storage";

const myCheckboxItems = [
  {
    id: "remember",
    label: " Remember me",
    color: "amber",
    defaultChecked: true,
  },
] satisfies CheckboxItem[];

export default function AdminLoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { execute, isLoading } = useRequest();
  const router = useRouter();
  const form = useSmartForm({
    schema: schemaRegistry.login.schema,
    defaultValues: schemaRegistry.login.defaultValues,
  });

  type LoginFields = z.infer<(typeof schemaRegistry)["login"]["schema"]>;
  const errors = form.formState.errors as Partial<
    Record<keyof LoginFields, any>
  >;

  const onSubmit = form.handleSubmit(async (data) => {
    try {
      //  Ensure password is a plain string (not hashed, not object)
      const cleanData = {
        email: data.email.trim(),
        password: data.password.toString().trim(),
      };

      // API call
      const result = await execute({
        method: "POST",
        url: `${process.env.NEXT_PUBLIC_API_URL}/admin/login`,
        data: cleanData,
        withToast: false,
        isPublic: true,

        onSuccess: (res) => {
          const { message, token, admin } = res;
          if (token && admin) {
            setToken(token);
            setRole(admin.role || "admin");
            setUsername(admin.fullName || "Admin");

            storage.set("adminInfo", admin);
            toast.success(message || "Login successful");

            setTimeout(() => {
              router.replace(`/admin/dashboard`);
            }, 2000);

            form.reset();
          } else {
            toast.error(message || "Unexpected response. Please try again.");
          }
        },

        onError: (err) => {
          const errMsg =
            err?.response?.data?.message ||
            "Invalid credentials or server error.";
          toast.error(errMsg);
        },
      });

      if (result?.token) form.reset();
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
    }
  });

  return (
    <PublicGuard>
      <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#0F0F0F] text-white relative overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute top-10 right-[450px] w-[150px] h-[150px] rounded-full bg-gradient-to-br from-[#530061] to-[#0D0A30] z-0" />
        <div className="absolute bottom-0 right-[60px] w-[150px] h-[150px] rounded-full bg-gradient-to-br from-[#530061] to-[#0D0A30] z-0" />

        {/* Left Section */}
        <div className="flex-1 flex items-center px-6 justify-center py-6 relative z-10">
          <div className="space-y-6 max-w-lg text-left">
            <h1 className="text-[25px] sm:text-[45px] md:text-[55px] font-extrabold leading-snug">
              Welcome Back <span className="text-purple-500">.!</span>
            </h1>
            <div className="flex items-center justify-between w-full gap-4">
              <button
                className="border-2 px-2 py-2 lg:px-6 lg:py-3 text-[15px] font-semibold italic 
                             hover:bg-white hover:text-black transition whitespace-nowrap cursor-pointer"
              >
                Skip the lag ?
              </button>
              <div
                className="hidden sm:block flex-1 h-[6px] opacity-30 
                bg-[repeating-linear-gradient(to_right,_#6B7280_0px,_#6B7280_4px,_transparent_4px,_transparent_12px)]"
              />
            </div>
          </div>
        </div>

        {/* Right Section (Login Card) */}
        <div className="flex-1 flex items-center justify-center p-6 relative z-10">
          <div
            className="w-full sm:max-w-[400px] bg-[#0F0F0F]/70 backdrop-blur-md rounded-xl 
        p-4 sm:p-8 md:p-8 lg:p-8 border border-white/20 shadow-md"
          >
            <h2 className="text-[20px] md:text-[30px] lg:text-[30px] font-bold mb-1">
              Login
            </h2>
            <p className="text-sm text-gray-300 mb-6">Glad you’re back.!</p>

            <form onSubmit={onSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="off"
                  className="w-full px-4 py-2 rounded-md bg-black/40 border border-gray-500 
                  placeholder-gray-400 text-white focus:outline-none focus:ring-0"
                  {...form.register("email")}
                />
                {errors.email?.message && (
                  <p className="text-red-500 text-xs px-4">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="relative">
                <input
                  {...form.register("password")}
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  autoComplete="off"
                  className="w-full px-4 py-2 pr-10 rounded-md bg-black/40 border border-gray-500 
                  placeholder-gray-400 text-white focus:outline-none focus:ring-0"
                />
                {errors.password?.message && (
                  <p className="text-red-500 text-xs px-4">
                    {errors.password.message}
                  </p>
                )}
                <div
                  className="absolute right-3 top-[20px] -translate-y-1/2 text-white cursor-pointer"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </div>
              </div>

              <Checkboxs
                items={myCheckboxItems}
                labelColor="text-white font-normal"
              />
              <SaveButton
                label={isLoading ? "Logging in..." : "Login"}
                className="w-full"
              />

              <div className="w-full flex justify-center">
                <Link
                  href="/admin/auth/forgotpassword"
                  className="hover:underline text-[#ffb00d]"
                >
                  Forgot password ?
                </Link>
              </div>
            </form>

            <div className="text-xs mt-4 text-center text-gray-400 space-x-2 flex justify-center">
              <Link href="/#" className="hover:underline">
                Terms & Conditions
              </Link>
              <span>•</span>
              <Link href="/#" className="hover:underline">
                Support
              </Link>
              <span>•</span>
              <Link href="/#" className="hover:underline">
                Customer Care
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PublicGuard>
  );
}
