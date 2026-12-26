import { useMemo, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "react-router-dom";
import {
  FileText,
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Download,
  Eye,
  Filter,
  Copy,
  Loader2,
  Star,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDistanceToNow } from "date-fns";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { resumesPageApi } from "@/lib/api/resumes-page.api";
import { ApiError } from "@/lib/api/http";
import type { ResumeDto } from "@/lib/api/resumes.api";
import { Tier } from "@/types";
import { toast } from "sonner";

type ResumeListItem = {
  id: string;
  title: string;
  tier: Tier;
  isDefault: boolean;
  sectionsCount: number;
  updatedAt: Date;
  templateId: string;
  templateVersion?: string | null;
  themeConfig?: Record<string, unknown> | null;
  data: Record<string, unknown>;
};

const toTier = (planCode?: string): Tier => {
  const normalized = planCode?.toUpperCase();
  if (normalized === "PRO") {
    return "pro";
  }
  if (normalized === "PLUS" || normalized === "PREMIUM") {
    return "premium";
  }
  return "free";
};

const mapResumeDtoToListItem = (resume: ResumeDto): ResumeListItem => {
  const sectionCount =
    resume.data &&
    typeof resume.data === "object" &&
    "sections" in resume.data &&
    resume.data.sections &&
    typeof resume.data.sections === "object"
      ? Object.keys(resume.data.sections as Record<string, unknown>).length
      : 0;

  const planCode =
    resume.themeConfig &&
    typeof resume.themeConfig === "object" &&
    "planCode" in resume.themeConfig &&
    typeof resume.themeConfig.planCode === "string"
      ? resume.themeConfig.planCode
      : undefined;

  return {
    id: resume.id,
    title: resume.name,
    tier: toTier(planCode),
    isDefault: resume.isDefault,
    sectionsCount: sectionCount,
    updatedAt: new Date(resume.updatedAt),
    templateId: resume.templateId,
    templateVersion: resume.templateVersion,
    themeConfig: resume.themeConfig ?? null,
    data: resume.data ?? {},
  };
};

export default function Resumes() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTier, setFilterTier] = useState<Tier | "all">("all");

  const resumesQuery = useQuery({
    queryKey: ["resumes-page"],
    queryFn: async () => {
      const result = await resumesPageApi.listResumes({ page: 1, limit: 100 });
      return result.data.map(mapResumeDtoToListItem);
    },
  });

  const deleteResumeMutation = useMutation({
    mutationFn: (resumeId: string) => resumesPageApi.deleteResume(resumeId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["resumes-page"] });
      toast.success("Resume deleted");
    },
    onError: (error) => {
      const message = error instanceof ApiError ? error.message : "Failed to delete resume";
      toast.error(message);
    },
  });

  const duplicateResumeMutation = useMutation({
    mutationFn: (resume: ResumeListItem) =>
      resumesPageApi.createResume({
        name: `${resume.title} (Copy)`,
        data: resume.data,
        templateId: resume.templateId,
        templateVersion: resume.templateVersion,
        themeConfig: resume.themeConfig ?? undefined,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["resumes-page"] });
      toast.success("Resume duplicated successfully");
    },
    onError: (error) => {
      const message = error instanceof ApiError ? error.message : "Failed to duplicate resume";
      toast.error(message);
    },
  });

  const setDefaultMutation = useMutation({
    mutationFn: (resumeId: string) => resumesPageApi.setDefaultResume(resumeId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["resumes-page"] });
      toast.success("Default resume updated");
    },
    onError: (error) => {
      const message = error instanceof ApiError ? error.message : "Failed to set default resume";
      toast.error(message);
    },
  });

  const filteredResumes = useMemo(() => {
    const resumes = resumesQuery.data ?? [];
    return resumes.filter((resume) => {
      const matchesSearch = resume.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTier = filterTier === "all" || resume.tier === filterTier;
      return matchesSearch && matchesTier;
    });
  }, [filterTier, resumesQuery.data, searchQuery]);

  const isMutating =
    deleteResumeMutation.isPending || duplicateResumeMutation.isPending || setDefaultMutation.isPending;

  const isLoading = resumesQuery.isLoading;
  const loadError = resumesQuery.error instanceof ApiError ? resumesQuery.error.message : null;

  const handleDuplicate = (resume: ResumeListItem) => {
    duplicateResumeMutation.mutate(resume);
  };

  const handleDelete = (resumeId: string) => {
    deleteResumeMutation.mutate(resumeId);
  };

  const handleSetDefault = (resumeId: string) => {
    setDefaultMutation.mutate(resumeId);
  };

  const handleOpenEditor = (resumeId: string) => {
    navigate(`/resumes/${resumeId}`);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="min-h-[40vh] flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  if (loadError) {
    return (
      <DashboardLayout>
        <Card variant="flat">
          <CardContent className="py-10 text-center space-y-3">
            <p className="text-sm text-destructive">{loadError}</p>
            <Button variant="outline" onClick={() => resumesQuery.refetch()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  if (!resumesQuery.data) {
    return null;
  }

  const totalResumes = resumesQuery.data.length;

  const headerDescription =
    totalResumes === 0
      ? "Create your first resume."
      : `Manage ${totalResumes} resume${totalResumes === 1 ? "" : "s"}.`;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">Resumes</h1>
            <p className="text-muted-foreground mt-1">{headerDescription}</p>
          </div>
          <Button variant="hero" asChild>
            <Link to="/resumes/new">
              <Plus className="mr-2 h-4 w-4" />
              Create Resume
            </Link>
          </Button>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search resumes..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Filter className="mr-2 h-4 w-4" />
                {filterTier === "all" ? "All Tiers" : filterTier.charAt(0).toUpperCase() + filterTier.slice(1)}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setFilterTier("all")}>All Tiers</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterTier("free")}>Free</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterTier("pro")}>Pro</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterTier("premium")}>Premium</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Resume Grid */}
        {filteredResumes.length === 0 ? (
          <Card variant="flat" className="border-2 border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
                <FileText className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No resumes found</h3>
              <p className="text-muted-foreground text-center mb-6">
                {searchQuery || filterTier !== "all"
                  ? "Try adjusting your search or filter criteria."
                  : "Create your first resume to get started."}
              </p>
              {!searchQuery && filterTier === "all" && (
                <Button variant="hero" asChild>
                  <Link to="/resumes/new">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Resume
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResumes.map((resume, index) => (
              <Card
                key={resume.id}
                variant="interactive"
                className="group animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center">
                      <FileText className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                          disabled={isMutating}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleOpenEditor(resume.id)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenEditor(resume.id)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Preview
                        </DropdownMenuItem>
                        {!resume.isDefault && (
                          <DropdownMenuItem onClick={() => handleSetDefault(resume.id)}>
                            <Star className="mr-2 h-4 w-4" />
                            Set as Default
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => handleDuplicate(resume)}>
                          <Copy className="mr-2 h-4 w-4" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate(`/resumes/${resume.id}`)}>
                          <Download className="mr-2 h-4 w-4" />
                          Export
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(resume.id)}>
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <CardTitle className="text-lg mt-4 flex items-center gap-2">
                    {resume.title}
                    {resume.isDefault && (
                      <Badge variant="secondary" className="text-xs">
                        Default
                      </Badge>
                    )}
                  </CardTitle>
                  <CardDescription>Updated {formatDistanceToNow(resume.updatedAt)} ago</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <Badge variant={resume.tier}>{resume.tier}</Badge>
                    <span className="text-sm text-muted-foreground">{resume.sectionsCount} sections</span>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Add New Resume Card */}
            <Card
              variant="flat"
              className="border-2 border-dashed hover:border-accent hover:bg-accent/5 transition-all cursor-pointer"
            >
              <Link to="/resumes/new" className="flex flex-col items-center justify-center h-full min-h-[200px] p-6">
                <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center mb-4 group-hover:bg-accent/10">
                  <Plus className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="font-medium text-muted-foreground">Create New Resume</p>
              </Link>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
