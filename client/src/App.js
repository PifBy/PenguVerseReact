import { TonConnectUIProvider } from '@tonconnect/ui-react'

import { Layout } from './components/Layout.jsx'
import { PrivateRoute } from "./components/PrivateRoute.jsx";
import { NotFound } from "./components/NotFound.jsx"
import { Loader } from "./components/Loader.jsx";
import { formatOfflineTime } from './utils/formatTime';

import { Routes, Route, Navigate, useLocation } from "react-router-dom"
import { AnimatePresence } from "framer-motion";
import { ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css'

import {useDispatch, useSelector} from "react-redux";

import { LoginPage } from './pages/LoginPage.jsx'
import { RegisterPage } from './pages/RegisterPage.jsx'
import { MainPage } from "./pages/MainPage.jsx"
import { ShopPage } from "./pages/ShopPage";

import {useEffect, useState} from "react";
import {getMe} from "./redux/features/auth/authSlice";
import {InventoryPage} from "./pages/InventoryPage";
import {OfflineModal} from "./components/OfflineModal";
import {MarketplacePage} from "./pages/MarketplacePage";
import {ProfilePage} from "./pages/ProfilePage";
import {HelmetProvider} from "react-helmet-async";


function App() {
    const location = useLocation();
    const dispatch = useDispatch();
    const { isLoading } = useSelector((state) => state.auth);
    const [report, setReport] = useState(null);

    useEffect(() => {

        dispatch(getMe()).then((action) => {
            if (action.payload?.offlineReport && action.payload.offlineReport.earned > 0) {
                setReport(action.payload.offlineReport);
            }
        });
    }, [dispatch]);

    if (isLoading) {
        return <Loader />;
    }
  return (
      <HelmetProvider>
          <TonConnectUIProvider manifestUrl="https://strangest-kylah-buskined.ngrok-free.dev/tonconnect-manifest.json">
              <Layout>
                  {report && (
                      <OfflineModal
                          earned={report.earned}
                          timeText={formatOfflineTime(report.totalSecondsOffline)}
                          onClose={() => setReport(null)}
                      />
                  )}
                  <AnimatePresence mode="wait">
                      <Routes location={location} key={location.pathname}>
                          <Route path="/" element={<Navigate to="/login" />} />

                          <Route path="/login" element={<LoginPage />} />
                          <Route path="/register" element={<RegisterPage />} />
                          <Route
                              path="/game"
                              element={
                                  <PrivateRoute>
                                      <MainPage />
                                  </PrivateRoute>
                              }
                          />
                          <Route path="/shop"
                                 element={
                              <PrivateRoute>
                                  <ShopPage />
                              </PrivateRoute>
                          }
                          />
                          <Route path="/penguin"
                                 element={
                                     <PrivateRoute>
                                         <InventoryPage />
                                     </PrivateRoute>
                                 }
                          />

                          <Route path="/marketplace"
                                 element={
                                    <PrivateRoute>
                                        <MarketplacePage />
                                    </PrivateRoute>
                                 }
                          />

                          <Route path="/profile"
                                 element={
                              <PrivateRoute>
                                  <ProfilePage />
                              </PrivateRoute>}
                          />

                          <Route path="*" element={<NotFound />} />
                      </Routes>

                      <ToastContainer position="top-center" autoClose={3000} theme="dark"/>
                  </AnimatePresence>
              </Layout>
          </TonConnectUIProvider>
      </HelmetProvider>
  );
}

export default App;
