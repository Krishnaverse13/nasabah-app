import {
  IonButton,
  IonLabel,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonModal,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  useIonAlert,
  useIonToast,
} from '@ionic/react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, getCif, getNama, hapusSesi, Profil as ProfilData } from '../lib/api';
import './Profil.css';

const Profil: React.FC = () => {
  const navigate = useNavigate();
  const [profil, setProfil] = useState<ProfilData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPIN, setShowPIN] = useState(false);
  const [pinLama, setPinLama] = useState('');
  const [pinBaru, setPinBaru] = useState('');
  const [pinUlang, setPinUlang] = useState('');
  const [busy, setBusy] = useState(false);
  const [present] = useIonToast();
  const [confirm] = useIonAlert();

  const muat = useCallback(async () => {
    try {
      const res = await api.profil();
      setProfil(res.data);
    } catch (err) {
      if (err instanceof Error && 'status' in err && (err as { status: number }).status === 401) {
        navigate('/login', { replace: true });
        return;
      }
      present({
        message: err instanceof Error ? err.message : 'Gagal memuat profil',
        duration: 3000,
        position: 'top',
        color: 'danger',
      });
    } finally {
      setLoading(false);
    }
  }, [navigate, present]);

  useEffect(() => {
    void muat();
  }, [muat]);

  const keluar = () => {
    confirm({
      header: 'Keluar?',
      message: 'Anda yakin ingin keluar dari aplikasi?',
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Keluar',
          role: 'destructive',
          handler: () => {
            void (async () => {
              try {
                await api.logout();
              } catch {
                /* token mungkin sudah kedaluwarsa — tetap bersih di sisi client */
              }
              hapusSesi();
              navigate('/login', { replace: true });
            })();
          },
        },
      ],
    });
  };

  const simpanPIN = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pinBaru.length < 4) {
      present({ message: 'PIN baru minimal 4 digit', duration: 2500, color: 'danger' });
      return;
    }
    if (pinBaru !== pinUlang) {
      present({ message: 'Konfirmasi PIN tidak sama', duration: 2500, color: 'danger' });
      return;
    }
    setBusy(true);
    try {
      await api.gantiPIN(pinLama, pinBaru);
      present({ message: 'PIN berhasil diubah', duration: 2500, color: 'success' });
      setShowPIN(false);
      setPinLama('');
      setPinBaru('');
      setPinUlang('');
    } catch (err) {
      present({
        message: err instanceof Error ? err.message : 'Gagal mengubah PIN',
        duration: 3000,
        color: 'danger',
      });
    } finally {
      setBusy(false);
    }
  };

  const baris = (label: string, value?: string) =>
    value ? (
      <IonItem lines="full" className="profil-item">
        <IonLabel position="stacked">{label}</IonLabel>
        <p className="profil-nilai">{value}</p>
      </IonItem>
    ) : null;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="profil-toolbar">
          <IonTitle>Profil Saya</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {loading && (
          <div className="profil-loading">
            <IonSpinner name="crescent" />
          </div>
        )}

        {profil && (
          <>
            <div className="profil-kepala">
              <div className="profil-avatar">
                {(profil.nama || '?').charAt(0).toUpperCase()}
              </div>
              <h2>{profil.nama}</h2>
              <p>CIF {profil.cif}</p>
            </div>

            <div className="profil-isi">
              <IonList lines="none" className="profil-list">
                {baris('Kategori', profil.kategori)}
                {baris('NIK', profil.nik)}
                {baris('Jenis Kelamin', profil.jenis_kelamin === 'L' ? 'Laki-laki' : profil.jenis_kelamin === 'P' ? 'Perempuan' : profil.jenis_kelamin)}
                {baris('Tempat, Tanggal Lahir', [profil.tempat_lahir, profil.tanggal_lahir].filter(Boolean).join(', '))}
                {baris('Status Perkawinan', profil.status_perkawinan)}
                {baris('Alamat', profil.alamat)}
                {baris('No. Telepon', profil.no_telp)}
                {baris('Email', profil.email)}
                {baris('Kantor Cabang', profil.kd_cab)}
              </IonList>

              <IonButton
                expand="block"
                fill="outline"
                className="profil-aksi"
                onClick={() => setShowPIN(true)}
              >
                🔒 Ubah PIN
              </IonButton>
              <IonButton expand="block" color="danger" className="profil-aksi" onClick={keluar}>
                Keluar
              </IonButton>

              <p className="profil-catatan">
                Aplikasi hanya menampilkan informasi rekening. Transaksi hanya dapat
                dilakukan di kantor bank.
              </p>
            </div>
          </>
        )}

        <IonModal isOpen={showPIN} onDidDismiss={() => setShowPIN(false)}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Ubah PIN</IonTitle>
              <IonButton slot="end" fill="clear" onClick={() => setShowPIN(false)}>
                Tutup
              </IonButton>
            </IonToolbar>
          </IonHeader>
          <IonContent>
            <form onSubmit={simpanPIN} className="profil-pin-form">
              <IonList lines="none">
                <IonItem className="profil-item-modal">
                  <IonInput
                    label="PIN lama"
                    labelPlacement="floating"
                    type="password"
                    inputMode="numeric"
                    maxlength={12}
                    value={pinLama}
                    onIonInput={(e) => setPinLama(String(e.detail.value ?? ''))}
                    required
                  />
                </IonItem>
                <IonItem className="profil-item-modal">
                  <IonInput
                    label="PIN baru (4-12 digit)"
                    labelPlacement="floating"
                    type="password"
                    inputMode="numeric"
                    maxlength={12}
                    value={pinBaru}
                    onIonInput={(e) => setPinBaru(String(e.detail.value ?? ''))}
                    required
                  />
                </IonItem>
                <IonItem className="profil-item-modal">
                  <IonInput
                    label="Ulangi PIN baru"
                    labelPlacement="floating"
                    type="password"
                    inputMode="numeric"
                    maxlength={12}
                    value={pinUlang}
                    onIonInput={(e) => setPinUlang(String(e.detail.value ?? ''))}
                    required
                  />
                </IonItem>
              </IonList>
              <IonButton type="submit" expand="block" className="profil-aksi" disabled={busy}>
                {busy ? <IonSpinner name="dots" /> : 'Simpan PIN'}
              </IonButton>
            </form>
          </IonContent>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default Profil;
