"use client";

import { useEffect, useState, useRef } from "react";
import { FaPhoneAlt, FaEnvelope, FaCamera } from "react-icons/fa";
import Image from "next/image";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "sonner";
import { z } from "zod";
import PhoneInputWithCountry from "@/components/shared/ui/phoneInput/PhoneInputWithCountry";
import CancelButton from "@/components/shared/ui/button/CancelButton";
import { useSmartForm } from "@/hooks/useSmartForm";
import useRequest from "@/hooks/useRequest";
import { schemaRegistry } from "@/lib/validation/schemaRegistry";

export default function ProfilePage() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [displayProfile, setDisplayProfile] = useState<
    z.infer<typeof schemaRegistry.profile.schema>
  >(schemaRegistry.profile.defaults);

  const [phoneData, setPhoneData] = useState({
    phoneCode: "+91",
    phoneNumber: "",
  });

  const { execute: fetchProfile } = useRequest();
  const { execute: updateProfile, isLoading: IsProfilesubmitting } =
    useRequest();

  const profileForm = useSmartForm({
    schema: schemaRegistry.profile.schema,
    defaultValues: schemaRegistry.profile.defaults,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSelectedImage(URL.createObjectURL(file));
  };

  const handleImageClick = () => fileInputRef.current?.click();

  // Fetch Profile
  const loadProfile = async () => {
    try {
      const result = await fetchProfile({
        method: "GET",
        url: `${process.env.NEXT_PUBLIC_API_URL}/admin/profile`,
        withToast: false,
        onSuccess: (res) => {
          const profile = res?.data || res;

          profileForm.reset({
            firstname: profile.fullName?.split(" ")[0] || "",
            lastname: profile.fullName?.split(" ")[1] || "",
            email: profile.email || "",
            phone_number: profile.contactNumber || "",
          });

          setPhoneData({
            phoneCode: "+91",
            phoneNumber: profile.contactNumber?.replace("+91", "") || "",
          });

          setDisplayProfile({
            firstname: profile.fullName?.split(" ")[0] || "",
            lastname: profile.fullName?.split(" ")[1] || "",
            email: profile.email || "",
            phone_number: profile.contactNumber || "",
            profile_pic: profile.profileImage || null,
          });
        },
      });

      return result;
    } catch {
      toast.error("Error loading profile");
    }
  };

  // Update Profile
  const onSubmitProfile = profileForm.handleSubmit(async (data) => {
    try {
      const finalPhone = `${phoneData.phoneCode}${phoneData.phoneNumber}`;

      const payload = {
        fullName: `${data.firstname} ${data.lastname}`,
        email: data.email,
        contactNumber: finalPhone,
      };

      const result = await updateProfile({
        method: "PUT",
        url: `${process.env.NEXT_PUBLIC_API_URL}/admin/update-profile`,
        data: payload,
        withToast: false, // <-- custom toast show karenge
      });

      // 👍 FIX: Show proper success toast
      if (result?.data?.success || result?.success) {
        toast.success(result?.data?.message || "Profile updated successfully!");
      }

      await loadProfile();
    } catch {
      toast.error("Failed to update profile");
    }
  });

  useEffect(() => {
    loadProfile();
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Sidebar */}
      <div className="bg-[#4315504f] border border-[#ffffff3d] rounded-xl p-6">
        <div className="flex flex-col items-center">
          <div className="relative w-[100px] h-[100px]">
            <Image
              src={
                selectedImage ||
                displayProfile?.profile_pic ||
                "/assets/images/profile.png"
              }
              alt="User"
              width={100}
              height={100}
              className="rounded-full object-cover"
            />

            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              onChange={handleFileChange}
            />

            <div
              onClick={handleImageClick}
              className="absolute top-0 right-0 bg-gray-800 p-2 rounded-full text-white cursor-pointer"
            >
              <FaCamera size={14} />
            </div>
          </div>

          <h4 className="text-lg font-bold text-amber-300">
            {displayProfile.firstname} {displayProfile.lastname}
          </h4>

          <p className="text-sm text-white">Admin</p>
        </div>

        <div className="mt-6 space-y-3 text-white">
          <div className="flex items-center gap-2">
            <FaPhoneAlt />
            <span>{displayProfile.phone_number}</span>
          </div>

          <div className="flex items-center gap-2">
            <FaEnvelope />
            <span>{displayProfile.email}</span>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="bg-[#4315504f] border border-[#ffffff3d] rounded-xl p-4 lg:col-span-2">
        <form
          onSubmit={onSubmitProfile}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            type="text"
            placeholder="First Name"
            {...profileForm.register("firstname")}
            className="w-full border px-2 py-2 h-[43px] rounded bg-transparent text-white"
          />

          <input
            type="text"
            placeholder="Last Name"
            {...profileForm.register("lastname")}
            className="w-full border px-2 py-2 h-[43px] rounded bg-transparent text-white"
          />

          <input
            type="email"
            placeholder="Email"
            {...profileForm.register("email")}
            className="w-full border px-2 py-2 h-[43px] rounded bg-transparent text-white"
          />

          <PhoneInputWithCountry
            phoneCode={phoneData.phoneCode}
            phoneNumber={phoneData.phoneNumber}
            onChange={({ phoneCode, phoneNumber }) => {
              setPhoneData({ phoneCode, phoneNumber });
              profileForm.setValue("phone_number", phoneNumber);
            }}
          />

          <div className="md:col-span-2 flex justify-end gap-2">
            <CancelButton onClick={() => profileForm.reset(displayProfile)} />

            <button
              type="submit"
              disabled={IsProfilesubmitting}
              className="px-5 py-2 bg-[#273878] text-white rounded-md"
            >
              {IsProfilesubmitting ? (
                <AiOutlineLoading3Quarters className="animate-spin text-xl" />
              ) : (
                "Save"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
