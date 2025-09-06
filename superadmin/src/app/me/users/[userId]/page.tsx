"use client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getOneUser } from "@/functions/User";
import { User as IUser } from "@/types/User";
import { Mail, Phone, User } from "lucide-react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function UserProfilePage() {
  const { userId } = useParams();
  const [user, setUser] = useState<IUser>();

  useEffect(() => {
    if (typeof userId !== "string") return;
    getOneUser(userId)
      .then((user) => setUser(user))
      .catch((error) => toast.error((error as Error).message));
  }, [userId]);

  return (
    <div className="container max-w-5xl mx-auto py-10">
      <div className="mb-10 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground">
          View {user?.fullName} profile information
        </p>
      </div>

      {!user ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-[1fr_2fr]">
          <div className="space-y-6">
            <Card className="bg-white">
              <CardHeader className="flex flex-col items-center justify-center pt-6">
                <div className="relative">
                  {user.photo ? (
                    <Image
                      src={user.photo}
                      alt={user.fullName}
                      width={100}
                      height={100}
                      className="object-cover rounded-circle"
                    />
                  ) : (
                    <Avatar className="h-28 w-28">
                      <AvatarFallback className="text-4xl font-bold">
                        {user.fullName
                          .split(" ")
                          .splice(0, 2)
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
                <CardTitle className="mt-4 text-center text-2xl">
                  {user.fullName}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </CardContent>
            </Card>
          </div>

          <Card className="overflow-hidden bg-white">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Profile Details</CardTitle>
                  <CardDescription>Personal information</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User className="h-4 w-4" />
                    <span>Name</span>
                  </div>
                  <p className="font-medium">{user.fullName}</p>
                </div>
                <Separator />
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span>Email</span>
                  </div>
                  <p className="font-medium">{user.email}</p>
                </div>
                <Separator />
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <span>Phone</span>
                  </div>
                  <p className="font-medium">{user.phone}</p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="bg-muted/40 px-6 py-4">
              <p className="text-xs text-muted-foreground">
                Last updated on {new Date(user.updatedAt).toLocaleDateString()}
              </p>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  );
}
