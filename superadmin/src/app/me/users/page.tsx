"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Ellipsis, Eye, Search } from "lucide-react";
import { Application } from "@/types/Application";
import { formatDate } from "@/lib/utils";
import { User } from "@/types/User";
import { getAllUsers } from "@/functions/User";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Department } from "@/types/Department";
import { getAllDepartments } from "@/functions/Department";
import { assignLecturer } from "@/functions/Lecturer";

export default function UsersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [roleFilter, setRoleFilter] = useState<User["role"] | "all">("all");
  const [selectedDepartment, setSelectedDepartment] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        await Promise.all([
          getAllUsers().then((users) => setUsers(users)),
          getAllDepartments().then((departments) =>
            setDepartments(departments),
          ),
        ]);
      } catch (error) {
        toast.error((error as Error).message);
      }
    }
    fetchData();
  }, []);

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  async function assignLecturerToDepartment(
    userId: string,
    department: string,
  ) {
    try {
      if (!userId || !department) return;
      await assignLecturer({ userId, department })
        .then((message) => toast.success(message))
        .catch((error) => toast.error((error as Error).message));
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  return (
    <div className="container mx-auto py-10 px-4">
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>
            View and manage all activated user. Use the filters to narrow down
            results.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email or phone"
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="gap-2">
              <Select
                value={roleFilter}
                onValueChange={(role) =>
                  setRoleFilter(role as User["role"] | "all")
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="User roles" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Users</SelectItem>
                  <SelectItem value="User">User</SelectItem>
                  <SelectItem value="Student">Student</SelectItem>
                  <SelectItem value="Lecturer">Lecturer</SelectItem>
                  <SelectItem value="Super Admin">Super Admin</SelectItem>
                  <SelectItem value="Financial Officer">
                    Financial Officer
                  </SelectItem>
                  <SelectItem value="Admissions Officer">
                    Admissions Officer
                  </SelectItem>
                  <SelectItem value="General Academics Officer">
                    General Academics Officer
                  </SelectItem>
                  <SelectItem value="General Examination Officer">
                    General Examination Officer
                  </SelectItem>
                  <SelectItem value="Department Academics Officer">
                    Department Academics Officer
                  </SelectItem>
                  <SelectItem value="Department Examination Officer">
                    Department Examination Officer
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Fullname</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone number</TableHead>
                  <TableHead>Registered on</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user, i) => (
                    <TableRow key={user._id}>
                      <TableCell className="font-medium">{i + 1}</TableCell>
                      <TableCell>{user.fullName}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.phone}</TableCell>
                      <TableCell>{formatDate(user.createdAt)}</TableCell>
                      <TableCell>{user.role}</TableCell>
                      <TableCell className="text-right flex justify-end">
                        <Dialog>
                          <DropdownMenu>
                            <DropdownMenuTrigger>
                              <Ellipsis size={10} />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="bg-white">
                              <DropdownMenuItem asChild>
                                <Link href={`/me/users/${user._id}`}>
                                  View Profile
                                </Link>
                              </DropdownMenuItem>
                              {user.role === "Lecturer" && (
                                <DialogTrigger asChild>
                                  <DropdownMenuItem>
                                    Assign Department
                                  </DropdownMenuItem>
                                </DialogTrigger>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Assign Department</DialogTitle>
                              <DialogDescription>
                                Assign {user.fullName} to a department from
                                where they wil be assigned to a course
                              </DialogDescription>
                            </DialogHeader>
                            <Select
                              value={selectedDepartment}
                              onValueChange={(department) =>
                                setSelectedDepartment(department)
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Assign department" />
                              </SelectTrigger>
                              <SelectContent className="bg-white">
                                {departments.map((department, i) => (
                                  <SelectItem key={i} value={department._id}>
                                    {department.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <DialogFooter>
                              <DialogClose asChild>
                                <Button
                                  type="submit"
                                  onClick={() =>
                                    assignLecturerToDepartment(
                                      user._id,
                                      selectedDepartment,
                                    )
                                  }
                                >
                                  Confirm
                                </Button>
                              </DialogClose>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center py-6 text-muted-foreground"
                    >
                      No user found matching your filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
