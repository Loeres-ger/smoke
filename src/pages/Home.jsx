import React, { useState, useEffect } from 'react';
import { api } from '@/api/client';
import MapView from '@/components/kippenradar/MapView';
import MachineDetails from '@/components/kippenradar/MachineDetails';
import ShopDetails from '@/components/kippenradar/ShopDetails';
import AddMachineSheet from '@/components/kippenradar/AddMachineSheet';
import { toast } from '@/components/ui/use-toast';
import LoginGate from '@/components/kippenradar/LoginGate';
import SearchBar from '@/components/kippenradar/SearchBar';
import MenuDrawer from '@/components/kippenradar/MenuDrawer';
import { Plus, LocateFixed, Loader2, MapPinOff, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';

export default function Home() {
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [osmMachines, setOsmMachines] = useState([]);
  const [userMachines, setUserMachines] = useState([]);
  const [shops, setShops] = useState([]);
  const [isAuthed, setIsAuthed] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [loadingMachines, setLoadingMachines] = useState(false);
  const [recenterKey, setRecenterKey] = useState(0);
  const [searchLocation, setSearchLocation] = useState(null);

  // Get user location on mount
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError('Standort wird nicht unterstützt.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
      () => setLocationError('Standortzugriff verweigert. Bitte erlauben für die Kartensuche.'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  // Check auth status on mount
  useEffect(() => {
    api.auth.isAuthenticated().then(setIsAuthed).catch(() => setIsAuthed(false));
  }, []);

  // Machines and shops load independently: when one lookup fails (the public
  // OpenStreetMap servers are often overloaded) the other still shows up.
  const loadNearby = ([latitude, longitude]) => {
    setLoadingMachines(true);
    const params = { latitude, longitude, radius: 5000 };
    Promise.allSettled([
    api.functions.invoke('fetchNearbyMachines', params).then((res) => setOsmMachines(res.data.machines || [])),
    api.functions.invoke('fetchNearbyShops', params).then((res) => setShops(res.data.shops || []))]
    ).finally(() => setLoadingMachines(false));
  };

  // Fetch OSM machines + shops when location is available
  useEffect(() => {
    if (userLocation) loadNearby(userLocation);
  }, [userLocation?.[0], userLocation?.[1]]);

  // Fetch machines + shops around a searched location
  useEffect(() => {
    if (searchLocation) loadNearby(searchLocation);
  }, [searchLocation?.[0], searchLocation?.[1]]);

  // Fetch user-submitted machines
  const refreshUserMachines = async () => {
    try {
      const machines = await api.entities.VendingMachine.list();
      setUserMachines(machines);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    refreshUserMachines();
  }, []);

  // Merge: OSM machines minus those already reported (by osm_id), plus user machines
  const { user } = useAuth();
  const showMachines = user?.show_machines !== false;
  const showTobaccoShops = user?.show_tobacco_shops !== false;
  const showOtherShops = user?.show_other_shops !== false;

  const reportedOsmIds = new Set(userMachines.filter((m) => m.osm_id).map((m) => m.osm_id));
  const allMachines = [...osmMachines.filter((m) => !reportedOsmIds.has(m.osm_id)), ...userMachines];

  const visibleMachines = showMachines ? allMachines : [];
  const visibleShops = shops.filter((s) => {
    if (s.shop_type === 'tobacco') return showTobaccoShops;
    return showOtherShops;
  });

  // URL-param-driven panel state (enables native back button support)
  const machineParam = searchParams.get('machine');
  const shopParam = searchParams.get('shop');
  const showAddSheet = searchParams.get('add') === '1';
  const showLoginGate = searchParams.get('login') === '1';

  const selectedMachine = machineParam ?
  allMachines.find((m) => String(m.osm_id) === machineParam || String(m.id) === machineParam) || null :
  null;
  const selectedShop = shopParam ?
  shops.find((s) => s.osm_id === shopParam) || null :
  null;

  const updateParams = (updater) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      updater(next);
      return next;
    });
  };

  const handleReport = async (machine, status) => {
    const prevUserMachines = userMachines;

    // Optimistic update — reflect new status instantly
    if (machine.id) {
      setUserMachines((prev) => prev.map((m) =>
      m.id === machine.id ?
      { ...m, status, report_count: (m.report_count || 0) + 1 } :
      m
      ));
    } else if (machine.osm_id) {
      setUserMachines((prev) => [...prev, {
        ...machine,
        status,
        report_count: 1,
        source: 'osm',
        osm_id: machine.osm_id
      }]);
    }

    try {
      const res = await api.functions.invoke('reportMachineStatus', {
        machine_id: machine.id || null,
        osm_id: machine.osm_id || null,
        status,
        machine_data: machine.osm_id ? {
          name: machine.name,
          latitude: machine.latitude,
          longitude: machine.longitude,
          payment_cash: machine.payment_cash,
          payment_card: machine.payment_card
        } : null
      });

      if (res.data.rankUp) {
        toast({ title: '🎉 Neuer Rang erreicht!', description: res.data.newRank?.name });
      }

      await refreshUserMachines();
    } catch (err) {
      console.error(err);
      setUserMachines(prevUserMachines); // Rollback
      toast({ title: err.response?.data?.error || 'Meldung fehlgeschlagen', variant: 'destructive' });
    }
  };

  const handleAddSuccess = async () => {
    await refreshUserMachines();
    updateParams((p) => p.delete('add'));
  };

  const handleMachineClick = (machine) => {
    updateParams((p) => {
      p.delete('shop');
      p.set('machine', String(machine.osm_id || machine.id));
    });
  };

  const handleShopClick = (shop) => {
    updateParams((p) => {
      p.delete('machine');
      p.set('shop', shop.osm_id);
    });
  };

  const handleShopReport = async (shop, reportType) => {
    try {
      await api.entities.ShopReport.create({
        osm_id: shop.osm_id,
        shop_name: shop.name,
        latitude: shop.latitude,
        longitude: shop.longitude,
        report_type: reportType
      });
      toast({ title: 'Danke! Meldung gesendet.' });
    } catch (err) {
      console.error(err);
      toast({ title: 'Meldung fehlgeschlagen', variant: 'destructive' });
    }
  };

  return (
    <div className="fixed inset-0 bg-background">
      <MapView
        userLocation={userLocation}
        searchLocation={searchLocation}
        machines={visibleMachines}
        shops={visibleShops}
        selectedMachine={selectedMachine}
        selectedShop={selectedShop}
        onMachineClick={handleMachineClick}
        onShopClick={handleShopClick}
        recenterKey={recenterKey} />
      

      {/* Top bar: menu + search, notices underneath */}
      <div className="absolute top-0 inset-x-0 z-[1000] px-3 pt-[calc(env(safe-area-inset-top)_+_0.75rem)] pointer-events-none">
        <div className="mx-auto flex max-w-xl items-center gap-2 pointer-events-auto">
          <MenuDrawer />
          <SearchBar onSelectLocation={(loc) => {setSearchLocation(loc);setRecenterKey((k) => k + 1);}} />
        </div>

        <div className="mt-2 flex flex-col items-center gap-2">
          {loadingMachines &&
          <div className="flex items-center gap-2 rounded-full bg-background/95 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-md ring-1 ring-black/5 backdrop-blur">
              <Loader2 size={13} className="animate-spin" /> Lade Automaten
            </div>
          }
          {locationError &&
          <div className="pointer-events-auto flex max-w-xl items-center gap-2.5 rounded-full bg-background/95 py-1.5 pl-3.5 pr-1.5 text-xs text-muted-foreground shadow-md ring-1 ring-black/5 backdrop-blur">
              <MapPinOff size={14} className="shrink-0 text-primary" />
              <span>{locationError}</span>
              <button
                onClick={() => setLocationError(null)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-muted"
                aria-label="Hinweis schließen">
                <X size={14} />
              </button>
            </div>
          }
        </div>
      </div>

      {/* Floating buttons */}
      <div className="absolute bottom-[calc(env(safe-area-inset-bottom)_+_6rem)] md:bottom-6 right-4 z-[1000] flex flex-col items-center gap-3">
        {userLocation &&
        <button
          onClick={() => setRecenterKey((k) => k + 1)}
          aria-label="Auf meinen Standort zentrieren"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-background text-foreground shadow-lg ring-1 ring-black/5 transition-transform active:scale-95">
            <LocateFixed size={20} />
          </button>
        }
        <button
          onClick={() => updateParams((p) => p.set(isAuthed ? 'add' : 'login', '1'))}
          aria-label="Automaten hinzufügen"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-transform hover:brightness-105 active:scale-95">
          <Plus size={26} strokeWidth={2.5} />
        </button>
      </div>

      {/* Details sheet */}
      {selectedMachine &&
      <MachineDetails
        machine={selectedMachine}
        isAuthed={isAuthed}
        onClose={() => updateParams((p) => p.delete('machine'))}
        onReport={handleReport}
        onLoginRequired={() => updateParams((p) => p.set('login', '1'))} />

      }

      {/* Shop details sheet */}
      {selectedShop &&
      <ShopDetails
        shop={selectedShop}
        isAuthed={isAuthed}
        onClose={() => updateParams((p) => p.delete('shop'))}
        onReport={handleShopReport}
        onLoginRequired={() => updateParams((p) => p.set('login', '1'))} />

      }

      {/* Login gate */}
      {showLoginGate &&
      <LoginGate onClose={() => updateParams((p) => p.delete('login'))} />
      }

      {/* Add sheet */}
      {showAddSheet &&
      <AddMachineSheet
        userLocation={userLocation}
        onClose={() => updateParams((p) => p.delete('add'))}
        onSuccess={handleAddSuccess} />

      }
    </div>);

}