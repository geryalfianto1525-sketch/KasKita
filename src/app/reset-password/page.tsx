"use client";

import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");
  const [showPassword, setShowPassword] = useState(false);
  const [sessionReady, setSessionReady] = useState<boolean | null>(null);

  const router = useRouter();

  // Halaman ini dibuka lewat tautan reset dari email.
  // Supabase menaruh recovery token di URL fragment (#access_token=...),
  // yang otomatis ditukar menjadi sesi oleh deteksi URL pada klien supabase-js.
  useEffect(() => {
    let mounted = true;

    const initSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (mounted) setSessionReady(!!data.session);

      const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
        if (mounted && session) setSessionReady(true);
      });

      // Bersihkan token dari URL agar tidak tertinggal di address bar
      if (window.location.hash.includes("access_token") || window.location.search.includes("code=")) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      return () => listener.subscription.unsubscribe();
    };

    initSession();

    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 6) {
      setMessage("Kata sandi minimal 6 karakter.");
      setMessageType("error");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Konfirmasi kata sandi tidak cocok.");
      setMessageType("error");
      return;
    }

    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setMessage("Gagal memperbarui kata sandi: " + error.message);
      setMessageType("error");
    } else {
      setMessage("Kata sandi berhasil diubah! Anda akan diarahkan ke halaman masuk...");
      setMessageType("success");
      await supabase.auth.signOut();
      setTimeout(() => router.push("/login"), 2500);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050505] text-slate-200 selection:bg-blue-500/30 font-sans p-8 relative overflow-hidden">
      {/* Ornamen glow tipis */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-[400px] relative z-10">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-12">
          <div className="w-2.5 h-2.5 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.8)]"></div>
          <span className="font-semibold tracking-[0.2em] text-sm">KAS KITA</span>
        </div>

        <div className="mb-10">
          <span className="inline-block bg-[#0f172a] text-blue-400 text-[10px] tracking-widest font-bold px-3 py-1.5 rounded-sm mb-6 border border-blue-900/50 uppercase">
            Reset Kata Sandi
          </span>
          <h2 className="text-3xl font-semibold mb-3 text-white tracking-tight">
            Buat Kata Sandi Baru
          </h2>
          <p className="text-slate-500 text-sm">
            Masukkan kata sandi baru untuk akun Anda. Pastikan kata sandi kuat dan mudah Anda ingat.
          </p>
        </div>

        {sessionReady === false ? (
          <div className="space-y-5">
            <p className="text-xs font-semibold text-red-400 bg-red-950/20 p-3 rounded-md border border-red-900/30 text-center">
              Tautan reset tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru dari halaman masuk.
            </p>
            <Link
              href="/login"
              className="block w-full text-center bg-blue-600 hover:bg-blue-500 text-white h-12 leading-12 rounded-md font-semibold text-sm tracking-wide transition-all shadow-[0_0_20px_rgba(37,99,235,0.2)]"
            >
              KEMBALI KE MASUK
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Kata Sandi Baru</label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="bg-[#0a0a0a] border-white/10 text-white placeholder:text-slate-700 h-12 pr-10 focus-visible:ring-1 focus-visible:ring-blue-500/50 rounded-md transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ulangi Kata Sandi</label>
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                className="bg-[#0a0a0a] border-white/10 text-white placeholder:text-slate-700 h-12 focus-visible:ring-1 focus-visible:ring-blue-500/50 rounded-md transition-all"
              />
            </div>

            {message && (
              <p
                className={`text-xs font-semibold p-3 rounded-md border text-center ${
                  messageType === "success"
                    ? "text-emerald-400 bg-emerald-950/20 border-emerald-900/30"
                    : "text-red-400 bg-red-950/20 border-red-900/30"
                }`}
              >
                {message}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading || sessionReady === null}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white h-12 rounded-md font-semibold text-sm tracking-wide transition-all mt-4 shadow-[0_0_20px_rgba(37,99,235,0.2)]"
            >
              {loading || sessionReady === null ? "MEMPROSES..." : "SIMPAN KATA SANDI BARU"}
            </Button>
          </form>
        )}

        <div className="mt-8 text-left text-xs text-slate-500">
          Ingat kata sandi Anda?{" "}
          <Link href="/login" className="text-blue-500 font-bold hover:text-blue-400 transition-colors hover:underline">
            Masuk di sini
          </Link>
        </div>
      </div>
    </div>
  );
}
