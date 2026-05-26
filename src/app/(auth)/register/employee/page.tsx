"use client";

import { Suspense } from "react";
import { EmployeeRegistrationFlow } from "@/components/auth/EmployeeRegistrationFlow";

export default function EmployeeRegisterPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-orange-500 border-t-transparent rounded-full" />
      </div>
    }>
      <EmployeeRegistrationFlow />
    </Suspense>
  );
}
