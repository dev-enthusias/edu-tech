"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addCampus, editCampus, getAllCampuses } from "@/functions/Campus";
import { Campus, InputCampus } from "@/types/Campus";
import { Edit, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function CampusPage() {
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [newCampus, setNewCampus] = useState<InputCampus>({
    campusName: "",
    shortCode: "",
    location: "",
  });
  const [editingCampus, setEditingCampus] = useState<Campus | null>(null);
  const [editCampusData, setEditCampusData] = useState<InputCampus>({
    campusName: "",
    shortCode: "",
    location: "",
  });
  const [isAddCampusDialogOpen, setIsAddCampusDialogOpen] = useState(false);
  const [isEditCampusDialogOpen, setIsEditCampusDialogOpen] = useState(false);

  async function getCampuses() {
    getAllCampuses()
      .then((campuses) => setCampuses(campuses))
      .catch((error) => toast.error((error as Error).message));
  }

  useEffect(() => {
    getCampuses();
  }, []);

  async function handleAddCampus() {
    if (
      !newCampus.campusName.trim() ||
      !newCampus.shortCode.trim() ||
      !newCampus.location.trim()
    ) {
      toast.error("All fields are required");
      return;
    }

    await addCampus(newCampus)
      .then((message) => {
        toast.success(message);
        setIsAddCampusDialogOpen(false);
        setNewCampus({
          campusName: "",
          shortCode: "",
          location: "",
        });
        getCampuses();
      })
      .catch((error) => toast.error((error as Error).message));
  }

  function handleEditCampus(campus: Campus) {
    setEditingCampus(campus);
    setEditCampusData({
      campusName: campus.campusName,
      shortCode: campus.shortCode,
      location: campus.location,
    });
    setIsEditCampusDialogOpen(true);
  }

  async function handleUpdateCampus() {
    if (
      !editingCampus ||
      !editCampusData.campusName.trim() ||
      !editCampusData.shortCode.trim() ||
      !editCampusData.location.trim()
    ) {
      toast.error("All fields are required");
      return;
    }

    await editCampus(editingCampus._id, editCampusData)
      .then((message) => {
        toast.success(message);
        setIsEditCampusDialogOpen(false);
        setEditingCampus(null);
        setEditCampusData({
          campusName: "",
          shortCode: "",
          location: "",
        });
        getCampuses();
      })
      .catch((error) => toast.error((error as Error).message));
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Institution Campuses
          </h1>
          <p className="text-gray-600 mt-1">
            Manage your institution's campuses.
          </p>
        </div>

        <Dialog
          open={isAddCampusDialogOpen}
          onOpenChange={setIsAddCampusDialogOpen}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4" />
              Add Campus
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Campus</DialogTitle>
              <DialogDescription>
                Enter the details for the new campus.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="campus-name" className="text-right">
                  Campus Name
                </Label>
                <Input
                  id="campus-name"
                  value={newCampus.campusName}
                  onChange={(e) =>
                    setNewCampus({ ...newCampus, campusName: e.target.value })
                  }
                  placeholder="e.g., Main Campus"
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="short-code" className="text-right">
                  Short Code
                </Label>
                <Input
                  id="short-code"
                  value={newCampus.shortCode}
                  onChange={(e) =>
                    setNewCampus({ ...newCampus, shortCode: e.target.value })
                  }
                  placeholder="e.g., MC"
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="location" className="text-right">
                  Location
                </Label>
                <Input
                  id="location"
                  value={newCampus.location}
                  onChange={(e) =>
                    setNewCampus({ ...newCampus, location: e.target.value })
                  }
                  placeholder="e.g., Downtown"
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter className="flex gap-x-4">
              <DialogClose>Cancel</DialogClose>
              <Button
                type="button"
                onClick={handleAddCampus}
                disabled={
                  !newCampus.campusName.trim() ||
                  !newCampus.shortCode.trim() ||
                  !newCampus.location.trim()
                }
              >
                Add Campus
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {campuses.map((campus, i) => (
          <Card
            key={i}
            className="border border-gray-200 bg-white hover:shadow-md transition-shadow py-0"
          >
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {campus.campusName}
                    </h3>
                    <span className="text-sm bg-gray-100 text-gray-700 px-2 py-1 rounded">
                      {campus.shortCode}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm">
                    <span className="font-medium">Location:</span>{" "}
                    {campus.location}
                  </p>
                  <p className="text-gray-500 text-xs mt-1">
                    Updated: {new Date(campus.updatedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditCampus(campus)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <Edit className="w-4 h-4" />
                    <span className="sr-only">Edit campus</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog
        open={isEditCampusDialogOpen}
        onOpenChange={setIsEditCampusDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Campus</DialogTitle>
            <DialogDescription>
              Update the details for this campus.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-campus-name" className="text-right">
                Campus Name
              </Label>
              <Input
                id="edit-campus-name"
                value={editCampusData.campusName}
                onChange={(e) =>
                  setEditCampusData({
                    ...editCampusData,
                    campusName: e.target.value,
                  })
                }
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-short-code" className="text-right">
                Short Code
              </Label>
              <Input
                id="edit-short-code"
                value={editCampusData.shortCode}
                onChange={(e) =>
                  setEditCampusData({
                    ...editCampusData,
                    shortCode: e.target.value,
                  })
                }
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-location" className="text-right">
                Location
              </Label>
              <Input
                id="edit-location"
                value={editCampusData.location}
                onChange={(e) =>
                  setEditCampusData({
                    ...editCampusData,
                    location: e.target.value,
                  })
                }
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsEditCampusDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleUpdateCampus}
              disabled={
                !editCampusData.campusName.trim() ||
                !editCampusData.shortCode.trim() ||
                !editCampusData.location.trim()
              }
            >
              Update Campus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {campuses.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-900 text-lg">No campuses found.</p>
          <p className="text-gray-900 text-sm mt-1">
            Click "Add Campus" to create your first campus.
          </p>
        </div>
      )}
    </div>
  );
}
