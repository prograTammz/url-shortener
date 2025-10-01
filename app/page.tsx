"use client";

import * as React from "react";
import { useState } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const Schema = z.object({
  url: z.string().url(),
  slug: z
    .string()
    .regex(/^[0-9a-zA-Z_-]{0,32}$/)
    .optional(),
});

export default function Home() {
  const [url, setUrl] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [shortSlug, setShortSlug] = useState<string | null>(null);
  const [shortUrl, setShortUrl] = useState<string | null>(null);

  const base =
    process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setShortSlug(null);
    setShortUrl(null);

    const parsed = Schema.safeParse({
      url,
      slug: slug || undefined,
    });
    if (!parsed.success) {
      setError("Please provide a valid URL (and valid slug if used).");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || "Something went wrong");
      } else {
        setShortSlug(json.slug);
        const href = `${base}/api/${json.slug}`;

        setShortUrl(href);
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="h-screen flex justify-center items-center mx-auto max-w-full p-6">
      <Card className="min-w-[320px] w-full max-w-lg">
        <CardHeader>
          <CardTitle>URL Shortener</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-4">
            {error && (
              <Alert className="border-destructive/50 relative">
                <AlertTitle className="text-destructive">Error</AlertTitle>
                <AlertDescription className="text-destructive">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            <div className="grid gap-2">
              <Label htmlFor="url">Insert your URL here, Nisanth:</Label>
              <Input
                id="url"
                placeholder="https://example.com/very/long?utm=..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
                inputMode="url"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="slug">Custom slug (optional)</Label>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground text-sm">
                  {base}/api/
                </span>
                <Input
                  id="slug"
                  placeholder="shady is a good idea btw :)"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="flex-1"
                  pattern="^[0-9a-zA-Z_-]{0,32}$"
                  title="letters, numbers, _ or - (max 32)"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={loading}>
                {loading ? "Shortening..." : "Shorten"}
              </Button>

              {shortUrl && (
                <>
                  <Input
                    readOnly
                    value={shortUrl}
                    className="flex-1"
                    aria-label="Here is your new url"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={async () =>
                      shortUrl &&
                      (await navigator.clipboard.writeText(shortUrl))
                    }
                    title="Copy"
                  >
                    Copy
                  </Button>
                </>
              )}
            </div>

            {shortSlug && (
              <div className="text-sm text-muted-foreground">
                New slug: <span className="font-mono">{shortSlug}</span>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
