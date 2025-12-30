"use client";

import { useSmartForm } from "@/hooks/useSmartForm";
import PublicGuard from "@/lib/guards/PublicGuard";
import { toast } from "sonner";
import useRequest from "@/hooks/useRequest";
import { useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { schemaRegistry } from "@/lib/validation/schemaRegistry";
import SaveButton from "@/components/shared/ui/button/SaveButton";
import { useRouter } from "next/navigation";

const forgotPasswordSchema = schemaRegistry.forgotPassword.schema;
const resetPasswordSchema = schemaRegistry.resetPassword.schema;

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { execute, isLoading } = useRequest();

  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");

  const form = useSmartForm<any>({
    schema: step === "email" ? forgotPasswordSchema : resetPasswordSchema,
  });

  type Forgot = z.infer<typeof forgotPasswordSchema>;
  type Reset = z.infer<typeof resetPasswordSchema>;

  const errors = form.formState.errors as Partial<
    Record<keyof (Forgot & Reset), any>
  >;

  const onSubmit = form.handleSubmit(async (data: any) => {
    if (step === "email") {
      const result = await execute({
        method: "POST",
        url: `${process.env.NEXT_PUBLIC_API_URL}/admin/forgot-password`,
        data,
        withToast: false,
        isPublic: true,
        onSuccess: (res) => {
          toast.success(res?.data?.message || "OTP sent successfully!");
          setEmail(data.email);
          setStep("otp");
        },
        onError: (err) => {
          toast.error(
            err?.response?.data?.message ||
              err?.message ||
              "Something went wrong!"
          );
        },
      });

      if (result?.status === 200) form.reset();
    } else {
      const payload = {
        email,
        otp: data.otp,
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword,
      };

      const result = await execute({
        method: "POST",
        url: `${process.env.NEXT_PUBLIC_API_URL}/admin/reset-password`,
        data: payload,
        withToast: false,
        isPublic: true,
        onSuccess: (res) => {
          toast.success(res?.data?.message || "Password reset successfully!");
          form.reset();
          setTimeout(() => router.push("/admin/auth/login"), 2000);
        },
        onError: (err) => {
          toast.error(
            err?.response?.data?.message ||
              err?.message ||
              "Invalid OTP or something went wrong!"
          );
        },
      });

      if (result?.status === 200) form.reset();
    }
  });

  return (
    <PublicGuard>
      <PublicGuard>
        <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#0F0F0F] text-white relative overflow-hidden">
          <div className="absolute top-10 right-[450px] w-[150px] h-[150px] rounded-full bg-gradient-to-br from-[#530061] to-[#0D0A30] z-0" />
          <div className="absolute bottom-0 right-[60px] w-[150px] h-[150px] rounded-full bg-gradient-to-br from-[#530061] to-[#0D0A30] z-0" />

          {/* LEFT */}
          <div className="flex-1 flex items-center px-6 justify-start sm:justify-center lg:justify-center py-6 relative z-10">
            <div className="space-y-6 max-w-lg text-left">
              <h1 className="text-[25px] sm:text-[45px] md:text-[55px] font-extrabold leading-snug">
                No Worries <span className="text-purple-500">.!</span>
              </h1>
              <div className="flex items-center justify-between w-full gap-4">
                <button
                  onClick={() => router.push("/admin/auth/login")}
                  className="border-2 px-2 py-2 lg:px-6 lg:py-3 text-[15px] font-semibold italic hover:bg-white hover:text-black transition whitespace-nowrap"
                >
                  Take me back.!
                </button>
                <div className="hidden sm:block flex-1 h-[6px] opacity-30 bg-[repeating-linear-gradient(to_right,_#6B7280_0px,_#6B7280_4px,_transparent_4px,_transparent_12px)]" />
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div className="flex-1 flex items-center justify-center p-6 relative z-10">
            <div className="w-full sm:max-w-[400px] bg-[#0F0F0F]/70 backdrop-blur-md rounded-xl p-4 sm:p-8 border border-white/20 shadow-md">
              <h2 className="text-[20px] md:text-[30px] font-bold mb-1">
                {step === "email" ? "Forgot Password ?" : "Reset Password"}
              </h2>
              <p className="text-sm text-gray-300 mb-6">
                {step === "email"
                  ? "Please enter your email to receive OTP"
                  : "Enter OTP and new password to reset"}
              </p>

              <form onSubmit={onSubmit} className="space-y-4" noValidate>
                {step === "email" && (
                  <div>
                    <input
                      {...(form.register("email") as any)}
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="off"
                      className={`w-full px-4 py-2 rounded-md bg-black/40 border placeholder-gray-400 text-white focus:outline-none ${
                        errors.email ? "border-red-500" : "border-gray-500"
                      }`}
                    />
                    {errors.email?.message && (
                      <p className="text-red-500 text-xs px-1 pt-1">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                )}

                {step === "otp" && (
                  <>
                    <div>
                      <input
                        {...(form.register("otp") as any)}
                        type="text"
                        placeholder="Enter OTP"
                        className={`w-full px-4 py-2 rounded-md bg-black/40 border placeholder-gray-400 text-white ${
                          errors.otp ? "border-red-500" : "border-gray-500"
                        }`}
                      />
                      {errors.otp?.message && (
                        <p className="text-red-500 text-xs px-1 pt-1">
                          {errors.otp.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <input
                        {...(form.register("newPassword") as any)}
                        type="password"
                        placeholder="Enter new password"
                        className={`w-full px-4 py-2 rounded-md bg-black/40 border placeholder-gray-400 text-white ${
                          errors.newPassword
                            ? "border-red-500"
                            : "border-gray-500"
                        }`}
                      />
                      {errors.newPassword?.message && (
                        <p className="text-red-500 text-xs px-1 pt-1">
                          {errors.newPassword.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <input
                        {...(form.register("confirmPassword") as any)}
                        type="password"
                        placeholder="Confirm new password"
                        className={`w-full px-4 py-2 rounded-md bg-black/40 border placeholder-gray-400 text-white ${
                          errors.confirmPassword
                            ? "border-red-500"
                            : "border-gray-500"
                        }`}
                      />
                      {errors.confirmPassword?.message && (
                        <p className="text-red-500 text-xs px-1 pt-1">
                          {errors.confirmPassword.message}
                        </p>
                      )}
                    </div>
                  </>
                )}

                <SaveButton
                  label={step === "email" ? "Send OTP" : "Reset Password"}
                  className="w-full"
                  isSubmitting={isLoading}
                />

                <div className="w-full flex justify-center pt-4">
                  <Link
                    href="/admin/auth/login"
                    className="hover:underline flex items-center underline text-amber-300"
                  >
                    Back to login
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </PublicGuard>
    </PublicGuard>
  );
}
