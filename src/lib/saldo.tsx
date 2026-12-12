import { IonButton, IonIcon } from '@ionic/react';
import { eyeOffOutline, eyeOutline } from 'ionicons/icons';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { rupiah, rupiahRingkas } from './api';

// Privasi: semua angka (saldo, mutasi, total) disembunyikan secara default
// dan hanya tampil setelah nasabah menekan ikon mata 👁.
// Pilihan disimpan di localStorage agar berlaku lintas halaman & sesi.

const KEY = 'nasabah_sembunyi';

type SembunyiCtx = { sembunyi: boolean; toggle: () => void };

const Ctx = createContext<SembunyiCtx>({ sembunyi: true, toggle: () => {} });

export function SaldoProvider({ children }: { children: ReactNode }) {
  // default: TERSIMPAN (nilai '0' = pernah dinyatakan terlihat)
  const [sembunyi, setSembunyi] = useState(() => localStorage.getItem(KEY) !== '0');

  useEffect(() => {
    localStorage.setItem(KEY, sembunyi ? '1' : '0');
  }, [sembunyi]);

  return (
    <Ctx.Provider value={{ sembunyi, toggle: () => setSembunyi((v) => !v) }}>
      {children}
    </Ctx.Provider>
  );
}

export function useSembunyi(): SembunyiCtx {
  return useContext(Ctx);
}

const TITIK = '••••••';

/** Toggle mata — taruh di IonToolbar halaman. */
export const ToggleMata: React.FC = () => {
  const { sembunyi, toggle } = useSembunyi();
  return (
    <IonButton
      onClick={toggle}
      aria-label={sembunyi ? 'Tampilkan angka' : 'Sembunyikan angka'}
      title={sembunyi ? 'Tampilkan angka' : 'Sembunyikan angka'}
    >
      <IonIcon slot="icon-only" icon={sembunyi ? eyeOffOutline : eyeOutline} />
    </IonButton>
  );
};

/** Format rupiah yang menghormati status sembunyi. */
export function useAngka(): (n: number, ringkas?: boolean) => string {
  const { sembunyi } = useSembunyi();
  return (n: number, ringkas = false) => {
    if (sembunyi) return TITIK;
    return ringkas ? rupiahRingkas(n) : rupiah(n);
  };
}

/** Elemen angka siap pakai (opsional, bila ingin markup terpisah). */
export const Angka: React.FC<{ value: number; ringkas?: boolean }> = ({ value, ringkas }) => {
  const angka = useAngka();
  return <>{angka(value, ringkas)}</>;
};
