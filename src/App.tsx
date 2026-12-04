import { CloudOff, Droplets, Plus, Sprout } from 'lucide-react';
import { copy } from '@/copy';
import { AuthProvider, useAuth } from '@/lib/auth';
import { GardenProvider, useGarden } from '@/lib/garden';
import { useRoute } from '@/lib/route';
import { Button } from '@/ui/Button';
import { EmptyState } from '@/ui/EmptyState';
import { TabBar } from '@/ui/TabBar';
import Calendar from '@/screens/Calendar';
import CategoriesScreen from '@/screens/CategoriesScreen';
import HeldChanges, { HeldNotice } from '@/screens/HeldChanges';
import HouseholdScreen, { HouseholdChangeNotice } from '@/screens/HouseholdScreen';
import { RoomNotices } from '@/screens/categories/RoomNotices';
import Profile from '@/screens/Profile';
import SetNewPassword from '@/screens/SetNewPassword';
import SignIn from '@/screens/SignIn';

// Home, My Garden and Add are built in later tasks; until then they say so on screen.
function Home() {
  const { plants } = useGarden();
  return plants.length === 0
    ? <EmptyState icon={<Droplets size={28} />} title={copy.home.empty} hint={copy.home.emptyHint} />
    : <EmptyState icon={<Droplets size={28} />} title={copy.home.soon} />;
}

function Shell() {
  const route = useRoute();
  return (
    <div className="min-h-dvh bg-cream" style={{ paddingLeft: 'env(safe-area-inset-left)', paddingRight: 'env(safe-area-inset-right)' }}>
      <div
        data-testid="column"
        className="mx-auto w-full max-w-[720px] px-5"
        style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'calc(120px + env(safe-area-inset-bottom))' }}
      >
        <HeldNotice />
        <HouseholdChangeNotice />
        <RoomNotices />
        <main>
          {route === 'home' && <Home />}
          {route === 'garden' && <EmptyState icon={<Sprout size={28} />} title={copy.garden.soon} />}
          {route === 'add' && <EmptyState icon={<Plus size={28} />} title={copy.add.soon} />}
          {route === 'calendar' && <Calendar />}
          {route === 'profile' && <Profile />}
          {route === 'household' && <HouseholdScreen />}
          {route === 'categories' && <CategoriesScreen />}
          {route === 'held' && <HeldChanges />}
        </main>
      </div>
      <TabBar current={route === 'held' ? 'home' : route === 'household' || route === 'categories' ? 'profile' : route} />
    </div>
  );
}

function Gate() {
  const { user, loading, recovery, linkProblem, householdFailed, switchFailed, householdId, retryHousehold } = useAuth();
  if (loading) {
    return <div role="status" className="grid min-h-dvh place-items-center bg-cream text-small text-muted">{copy.app.loading}</div>;
  }
  if (!user) return <SignIn linkProblem={linkProblem} />;
  if (recovery) return <SetNewPassword />;
  if (householdFailed && !householdId) {
    return (
      <div className="grid min-h-dvh place-items-center bg-cream px-5">
        <EmptyState icon={<CloudOff size={28} />} title={switchFailed === 'removed' ? copy.household.switchFailedRemovedTitle : switchFailed === 'self' ? copy.household.switchFailedSelfTitle : copy.app.loadFailed}
          hint={switchFailed ? copy.household.switchFailedHint : copy.app.loadFailedHint}>
          <Button className="mt-5" onClick={retryHousehold}>{copy.app.tryAgain}</Button>
        </EmptyState>
      </div>
    );
  }
  return <GardenProvider><Shell /></GardenProvider>;
}

export default function App() {
  return <AuthProvider><Gate /></AuthProvider>;
}
