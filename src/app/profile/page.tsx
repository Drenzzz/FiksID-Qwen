import Link from "next/link";
import { decodeCharacterProfilePayload } from "@/lib/profile-payload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ProfilePageProps {
  searchParams: Promise<{ p?: string }>;
}

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const params = await searchParams;
  const encodedPayload = params.p ?? "";

  if (encodedPayload.length > 6000) {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>Invalid Character Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-600">The QR payload exceeds the allowed size.</p>
            <Button asChild>
              <Link href="/">Back to Generator</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  const payload = decodeCharacterProfilePayload(encodedPayload);

  if (!payload) {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>Invalid Character Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-600">The QR payload is missing or invalid.</p>
            <Button asChild>
              <Link href="/">Back to Generator</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-black tracking-tight">FiksID Mini Profile</h1>
          <Button asChild variant="neutral">
            <Link href="/">Back</Link>
          </Button>
        </div>

        <Card>
          <CardContent className="p-6 grid md:grid-cols-[180px_1fr] gap-6">
            <div className="space-y-3">
              <div className="w-[160px] h-[200px] rounded-lg overflow-hidden border bg-slate-200">
                {payload.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={payload.imageUrl} alt={payload.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">No image</div>
                )}
              </div>
              <Badge variant="neutral">{payload.mbti}</Badge>
            </div>

            <div className="space-y-3">
              <div>
                <h2 className="text-xl font-bold">{payload.name}</h2>
                <p className="text-sm text-slate-500">NIK: {payload.nik}</p>
                <p className="text-sm text-slate-500">Province: {payload.provinsi}</p>
              </div>
              <p className="text-sm">
                <span className="font-semibold">Birth:</span> {payload.ttl}
              </p>
              <p className="text-sm">
                <span className="font-semibold">Job:</span> {payload.pekerjaan}
              </p>
              <p className="text-sm">
                <span className="font-semibold">Weakness:</span> {payload.kelemahanFatal}
              </p>
              <p className="text-sm">
                <span className="font-semibold">Dominant Trait:</span> {payload.sifatDominan}
              </p>
              <p className="text-sm">
                <span className="font-semibold">Blood Type:</span> {payload.golonganDarah}
              </p>
              <p className="text-sm italic text-slate-700">&quot;{payload.quoteHidup}&quot;</p>
              <p className="text-sm text-slate-600">{payload.mbtiReasoning}</p>
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Social Meter ({payload.levelIntrovert}%)
                </p>
                <Progress value={payload.levelIntrovert} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
