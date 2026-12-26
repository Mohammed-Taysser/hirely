import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { TemplatePreviewCard } from "@/components/templates/TemplatePreviewCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ResumeTemplate } from "@/data/resumeTemplates";
import { useFavoriteTemplates } from "@/hooks/useFavoriteTemplates";
import { ApiError } from "@/lib/api/http";
import { templatesApi } from "@/lib/api/templates.api";
import { mapTemplateDtoToUiTemplate } from "@/lib/templates/template-presenter";
import { useQuery } from "@tanstack/react-query";
import { FileText, Heart, LayoutGrid, List, Loader2, Search, Sparkles } from "lucide-react";

const categories = {
  all: "All Templates",
  favorites: "Favorites",
};

export default function Templates() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { favorites, isFavorite, toggleFavorite } = useFavoriteTemplates();

  const templatesQuery = useQuery({
    queryKey: ["resume-templates-page"],
    queryFn: async () => {
      const templates = await templatesApi.listTemplates();
      return templates.filter((template) => !template.isDeprecated).map(mapTemplateDtoToUiTemplate);
    },
  });

  const resumeTemplates = useMemo(() => templatesQuery.data ?? [], [templatesQuery.data]);

  const filteredTemplates = useMemo(() => {
    return resumeTemplates.filter((template) => {
      const matchesSearch =
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description.toLowerCase().includes(searchQuery.toLowerCase());

      if (categoryFilter === "favorites") {
        return matchesSearch && isFavorite(template.id);
      }

      return matchesSearch;
    });
  }, [categoryFilter, isFavorite, resumeTemplates, searchQuery]);

  const templateStats = useMemo(() => {
    const families = new Set(
      resumeTemplates
        .map((template) => template.metadata?.family)
        .filter((family): family is string => typeof family === "string" && family.length > 0),
    );
    const averageSections =
      resumeTemplates.length > 0
        ? Math.round(
            resumeTemplates.reduce((acc, template) => acc + template.sections.length, 0) /
              resumeTemplates.length,
          )
        : 0;

    return {
      familyCount: families.size,
      averageSections,
      versionedCount: resumeTemplates.filter((template) => Boolean(template.version)).length,
    };
  }, [resumeTemplates]);

  const handleSelectTemplate = (template: ResumeTemplate) => {
    navigate("/resumes/new", { state: { templateId: template.id } });
  };

  if (templatesQuery.isLoading) {
    return (
      <DashboardLayout>
        <div className="min-h-[40vh] flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  if (templatesQuery.isError) {
    const message =
      templatesQuery.error instanceof ApiError
        ? templatesQuery.error.message
        : "Failed to load templates";

    return (
      <DashboardLayout>
        <div className="space-y-4">
          <p className="text-sm text-destructive">{message}</p>
          <Button variant="outline" onClick={() => templatesQuery.refetch()}>
            Retry
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const featuredTemplates = resumeTemplates.slice(0, 2);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Resume Templates</h1>
            <p className="text-muted-foreground mt-2">
              Pick a backend-supported template and start editing.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="px-3 py-1">
              <Sparkles className="h-3.5 w-3.5 mr-1" />
              {resumeTemplates.length} Templates
            </Badge>
            <Badge variant="outline" className="px-3 py-1">
              {templateStats.familyCount} Families
            </Badge>
            <Badge variant="outline" className="px-3 py-1">
              Avg {templateStats.averageSections} Sections
            </Badge>
            <Badge variant="outline" className="px-3 py-1">
              {templateStats.versionedCount} Versioned
            </Badge>
          </div>
        </div>

        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Featured Templates
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {featuredTemplates.map((template) => (
              <TemplatePreviewCard
                key={template.id}
                template={template}
                isLocked={false}
                onSelect={handleSelectTemplate}
                isFavorite={isFavorite(template.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setViewMode("grid")}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Tabs value={categoryFilter} onValueChange={setCategoryFilter}>
          <TabsList>
            {Object.entries(categories).map(([key, label]) => (
              <TabsTrigger key={key} value={key} className="flex items-center gap-1">
                {key === "favorites" && <Heart className="h-3.5 w-3.5" />}
                {label}
                {key === "favorites" && favorites.length > 0 && (
                  <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                    {favorites.length}
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={categoryFilter} className="mt-6">
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                  : "space-y-4"
              }
            >
              {filteredTemplates.map((template) => (
                <TemplatePreviewCard
                  key={template.id}
                  template={template}
                  isLocked={false}
                  onSelect={handleSelectTemplate}
                  isFavorite={isFavorite(template.id)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>

            {filteredTemplates.length === 0 && (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium">No templates found</h3>
                <p className="text-muted-foreground mt-1">Try adjusting your search.</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
