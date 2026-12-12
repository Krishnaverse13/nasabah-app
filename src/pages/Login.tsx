import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonNote,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  useIonToast,
} from '@ionic/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, getServer, setServer, setSesi } from '../lib/api';
import './Login.css';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [cif, setCif] = useState('');
  const [pin, setPin] = useState('');
  const [server, setServerLokal] = useState(getServer());
  const [showServer, setShowServer] = useState(false);
  const [busy, setBusy] = useState(false);
  const [present] = useIonToast();

  const toast = (msg: string) =>
    present({ message: msg, duration: 3000, position: 'top', color: 'danger' });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cif.trim() || !pin) {
      toast('CIF dan PIN wajib diisi');
      return;
    }
    setBusy(true);
    try {
      setServer(server.trim());
      const res = await api.login(cif.trim(), pin);
      setSesi(res.token, res.nama, res.cif);
      navigate('/beranda', { replace: true });
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Login gagal');
    } finally {
      setBusy(false);
    }
  };

  return (
    <IonPage>
      <IonHeader className="login-header">
        <IonToolbar>
          <IonTitle>Selamat Datang</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="login-content">
        <div className="login-hero">
          <div className="login-logo">🏦</div>
          <h1>Mobile Banking Nasabah</h1>
          <p>Lihat saldo & mutasi rekening Anda</p>
        </div>

        <form onSubmit={submit} className="login-form">
          <IonList lines="none" className="login-list">
            <IonItem className="login-item">
              <IonInput
                label="No. CIF"
                labelPlacement="floating"
                value={cif}
                inputMode="numeric"
                autocomplete="off"
                onIonInput={(e) => setCif(String(e.detail.value ?? ''))}
                required
              />
            </IonItem>
            <IonItem className="login-item">
              <IonInput
                label="PIN"
                labelPlacement="floating"
                type="password"
                inputMode="numeric"
                maxlength={12}
                value={pin}
                onIonInput={(e) => setPin(String(e.detail.value ?? ''))}
                required
              />
            </IonItem>
          </IonList>

          <IonButton type="submit" expand="block" className="login-btn" disabled={busy}>
            {busy ? <IonSpinner name="dots" /> : 'Masuk'}
          </IonButton>

          <div className="login-server">
            <button type="button" className="login-server-toggle" onClick={() => setShowServer((s) => !s)}>
              ⚙️ Alamat server
            </button>
            {showServer && (
              <IonItem className="login-item">
                <IonInput
                  label="URL server"
                  labelPlacement="floating"
                  value={server}
                  placeholder="http://192.168.1.10:8080"
                  onIonInput={(e) => setServerLokal(String(e.detail.value ?? ''))}
                />
              </IonItem>
            )}
          </div>

          <IonNote className="login-note">
            Lupa PIN? Hubungi kantor bank terdekat untuk reset PIN.
          </IonNote>
        </form>
      </IonContent>
    </IonPage>
  );
};

export default Login;
