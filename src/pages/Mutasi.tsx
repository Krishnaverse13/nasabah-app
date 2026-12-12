import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
  RefresherEventDetail,
  useIonToast,
} from '@ionic/react';
import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  api,
  BarisMutasi,
  jam,
  tanggalPendek,
} from '../lib/api';
import { ToggleMata, useAngka, useSembunyi } from '../lib/saldo';
import './Mutasi.css';

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const Mutasi: React.FC = () => {
  const navigate = useNavigate();
  const query = useQuery();
  const norek = query.get('norek') || '';

  const [rows, setRows] = useState<BarisMutasi[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [saldoAwal, setSaldoAwal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [muatLagi, setMuatLagi] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sort, setSort] = useState<'desc' | 'asc'>('desc');
  const [present] = useIonToast();
  const angka = useAngka();
  const { sembunyi } = useSembunyi();

  const muat = useCallback(
    async (halaman: number, ganti: boolean) => {
      if (!norek) return;
      if (halaman === 1) setLoading(true);
      else setMuatLagi(true);
      try {
        const res = await api.mutasi({ norek, from, to, page: halaman, limit: 30 });
        setTotal(res.total);
        setTotalPages(res.total_pages);
        setSaldoAwal(res.saldo_awal);
        setPage(res.page);
        setRows((prev) => {
          const gabung = ganti || halaman === 1 ? res.data : [...prev, ...res.data];
          const urut = sort === 'asc' ? gabung : gabung; // urutan dari server
          return urut;
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gagal memuat mutasi';
        if (err instanceof Error && 'status' in err && (err as { status: number }).status === 401) {
          navigate('/login', { replace: true });
          return;
        }
        present({ message: msg, duration: 3000, position: 'top', color: 'danger' });
      } finally {
        setLoading(false);
        setMuatLagi(false);
      }
    },
    [norek, from, to, sort, navigate, present],
  );

  useEffect(() => {
    void muat(1, true);
  }, [muat]); // muat berubah saat from/to/sort berubah

  const segarkan = async (e: CustomEvent<RefresherEventDetail>) => {
    await muat(1, true);
    e.detail.complete();
  };

  const berikutnya = () => {
    if (page < totalPages && !muatLagi) void muat(page + 1, false);
  };

  if (!norek) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonTitle>Mutasi</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="mutasi-kosong">
          <p>Pilih rekening terlebih dahulu dari halaman Beranda.</p>
          <IonButton onClick={() => navigate('/beranda', { replace: true })}>Ke Beranda</IonButton>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="mutasi-toolbar">
          <IonTitle>Mutasi Rekening</IonTitle>
          <IonButtons slot="end">
            <ToggleMata />
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={segarkan}>
          <IonRefresherContent pullingIcon="chevron-down-circle-outline" refreshingSpinner="crescent" />
        </IonRefresher>

        <div className="mutasi-kepala">
          <span className="mutasi-norek">{norek}</span>
          <div className="mutasi-ringkas">
            <div>
              <span>Saldo awal periode</span>
              <strong>{angka(saldoAwal)}</strong>
            </div>
            <div>
              <span>Jumlah transaksi</span>
              <strong>{total.toLocaleString('id-ID')} baris</strong>
            </div>
          </div>
        </div>

        <div className="mutasi-filter">
          <label>
            Dari
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label>
            Sampai
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
          <label>
            Urut
            <IonSelect
              value={sort}
              interface="popover"
              onIonChange={(e) => setSort(e.detail.value as 'desc' | 'asc')}
            >
              <IonSelectOption value="desc">Terbaru</IonSelectOption>
              <IonSelectOption value="asc">Terlama</IonSelectOption>
            </IonSelect>
          </label>
          {(from || to) && (
            <button
              type="button"
              className="mutasi-reset"
              onClick={() => {
                setFrom('');
                setTo('');
              }}
            >
              Reset
            </button>
          )}
        </div>

        {loading && rows.length === 0 ? (
          <div className="mutasi-loading">
            <IonSpinner name="crescent" />
            <p>Memuat mutasi…</p>
          </div>
        ) : rows.length === 0 ? (
          <div className="mutasi-kosong">
            <p>Tidak ada mutasi pada periode ini.</p>
          </div>
        ) : (
          <IonList lines="full" className="mutasi-list">
            {rows.map((r, i) => (
              <IonItem key={`${r.nobukti}-${r.tgl_jam}-${i}`}>
                <IonLabel className="mutasi-label">
                  <h2>{r.uraian || r.noper || 'Transaksi'}</h2>
                  <p>
                    {tanggalPendek(r.tgl_jam)} · {jam(r.tgl_jam)} · {r.nobukti}
                  </p>
                </IonLabel>
                <IonLabel slot="end" className="mutasi-kanan">
                  <strong className={r.kredit > 0 ? 'mutasi-masuk' : 'mutasi-keluar'}>
                    {!sembunyi && (r.kredit > 0 ? '+' : r.debet > 0 ? '−' : '')}
                    {angka(r.kredit > 0 ? r.kredit : r.debet)}
                  </strong>
                  <p>Saldo {angka(r.saldo_kontran)}</p>
                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        )}

        {page < totalPages && (
          <div className="mutasi-lainnya">
            <IonButton expand="block" fill="outline" onClick={berikutnya} disabled={muatLagi}>
              {muatLagi ? <IonSpinner name="dots" /> : `Muat lagi (${page} / ${totalPages})`}
            </IonButton>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Mutasi;
