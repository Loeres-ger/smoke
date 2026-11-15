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
import { Plus, LocateFixed, Loader2 } from 'lucide-react';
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

  // Fetch OSM machines + shops when location is available
  useEffect(() => {
    if (!userLocation) return;
    setLoadingMachines(true);
    Promise.all([
    api.functions.invoke('fetchNearbyMachines', { latitude: userLocation[0], longitude: userLocation[1], radius: 5000 }),
    api.functions.invoke('fetchNearbyShops', { latitude: userLocation[0], longitude: userLocation[1], radius: 5000 })]
    ).
    then(([mRes, sRes]) => {
      setOsmMachines(mRes.data.machines || []);
      setShops(sRes.data.shops || []);
    }).
    catch(() => {}).
    finally(() => setLoadingMachines(false));
  }, [userLocation?.[0], userLocation?.[1]]);

  // Fetch machines + shops around a searched location
  useEffect(() => {
    if (!searchLocation) return;
    setLoadingMachines(true);
    Promise.all([
    api.functions.invoke('fetchNearbyMachines', { latitude: searchLocation[0], longitude: searchLocation[1], radius: 5000 }),
    api.functions.invoke('fetchNearbyShops', { latitude: searchLocation[0], longitude: searchLocation[1], radius: 5000 })]
    ).
    then(([mRes, sRes]) => {
      setOsmMachines(mRes.data.machines || []);
      setShops(sRes.data.shops || []);
    }).
    catch(() => {}).
    finally(() => setLoadingMachines(false));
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
    <div className="fixed inset-0 bg-[#0E1013]">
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
      

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-[1000] px-4 pb-4 pt-[calc(env(safe-area-inset-top)_+_1rem)] pointer-events-none">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 pointer-events-auto">
            <MenuDrawer />
            

            
          </div>
          {loadingMachines &&
          <div className="bg-[#0E1013]/80 backdrop-blur-sm px-3 py-2 rounded-lg text-white/50 text-sm flex items-center gap-2">
              <Loader2 size={14} className="animate-spin" /> Lade Automaten
            </div>
          }
        </div>
        <div className="flex justify-center pointer-events-auto">
          <SearchBar onSelectLocation={(loc) => {setSearchLocation(loc);setRecenterKey((k) => k + 1);}} />
        </div>
      </div>

      {/* Location error */}
      {locationError &&
      <div className="absolute top-16 left-4 right-4 z-[1000] bg-[#1F2228] text-white/70 p-3 rounded-lg text-sm text-center">
          {locationError}
        </div>
      }

      {/* Floating buttons */}
      <div className="absolute bottom-20 md:bottom-6 right-4 z-[1000] flex flex-col gap-3">
        {userLocation &&
        <button
          onClick={() => setRecenterKey((k) => k + 1)}
          className="w-11 h-11 bg-[#1F2228] rounded-full flex items-center justify-center text-white/80 hover:bg-[#2A2D33] transition-colors shadow-lg">
          
            <LocateFixed size={20} />
          </button>
        }
        <button
          onClick={() => updateParams((p) => p.set(isAuthed ? 'add' : 'login', '1'))}
          className="w-14 h-14 bg-[#FF8A00] rounded-full flex items-center justify-center text-white hover:bg-[#FF9D1A] transition-colors shadow-lg shadow-[#FF8A00]/30">
          
          <Plus size={28} />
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