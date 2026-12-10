// Supabase client nhẹ — dùng fetch thay vì SDK để tránh bundle lớn.
// URL = cùng origin với game (nginx proxy /sb/ → Kong:8100).

const SB_ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzM1Njg5NjAwLCJleHAiOjE4OTM0NTYwMDB9.HPEkxKkEU2moBnhxBMKHrAu_mlxDh4SClJeVmkLjoNs";

function sbBase(): string {
  return `${window.location.origin}/sb`;
}
function headers(): Record<string, string> {
  return {
    apikey: SB_ANON,
    Authorization: `Bearer ${SB_ANON}`,
    "Content-Type": "application/json",
  };
}

// ---------- Session cục bộ ----------
const PLAYER_KEY = "domdom_player_id";
const NICK_KEY   = "domdom_nickname";

export function getPlayerId(): string  { return localStorage.getItem(PLAYER_KEY) ?? ""; }
export function getNickname(): string  { return localStorage.getItem(NICK_KEY)   ?? ""; }

// Có session hợp lệ chưa (player_id + nickname đều đã lưu).
export function hasSession(): boolean {
  return !!(localStorage.getItem(PLAYER_KEY) && localStorage.getItem(NICK_KEY));
}

// ---------- Xác thực bằng nickname + PIN ----------
async function hashPin(pin: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pin));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export type AuthResult =
  | { ok: true; isNew: boolean }
  | { ok: false; error: "wrong_pin" | "network" };

/**
 * Đăng ký lần đầu (nickname mới) hoặc đăng nhập (nickname + PIN đúng).
 * Cập nhật localStorage ngay khi thành công.
 */
export async function loginOrRegister(nickname: string, pin: string): Promise<AuthResult> {
  const trimmed = nickname.trim().slice(0, 20);
  const pin_hash = await hashPin(pin);
  try {
    const res = await fetch(
      `${sbBase()}/rest/v1/players?nickname=eq.${encodeURIComponent(trimmed)}&select=id,pin_hash`,
      { headers: headers() }
    );
    if (!res.ok) return { ok: false, error: "network" };
    const rows = (await res.json()) as { id: string; pin_hash: string }[];

    if (rows.length === 0) {
      // Nickname chưa tồn tại → tạo tài khoản mới.
      const ins = await fetch(`${sbBase()}/rest/v1/players`, {
        method: "POST",
        headers: { ...headers(), Prefer: "return=representation" },
        body: JSON.stringify({ nickname: trimmed, pin_hash }),
      });
      if (!ins.ok) return { ok: false, error: "network" };
      const created = (await ins.json()) as { id: string }[];
      if (!created[0]) return { ok: false, error: "network" };
      localStorage.setItem(PLAYER_KEY, created[0].id);
      localStorage.setItem(NICK_KEY, trimmed);
      return { ok: true, isNew: true };
    }

    // Nickname đã có → kiểm tra PIN.
    const existing = rows[0];
    if (!existing || existing.pin_hash !== pin_hash) return { ok: false, error: "wrong_pin" };
    localStorage.setItem(PLAYER_KEY, existing.id);
    localStorage.setItem(NICK_KEY, trimmed);
    return { ok: true, isNew: false };
  } catch {
    return { ok: false, error: "network" };
  }
}

// ---------- Lưu điểm ----------
export interface ScorePayload {
  level_id:  number;
  level_name: string;
  mode:      "practice" | "challenge" | "game";
  wpm:       number;
  score:     number;
  accuracy:  number;
  streak:    number;
}

export async function submitScore(payload: ScorePayload): Promise<boolean> {
  const player_id = getPlayerId();
  const nickname  = getNickname();
  if (!player_id || !nickname) return false;
  try {
    const res = await fetch(`${sbBase()}/rest/v1/scores`, {
      method: "POST",
      headers: { ...headers(), Prefer: "return=minimal" },
      body: JSON.stringify({ ...payload, player_id, nickname }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ---------- Bảng xếp hạng ----------
export interface LbRow {
  nickname:  string;
  best_wpm:  number;
  best_score: number;
  best_acc:  number;
  plays:     number;
}

export async function fetchLeaderboard(): Promise<LbRow[]> {
  try {
    const params = new URLSearchParams({
      select: "nickname,best_wpm,best_score,best_acc,plays",
      order:  "best_wpm.desc",
      limit:  "50",
    });
    const res = await fetch(`${sbBase()}/rest/v1/leaderboard?${params}`, {
      headers: headers(),
    });
    if (!res.ok) return [];
    return (await res.json()) as LbRow[];
  } catch {
    return [];
  }
}
