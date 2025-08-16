"use client";

import * as React from "react";
import { generateListingDescription } from "@/ai/flows/generate-listing-description";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Terminal } from "lucide-react";
import { Textarea } from "./ui/textarea";

export function ListingGenerator() {
  const [description, setDescription] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [propertyDetails, setPropertyDetails] = React.useState("");
  const { toast } = useToast();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setDescription("");
    try {
      const result = await generateListingDescription({ propertyDetails });
      setDescription(result.description);
    } catch (e) {
      console.error(e);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to generate description. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Textarea
          placeholder='Paste property details here. e.g., {"lot": "1", "address": "19 Twenty Eight Ave Austral", ...}'
          value={propertyDetails}
          onChange={(e) => setPropertyDetails(e.target.value)}
          className="h-48"
          required
        />
        <Button type="submit" disabled={isLoading || !propertyDetails}>
          {isLoading ? "Generating..." : "Generate Description"}
        </Button>
      </form>
      <div>
        <Card className="h-full min-h-[240px]">
          <CardHeader>
            <CardTitle>Generated Description</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : description ? (
              <Alert>
                <Terminal className="h-4 w-4" />
                <AlertTitle>Generated Listing</AlertTitle>
                <AlertDescription>
                  <p className="whitespace-pre-wrap">{description}</p>
                </AlertDescription>
              </Alert>
            ) : (
              <p className="text-sm text-muted-foreground">
                Your generated listing description will appear here.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
