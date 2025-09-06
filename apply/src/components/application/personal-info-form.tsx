"use client";

import { toast } from "sonner";
import {
  Select,
  SelectItem,
  SelectValue,
  SelectTrigger,
  SelectContent,
} from "@/components/ui/select";
import { Campus } from "@/types/Campus";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Department } from "@/types/Department";
import { getAllCampuses } from "@/functions/Campus";
import { getAllDepartments } from "@/functions/Department";
import { ApplicationFormProps } from "@/types/Application";
import { nigerianStates, getLGAs } from "@/lib/nigeria-data";
import { validatePersonalInfoForm } from "@/functions/Application";

export function PersonalInfoForm({
  applicationData,
  updateData,
  onNext,
}: ApplicationFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        await Promise.all([
          getAllCampuses().then((campuses) => setCampuses(campuses)),
          getAllDepartments().then((departments) =>
            setDepartments(departments)
          ),
        ]);
      } catch (error) {
        toast.error((error as Error).message);
      }
    }
    fetchData();
  }, []);

  const handleNext = () => {
    try {
      if (validatePersonalInfoForm(applicationData)) onNext();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-xl font-semibold">Personal Information</div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="campus">Campus</Label>
          <Select
            value={applicationData.campus}
            onValueChange={(value) => updateData({ campus: value })}
          >
            <SelectTrigger id="campus" className="w-full">
              <SelectValue placeholder="Select a campus" />
            </SelectTrigger>
            <SelectContent>
              {campuses.map((campus, i) => (
                <SelectItem key={i} value={campus._id}>
                  {campus.campusName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="program">Program</Label>
          <Select
            value={applicationData.program}
            onValueChange={(value) => updateData({ program: value })}
          >
            <SelectTrigger id="program" className="w-full">
              <SelectValue placeholder="Select a program" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((department, i) => (
                <SelectItem key={i} value={department._id}>
                  {department.programTitle}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="dateOfBirth">Date of Birth</Label>
          <Input
            id="dateOfBirth"
            type="date"
            value={applicationData.dateOfBirth}
            onChange={(e) => updateData({ dateOfBirth: e.target.value })}
          />
        </div>

        <div>
          <Label htmlFor="stateOfOrigin">State of Origin</Label>
          <Select
            value={applicationData.stateOfOrigin}
            onValueChange={(value) => {
              updateData({ stateOfOrigin: value, lga: "" });
            }}
          >
            <SelectTrigger id="stateOfOrigin" className="w-full">
              <SelectValue placeholder="Select state of origin" />
            </SelectTrigger>
            <SelectContent>
              {nigerianStates.map((state) => (
                <SelectItem key={state} value={state}>
                  {state}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="lga">Local Government Area (LGA)</Label>
          <Select
            value={applicationData.lga}
            onValueChange={(value) => updateData({ lga: value })}
            disabled={!applicationData.stateOfOrigin}
          >
            <SelectTrigger id="lga" className="w-full">
              <SelectValue placeholder="Select LGA" />
            </SelectTrigger>
            <SelectContent>
              {applicationData.stateOfOrigin &&
                getLGAs(applicationData.stateOfOrigin as any).map((lga) => (
                  <SelectItem key={lga} value={lga}>
                    {lga}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="contactAddress">Contact Address</Label>
          <Input
            id="contactAddress"
            value={applicationData.contactAddress}
            onChange={(e) => updateData({ contactAddress: e.target.value })}
          />
        </div>

        <div>
          <Label htmlFor="nextOfKin">Next of Kin</Label>
          <Input
            id="nextOfKin"
            value={applicationData.nextOfKin}
            onChange={(e) => updateData({ nextOfKin: e.target.value })}
          />
        </div>

        <div>
          <Label htmlFor="nextOfKinPhone">Next of Kin Phone</Label>

          <Input
            type="tel"
            id="nextOfKinPhone"
            value={applicationData.nextOfKinPhone}
            onChange={(e) => {
              const onlyNumbers = e.target.value.replace(/\D/g, ""); // remove non-digits
              updateData({ nextOfKinPhone: onlyNumbers });
            }}
            pattern="^(?:\+234|0)(7[0-9]|8[0-9]|9[0-9])[0-9]{8}$"
            placeholder="e.g., 08012345678"
            maxLength={11}
          />
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={() => handleNext()}>Next</Button>
      </div>
    </div>
  );
}
