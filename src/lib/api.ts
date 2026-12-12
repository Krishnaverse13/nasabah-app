// Klien API app nasabah — semua endpoint HANYA baca (tidak ada transaksi).
// Base URL bisa diubah nasabah saat login (IP server bank / localhost emulator).

export interface Profil {
  cif: string;
  nama: string;
  kategori: string;
  jenis_kelamin: string;
  nik: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  alamat: string;
  no_telp: string;
  email: string;
  kd_cab: string;
  status_perkawinan: string;
}

export interface RekeningTabungan {
  norek: string;
  nama_produk: string;
  status: string;
  saldo: number;
  blokir: number;
  tgl_daftar: string;
}

export interface RekeningKredit {
  norek: string;
  nama_produk: string;
  plafon: number;
  saldo_pokok: number;
  saldo_efektif: number;
  tunggakan_pokok: number;
  tunggakan_bunga: number;
  kolek: number;
  tgl_nunggak: string;
}

export interface RekeningDeposito {
  norek: string;
  nama_produk: string;
  status: string;
  setoran: number;
  suku_bunga: number;
  jangka_waktu: number;
  tgl_mulai: string;
  tgl_jatuh_tempo: string;
}

export interface DaftarRekening {
  tabungan: RekeningTabungan[];
  kredit: RekeningKredit[];
  deposito: RekeningDeposito[];
  total_tabungan: number;
  total_deposito: number;
  jumlah_rekening: number;
}

export interface BarisMutasi {
  kotran: number;
  tgl_jam: string;
  nobukti: string;
  norek: string;
  noper: string;
  debet: number;
  kredit: number;
  saldo_kontran: number;
  uraian: string;
  user_input: string;
  tanggal_input: string;
}

export interface HasilMutasi {
  data: BarisMutasi[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  saldo_awal: number;
  ringkasan: { debet: number; kredit: number };
}

const KEY_SERVER = 'nasabah_server';
const KEY_TOKEN = 'nasabah_token';
const KEY_NAMA = 'nasabah_nama';
const KEY_CIF = 'nasabah_cif';

// Default: 10.0.2.2 = host machine menurut Android emulator.
// Di HP fisik nasabah mengganti dengan IP server bank (mis. 192.168.1.10).
export const SERVER_DEFAULT = 'http://10.0.2.2:8080';

export function getServer(): string {
  return localStorage.getItem(KEY_SERVER) || SERVER_DEFAULT;
}

export function setServer(url: string) {
  localStorage.setItem(KEY_SERVER, url.replace(/\/+$/, ''));
}

export function getToken(): string | null {
  return localStorage.getItem(KEY_TOKEN);
}

export function setSesi(token: string, nama: string, cif: string) {
  localStorage.setItem(KEY_TOKEN, token);
  localStorage.setItem(KEY_NAMA, nama);
  localStorage.setItem(KEY_CIF, cif);
}

export function getNama(): string {
  return localStorage.getItem(KEY_NAMA) || '';
}

export function getCif(): string {
  return localStorage.getItem(KEY_CIF) || '';
}

export function hapusSesi() {
  localStorage.removeItem(KEY_TOKEN);
  localStorage.removeItem(KEY_NAMA);
  localStorage.removeItem(KEY_CIF);
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${getServer()}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa alamat server.');
  }

  if (res.status === 401 || res.status === 403) {
    const body = await res.json().catch(() => ({}));
    const msg = (body as { error?: string }).error || 'Sesi berakhir, silakan login kembali';
    if (res.status === 401) hapusSesi();
    throw new ApiError(res.status, msg);
  }

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, (body as { error?: string }).error || 'Terjadi kesalahan');
  }
  return body as T;
}

export const api = {
  login(cif: string, pin: string) {
    return request<{ token: string; cif: string; nama: string; exp: number }>(
      '/nasabah/login',
      { method: 'POST', body: JSON.stringify({ cif, pin }) },
    );
  },

  logout() {
    return request<{ message: string }>('/nasabah/logout', { method: 'POST' });
  },

  profil() {
    return request<{ data: Profil }>('/nasabah/profil');
  },

  rekening() {
    return request<{ data: DaftarRekening }>('/nasabah/rekening');
  },

  mutasi(params: { norek: string; from?: string; to?: string; page?: number; limit?: number }) {
    const q = new URLSearchParams({ norek: params.norek });
    if (params.from) q.set('from', params.from);
    if (params.to) q.set('to', params.to);
    q.set('page', String(params.page ?? 1));
    q.set('limit', String(params.limit ?? 30));
    return request<HasilMutasi>(`/nasabah/mutasi?${q.toString()}`);
  },

  gantiPIN(pinLama: string, pinBaru: string) {
    return request<{ message: string }>('/nasabah/pin', {
      method: 'POST',
      body: JSON.stringify({ pin_lama: pinLama, pin_baru: pinBaru }),
    });
  },
};

// ---------- format ----------

export function rupiah(n: number): string {
  if (!n) return 'Rp 0';
  const sign = n < 0 ? '-' : '';
  return `${sign}Rp ${Math.abs(Math.round(n)).toLocaleString('id-ID')}`;
}

export function rupiahRingkas(n: number): string {
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}Rp ${(abs / 1_000_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} M`;
  if (abs >= 1_000_000) return `${sign}Rp ${(abs / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} Jt`;
  if (abs >= 1_000) return `${sign}Rp ${(abs / 1_000).toLocaleString('id-ID', { maximumFractionDigits: 0 })} Rb`;
  return `${sign}Rp ${abs.toLocaleString('id-ID')}`;
}

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/** "2026-01-05 09:00:00" → "5 Jan 2026" */
export function tanggalPendek(tglJam: string): string {
  const t = tglJam.slice(0, 10).split('-');
  if (t.length !== 3) return tglJam;
  return `${parseInt(t[2], 10)} ${BULAN[parseInt(t[1], 10) - 1]} ${t[0]}`;
}

/** jam dari tgl_jam */
export function jam(tglJam: string): string {
  return tglJam.length >= 16 ? tglJam.slice(11, 16) : '';
}
