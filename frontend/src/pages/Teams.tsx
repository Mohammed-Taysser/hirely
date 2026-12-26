import { useMemo, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Users,
  UserPlus,
  Mail,
  Crown,
  MoreHorizontal,
  Trash2,
  Shield,
  FileText,
  Share2,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { teamsApi, type TeamMemberDto } from "@/lib/api/teams.api";
import { resumesPageApi } from "@/lib/api/resumes-page.api";
import { ApiError } from "@/lib/api/http";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "owner" | "admin" | "member" | "viewer";
  avatar?: string;
  status: "active" | "pending";
}

interface SharedResume {
  id: string;
  title: string;
  sharedBy: string;
  sharedAt: Date;
  permissions: "view" | "comment" | "edit";
}

interface Invitation {
  id: string;
  email: string;
  role: "admin" | "member" | "viewer";
  sentAt: Date;
  status: "pending" | "accepted" | "declined";
}

const roleColors: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  owner: "default",
  admin: "secondary",
  member: "outline",
  viewer: "outline",
};

const EMPTY_MEMBERS: TeamMember[] = [];
const EMPTY_INVITATIONS: Invitation[] = [];
const EMPTY_RESUMES: SharedResume[] = [];

const mapTeamMember = (member: TeamMemberDto): TeamMember => {
  const normalizedRole = (
    ["owner", "admin", "member", "viewer"].includes(member.role) ? member.role : "member"
  ) as TeamMember["role"];
  const normalizedStatus = (
    ["active", "pending"].includes(member.status) ? member.status : "active"
  ) as TeamMember["status"];
  const emailName = member.email.split("@")[0] ?? "member";
  const name = emailName
    .split(/[._-]/g)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  return {
    id: member.id,
    email: member.email,
    name: name || "Team Member",
    role: normalizedRole,
    status: normalizedStatus,
  };
};

export default function Teams() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isPremium = user?.tier === "premium";

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "member" | "viewer">("member");
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [shareEmails, setShareEmails] = useState("");
  const [sharePermission, setSharePermission] = useState<"view" | "comment" | "edit">("view");

  const teamsQuery = useQuery({
    queryKey: ["teams"],
    queryFn: () => teamsApi.listTeams(),
    enabled: isPremium,
  });

  const activeTeamId = teamsQuery.data?.[0]?.id ?? null;

  const membersQuery = useQuery({
    queryKey: ["teams", activeTeamId, "members"],
    queryFn: async () => {
      if (!activeTeamId) {
        return [];
      }

      const members = await teamsApi.listTeamMembers(activeTeamId);
      return members.map(mapTeamMember);
    },
    enabled: isPremium && Boolean(activeTeamId),
  });

  const resumesQuery = useQuery({
    queryKey: ["resumes", "basic", "teams-share"],
    queryFn: async () => {
      const resumes = await resumesPageApi.listBasicResumes();
      return resumes.map<SharedResume>((resume) => ({
        id: resume.id,
        title: resume.name,
        sharedBy: "You",
        sharedAt: new Date(resume.updatedAt),
        permissions: "view",
      }));
    },
    enabled: isPremium,
  });

  const createTeamMutation = useMutation({
    mutationFn: (name: string) => teamsApi.createTeam({ name }),
    onSuccess: () => {
      toast.success("Team created");
      void queryClient.invalidateQueries({ queryKey: ["teams"] });
    },
    onError: (error: unknown) => {
      toast.error(
        error instanceof ApiError || error instanceof Error ? error.message : "Failed to create team",
      );
    },
  });

  const inviteMemberMutation = useMutation({
    mutationFn: (input: { teamId: string; email: string; role: "admin" | "member" | "viewer" }) =>
      teamsApi.inviteMember(input.teamId, { email: input.email, role: input.role }),
    onSuccess: () => {
      toast.success("Invitation sent");
      setInviteEmail("");
      setInviteDialogOpen(false);
      if (activeTeamId) {
        void queryClient.invalidateQueries({ queryKey: ["teams", activeTeamId, "members"] });
      }
    },
    onError: (error: unknown) => {
      toast.error(
        error instanceof ApiError || error instanceof Error
          ? error.message
          : "Failed to invite member",
      );
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: (input: { teamId: string; memberId: string }) =>
      teamsApi.removeMember(input.teamId, input.memberId),
    onSuccess: () => {
      toast.success("Member removed");
      if (activeTeamId) {
        void queryClient.invalidateQueries({ queryKey: ["teams", activeTeamId, "members"] });
      }
    },
    onError: (error: unknown) => {
      toast.error(
        error instanceof ApiError || error instanceof Error
          ? error.message
          : "Failed to remove member",
      );
    },
  });

  const members = membersQuery.data ?? EMPTY_MEMBERS;
  const sharedResumes = resumesQuery.data ?? EMPTY_RESUMES;

  const invitations = useMemo<Invitation[]>(() => {
    return members
      .filter((member) => member.status === "pending")
      .map((member) => ({
        id: member.id,
        email: member.email,
        role: member.role === "owner" ? "admin" : member.role,
        sentAt: new Date(),
        status: "pending",
      }));
  }, [members]);

  const pendingInvitations = invitations ?? EMPTY_INVITATIONS;

  const handleInviteMember = () => {
    if (!activeTeamId) {
      toast.error("No team available to invite members");
      return;
    }
    if (!inviteEmail) {
      toast.error("Please enter an email address");
      return;
    }

    inviteMemberMutation.mutate({
      teamId: activeTeamId,
      email: inviteEmail,
      role: inviteRole,
    });
  };

  const handleRemoveMember = (memberId: string) => {
    const member = members.find((currentMember) => currentMember.id === memberId);
    if (member?.role === "owner") {
      toast.error("Cannot remove the team owner");
      return;
    }
    if (!activeTeamId) {
      toast.error("No team selected");
      return;
    }

    removeMemberMutation.mutate({ teamId: activeTeamId, memberId });
  };

  const handleCancelInvitation = (invitationId: string) => {
    if (!activeTeamId) {
      toast.error("No team selected");
      return;
    }
    removeMemberMutation.mutate({ teamId: activeTeamId, memberId: invitationId });
  };

  const handleShareResume = () => {
    if (!selectedResumeId) {
      toast.error("Please select a resume");
      return;
    }
    if (!shareEmails) {
      toast.error("Please enter email addresses");
      return;
    }

    toast.info("Resume sharing API is not available yet. UI is ready for backend integration.");
    setShareEmails("");
    setShareDialogOpen(false);
  };

  const handleUpdateMemberRole = (_memberId: string, _newRole: TeamMember["role"]) => {
    toast.info("Member role update API is not available yet.");
  };

  if (!isPremium) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center py-20">
          <div className="text-center max-w-md">
            <Crown className="h-16 w-16 mx-auto text-yellow-500 mb-4" />
            <h2 className="text-2xl font-bold mb-2">Premium Feature</h2>
            <p className="text-muted-foreground mb-6">
              Team collaboration is available exclusively for Premium users. Upgrade your plan to
              invite team members, share resumes, and collaborate on projects.
            </p>
            <Button size="lg">
              <Crown className="h-4 w-4 mr-2" />
              Upgrade to Premium
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold">Team</h1>
            <p className="text-muted-foreground mt-1">
              Collaborate with your team on resumes and cover letters
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!activeTeamId && (
              <Button
                variant="outline"
                onClick={() => createTeamMutation.mutate(`${user?.name ?? "My"} Team`)}
                disabled={createTeamMutation.isPending}
              >
                {createTeamMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Create Team
              </Button>
            )}
            <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
              <DialogTrigger asChild>
                <Button disabled={!activeTeamId}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Invite Member
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Invite Team Member</DialogTitle>
                  <DialogDescription>
                    Send an invitation to join your team. They'll receive an email with instructions.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="colleague@example.com"
                      value={inviteEmail}
                      onChange={(event) => setInviteEmail(event.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Select
                      value={inviteRole}
                      onValueChange={(value: "admin" | "member" | "viewer") => setInviteRole(value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin - Full access</SelectItem>
                        <SelectItem value="member">Member - Can edit and comment</SelectItem>
                        <SelectItem value="viewer">Viewer - Can only view</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setInviteDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleInviteMember} disabled={inviteMemberMutation.isPending}>
                    {inviteMemberMutation.isPending && (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    )}
                    <Mail className="h-4 w-4 mr-2" />
                    Send Invitation
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {(teamsQuery.isError || membersQuery.isError || resumesQuery.isError) && (
          <Card variant="flat" className="border-destructive/30">
            <CardContent className="py-4 text-sm text-destructive">
              {teamsQuery.error instanceof ApiError || teamsQuery.error instanceof Error
                ? teamsQuery.error.message
                : membersQuery.error instanceof ApiError || membersQuery.error instanceof Error
                  ? membersQuery.error.message
                  : resumesQuery.error instanceof ApiError || resumesQuery.error instanceof Error
                    ? resumesQuery.error.message
                    : "Failed to load team collaboration data"}
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Team Members</p>
                  <p className="text-2xl font-bold">{members.filter((member) => member.status === "active").length}</p>
                </div>
                <Users className="h-8 w-8 text-primary opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Shared Resumes</p>
                  <p className="text-2xl font-bold">{sharedResumes.length}</p>
                </div>
                <Share2 className="h-8 w-8 text-primary opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Invitations</p>
                  <p className="text-2xl font-bold">{pendingInvitations.length}</p>
                </div>
                <Mail className="h-8 w-8 text-primary opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="members" className="space-y-4">
          <TabsList>
            <TabsTrigger value="members">Team Members</TabsTrigger>
            <TabsTrigger value="shared">Shared Resumes</TabsTrigger>
            <TabsTrigger value="invitations">Pending Invitations</TabsTrigger>
          </TabsList>

          <TabsContent value="members" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>Manage your team members and their roles</CardDescription>
              </CardHeader>
              <CardContent>
                {membersQuery.isLoading ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {members.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <Avatar>
                            <AvatarImage src={member.avatar} />
                            <AvatarFallback>
                              {member.name
                                .split(" ")
                                .map((name) => name[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{member.name}</p>
                              {member.role === "owner" && <Crown className="h-4 w-4 text-yellow-500" />}
                              {member.status === "pending" && (
                                <Badge variant="outline" className="text-xs">
                                  Pending
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{member.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant={roleColors[member.role]}>
                            {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                          </Badge>
                          {member.role !== "owner" && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => handleUpdateMemberRole(member.id, "admin")}
                                >
                                  <Shield className="h-4 w-4 mr-2" />
                                  Make Admin
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleUpdateMemberRole(member.id, "member")}
                                >
                                  <Users className="h-4 w-4 mr-2" />
                                  Make Member
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleUpdateMemberRole(member.id, "viewer")}
                                >
                                  <FileText className="h-4 w-4 mr-2" />
                                  Make Viewer
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => handleRemoveMember(member.id)}
                                  disabled={removeMemberMutation.isPending}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Remove
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                      </div>
                    ))}
                    {members.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No team members yet</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="shared" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Shared Resumes</CardTitle>
                  <CardDescription>Resumes available for team sharing</CardDescription>
                </div>
                <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" disabled={sharedResumes.length === 0}>
                      <Share2 className="h-4 w-4 mr-2" />
                      Share Resume
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Share Resume</DialogTitle>
                      <DialogDescription>Share a resume with team members</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Select Resume</Label>
                        <Select value={selectedResumeId} onValueChange={setSelectedResumeId}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose a resume" />
                          </SelectTrigger>
                          <SelectContent>
                            {sharedResumes.map((resume) => (
                              <SelectItem key={resume.id} value={resume.id}>
                                {resume.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Share With (emails, comma-separated)</Label>
                        <Input
                          placeholder="email1@example.com, email2@example.com"
                          value={shareEmails}
                          onChange={(event) => setShareEmails(event.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Permissions</Label>
                        <Select
                          value={sharePermission}
                          onValueChange={(value: "view" | "comment" | "edit") =>
                            setSharePermission(value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="view">View Only</SelectItem>
                            <SelectItem value="comment">Can Comment</SelectItem>
                            <SelectItem value="edit">Can Edit</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setShareDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleShareResume}>
                        <Share2 className="h-4 w-4 mr-2" />
                        Share
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {resumesQuery.isLoading ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sharedResumes.map((resume) => (
                      <div key={resume.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <FileText className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{resume.title}</p>
                            <p className="text-sm text-muted-foreground">
                              Updated {resume.sharedAt.toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline">
                          {resume.permissions === "view" && "View Only"}
                          {resume.permissions === "comment" && "Can Comment"}
                          {resume.permissions === "edit" && "Can Edit"}
                        </Badge>
                      </div>
                    ))}
                    {sharedResumes.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        <Share2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No resumes available</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="invitations" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Pending Invitations</CardTitle>
                <CardDescription>Manage outstanding team invitations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingInvitations.map((invitation) => (
                    <div
                      key={invitation.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                          <Mail className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">{invitation.email}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            Pending invitation
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={roleColors[invitation.role]}>
                          {invitation.role.charAt(0).toUpperCase() + invitation.role.slice(1)}
                        </Badge>
                        {invitation.status === "pending" && (
                          <Badge variant="outline" className="gap-1">
                            <Clock className="h-3 w-3" />
                            Pending
                          </Badge>
                        )}
                        {invitation.status === "accepted" && (
                          <Badge variant="default" className="gap-1 bg-green-500">
                            <CheckCircle className="h-3 w-3" />
                            Accepted
                          </Badge>
                        )}
                        {invitation.status === "declined" && (
                          <Badge variant="destructive" className="gap-1">
                            <XCircle className="h-3 w-3" />
                            Declined
                          </Badge>
                        )}
                        {invitation.status === "pending" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCancelInvitation(invitation.id)}
                            disabled={removeMemberMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                  {pendingInvitations.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Mail className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No pending invitations</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
