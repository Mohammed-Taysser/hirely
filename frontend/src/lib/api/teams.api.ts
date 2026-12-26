import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type TeamDto = {
  id: string;
  name: string;
  ownerId: string;
  createdAt?: string;
};

export type TeamMemberDto = {
  id: string;
  userId: string;
  email: string;
  role: string;
  status: string;
};

export const teamsApi = {
  listTeams: (): Promise<TeamDto[]> => throwFeatureNotSupported("teams.list"),
  createTeam: (_input: { name: string }) =>
    throwFeatureNotSupported("teams.create") as Promise<TeamDto>,
  inviteMember: (_teamId: string, _input: { email: string; role?: string }) =>
    throwFeatureNotSupported("teams.inviteMember") as Promise<TeamMemberDto>,
  listTeamMembers: (_teamId: string): Promise<TeamMemberDto[]> =>
    throwFeatureNotSupported("teams.members.list"),
  removeMember: (_teamId: string, _memberId: string) =>
    throwFeatureNotSupported("teams.members.remove") as Promise<void>,
};
