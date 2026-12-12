import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Navigate, Route } from 'react-router-dom';
import { homeOutline, personOutline, swapHorizontalOutline } from 'ionicons/icons';

import Beranda from './pages/Beranda';
import Mutasi from './pages/Mutasi';
import Profil from './pages/Profil';
import Login from './pages/Login';
import { SaldoProvider } from './lib/saldo';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';
import '@ionic/react/css/palettes/dark.system.css';

/* Theme variables */
import './theme/variables.css';
import { getToken } from './lib/api';

setupIonicReact();

/** Guard sederhana: tanpa token → halaman login. */
const Guard: React.FC<{ children: React.ReactNode }> = ({ children }) =>
  getToken() ? <>{children}</> : <Navigate to="/login" replace />;

const App: React.FC = () => {
  const login = getToken();
  return (
    <IonApp>
      <SaldoProvider>
      <IonReactRouter>
        <IonTabs>
          <IonRouterOutlet>
            <Route path="/login" element={<Login />} />
            <Route
              path="/beranda"
              element={
                <Guard>
                  <Beranda />
                </Guard>
              }
            />
            <Route
              path="/mutasi"
              element={
                <Guard>
                  <Mutasi />
                </Guard>
              }
            />
            <Route
              path="/profil"
              element={
                <Guard>
                  <Profil />
                </Guard>
              }
            />
            <Route path="/" element={<Navigate to={login ? '/beranda' : '/login'} replace />} />
          </IonRouterOutlet>

          {login && (
            <IonTabBar slot="bottom">
              <IonTabButton tab="beranda" href="/beranda">
                <IonIcon icon={homeOutline} />
                <IonLabel>Beranda</IonLabel>
              </IonTabButton>
              <IonTabButton tab="mutasi" href="/mutasi">
                <IonIcon icon={swapHorizontalOutline} />
                <IonLabel>Mutasi</IonLabel>
              </IonTabButton>
              <IonTabButton tab="profil" href="/profil">
                <IonIcon icon={personOutline} />
                <IonLabel>Profil</IonLabel>
              </IonTabButton>
            </IonTabBar>
          )}
        </IonTabs>
      </IonReactRouter>
      </SaldoProvider>
    </IonApp>
  );
};

export default App;
