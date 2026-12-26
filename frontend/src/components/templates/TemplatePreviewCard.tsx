import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ResumeTemplate } from "@/data/resumeTemplates";
import { renderTemplateSampleHtml } from "@/lib/templates/template-runtime";
import { cn } from "@/lib/utils";
import { ArrowRight, Eye, Heart, Lock } from "lucide-react";

interface TemplatePreviewCardProps {
  template: ResumeTemplate;
  isLocked: boolean;
  onSelect: (template: ResumeTemplate) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (templateId: string) => void;
}

const coreSectionTypes = new Set(["contact", "summary", "experience", "education", "skills"]);

const sectionLabelByType: Record<string, string> = {
  contact: "Contact",
  summary: "Summary",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications",
  courses: "Courses",
  languages: "Languages",
  volunteer: "Volunteer",
  publications: "Publications",
  references: "References",
  awards: "Awards",
};

const getSectionLabel = (type: string): string => sectionLabelByType[type] ?? type;

const toSectionSummary = (types: string[]): string => {
  if (types.length === 0) {
    return "None";
  }

  if (types.length <= 4) {
    return types.map(getSectionLabel).join(", ");
  }

  return `${types
    .slice(0, 4)
    .map(getSectionLabel)
    .join(", ")}, +${types.length - 4} more`;
};

export function TemplatePreviewCard({
  template,
  isLocked,
  onSelect,
  isFavorite = false,
  onToggleFavorite,
}: TemplatePreviewCardProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  const templateHtml = useMemo(() => renderTemplateSampleHtml(template.id), [template.id]);
  const coreSections = useMemo(
    () => template.sections.filter((section) => coreSectionTypes.has(section.type)),
    [template.sections],
  );
  const additionalSections = useMemo(
    () => template.sections.filter((section) => !coreSectionTypes.has(section.type)),
    [template.sections],
  );

  return (
    <>
      <Card
        className={cn(
          "group relative overflow-hidden transition-all duration-300 hover:shadow-lg",
          isLocked && "opacity-75",
        )}
      >
        {onToggleFavorite && !isLocked && (
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "absolute top-2 right-2 z-20 h-8 w-8 rounded-full bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity",
              isFavorite && "opacity-100",
            )}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(template.id);
            }}
          >
            <Heart
              className={cn(
                "h-4 w-4 transition-colors",
                isFavorite ? "fill-red-500 text-red-500" : "text-muted-foreground",
              )}
            />
          </Button>
        )}

        <div className="h-56 relative bg-muted/20 border-b border-border overflow-hidden">
          <iframe
            className="w-[180%] h-[180%] origin-top-left scale-[0.55] pointer-events-none"
            srcDoc={templateHtml}
            sandbox=""
            title={`${template.name} preview`}
          />

          {isLocked && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-10">
              <div className="text-center">
                <Lock className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm font-medium">Upgrade to {template.tier.toUpperCase()}</p>
              </div>
            </div>
          )}

          {!isLocked && (
            <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 z-10">
              <Button onClick={() => setPreviewOpen(true)} variant="outline">
                <Eye className="mr-2 h-4 w-4" />
                Preview
              </Button>
              <Button onClick={() => onSelect(template)}>
                Use
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold">{template.name}</h3>
              <p className="text-sm text-muted-foreground mt-1">{template.description}</p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Badge variant="outline" className="text-[11px] h-5 px-1.5">
                  {template.id}
                </Badge>
                {template.version && (
                  <Badge variant="outline" className="text-[11px] h-5 px-1.5">
                    v{template.version}
                  </Badge>
                )}
                {template.metadata?.family && (
                  <Badge variant="outline" className="text-[11px] h-5 px-1.5">
                    {template.metadata.family}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Core sections: {toSectionSummary(coreSections.map((section) => section.type))}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Additional sections:{" "}
                {toSectionSummary(additionalSections.map((section) => section.type))}
              </p>
            </div>
            <Badge
              variant={
                template.tier === "free"
                  ? "secondary"
                  : template.tier === "pro"
                    ? "default"
                    : "outline"
              }
            >
              {template.tier.toUpperCase()}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-6xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{template.name}</DialogTitle>
            <DialogDescription>{template.description}</DialogDescription>
          </DialogHeader>

          <div className="rounded-xl border border-border overflow-hidden bg-white">
            <iframe
              className="w-full h-[75vh]"
              srcDoc={templateHtml}
              sandbox=""
              title={`${template.name} full preview`}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
