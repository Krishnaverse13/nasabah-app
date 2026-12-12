import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonChip,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonTitle,
  IonToolbar,
  RefresherEventDetail,
  useIonToast,
} from '@ionic/react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, DaftarRekening, getNama } from '../lib/api';
import { ToggleMata, useAngka } from '../lib/saldo';
import './Beranda.css';

const Beranda: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<DaftarRekening | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [present] = useIonToast();
  const angka = useAngka();

  const muat = useCallback(async () => {
    try {
      const res = await api.rekening();
      setData(res.data);
      setError('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat data';
      setError(msg);
      if (err instanceof Error && 'status' in err && (err as { status: number }).status === 401) {
        navigate('/login', { replace: true });
        return;
      }
      present({ message: msg, duration: 3000, position: 'top', color: 'danger' });
    } finally {
      setLoading(false);
    }
  }, [navigate, present]);

  useEffect(() => {
    void muat();
  }, [muat]);

  const segarkan = async (e: CustomEvent<RefresherEventDetail>) => {
    await muat();
    e.detail.complete();
  };

  const totalAset = (data?.total_tabungan ?? 0) + (data?.total_deposito ?? 0);
  const totalPinjaman = (data?.kredit ?? []).reduce((s, k) => s + k.saldo_pokok, 0);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="beranda-toolbar">
          <IonTitle>Halo, {getNama().split(' ')[0] || 'Nasabah'}</IonTitle>
          <IonButtons slot="end">
            <ToggleMata />
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={segarkan}>
          <IonRefresherContent pullingIcon="chevron-down-circle-outline" refreshingSpinner="crescent" />
        </IonRefresher>

        {loading && !data && (
          <div className="beranda-loading">
            <IonSpinner name="crescent" />
            <p>Memuat data rekening…</p>
          </div>
        )}

        {error && !loading && (
          <div className="beranda-error">
            <p>⚠️ {error}</p>
            <button type="button" onClick={() => void muat()}>Coba lagi</button>
          </div>
        )}

        {data && (
          <>
            <div className="beranda-saldo">
              <span className="beranda-saldo-label">Total Aset (Tabungan + Deposito)</span>
              <span className="beranda-saldo-angka">{angka(totalAset)}</span>
              <div className="beranda-saldo-baris">
                <div>
                  <span>Tabungan</span>
                  <strong>{angka(data.total_tabungan)}</strong>
                </div>
                <div>
                  <span>Deposito</span>
                  <strong>{angka(data.total_deposito)}</strong>
                </div>
                <div>
                  <span>Pinjaman</span>
                  <strong className="beranda-merah">{angka(totalPinjaman)}</strong>
                </div>
              </div>
            </div>

            <div className="beranda-isi">
              <h3 className="beranda-judul">Rekening Tabungan</h3>
              {data.tabungan.length === 0 && <p className="beranda-kosong">Belum ada rekening tabungan</p>}
              <IonList lines="full" className="beranda-list">
                {data.tabungan.map((t) => (
                  <IonItem
                    key={t.norek}
                    button
                    detail
                    onClick={() => navigate(`/mutasi?norek=${encodeURIComponent(t.norek)}`)}
                  >
                    <IonLabel>
                      <h2>{t.nama_produk || 'Tabungan'}</h2>
                      <p>{t.norek}</p>
                    </IonLabel>
                    <IonLabel slot="end" className="beranda-saldo-kanan">
                      <h2>{angka(t.saldo)}</h2>
                      {t.blokir > 0 && <IonChip color="warning">Blokir {angka(t.blokir)}</IonChip>}
                    </IonLabel>
                  </IonItem>
                ))}
              </IonList>

              {data.kredit.length > 0 && (
                <>
                  <h3 className="beranda-judul">Pinjaman / Kredit</h3>
                  <IonList lines="full" className="beranda-list">
                    {data.kredit.map((k) => (
                      <IonItem
                        key={k.norek}
                        button
                        detail
                        onClick={() => navigate(`/mutasi?norek=${encodeURIComponent(k.norek)}`)}
                      >
                        <IonLabel>
                          <h2>{k.nama_produk || 'Kredit'}</h2>
                          <p>{k.norek}</p>
                        </IonLabel>
                        <IonLabel slot="end" className="beranda-saldo-kanan">
                          <h2>{angka(k.saldo_pokok)}</h2>
                          <p>sisa pokok</p>
                        </IonLabel>
                      </IonItem>
                    ))}
                  </IonList>
                </>
              )}

              {data.deposito.length > 0 && (
                <>
                  <h3 className="beranda-judul">Deposito</h3>
                  <IonList lines="full" className="beranda-list">
                    {data.deposito.map((d) => (
                      <IonItem
                        key={d.norek}
                        button
                        detail
                        onClick={() => navigate(`/mutasi?norek=${encodeURIComponent(d.norek)}`)}
                      >
                        <IonLabel>
                          <h2>{d.nama_produk || 'Deposito'}</h2>
                          <p>{d.norek} · j.tempo {d.tgl_jatuh_tempo}</p>
                        </IonLabel>
                        <IonLabel slot="end" className="beranda-saldo-kanan">
                          <h2>{angka(d.setoran)}</h2>
                          <IonChip color={d.status === 'AKTIF' ? 'success' : 'medium'}>{d.status}</IonChip>
                        </IonLabel>
                      </IonItem>
                    ))}
                  </IonList>
                </>
              )}

              <IonCard className="beranda-catatan">
                <IonCardHeader>
                  <strong>Informasi</strong>
                </IonCardHeader>
                <IonCardContent>
                  Aplikasi ini hanya menampilkan saldo dan mutasi. Segala transaksi
                  (transfer, setor, tarik) dilakukan di kantor bank.
                </IonCardContent>
              </IonCard>
            </div>
          </>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Beranda;
