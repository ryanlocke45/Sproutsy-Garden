import { useEffect, useState } from 'react';

export type Route = 'home' | 'garden' | 'add' | 'calendar' | 'profile' | 'household' | 'categories' | 'held';
const ROUTES: Route[] = ['home', 'garden', 'add', 'calendar', 'profile', 'household', 'categories', 'held'];

export function routeFromHash(hash: string): Route {
  const name = hash.replace(/^#\/?/, '');
  return (ROUTES as string[]).includes(name) ? (name as Route) : 'home';
}

export const hrefFor = (route: Route) => `#/${route}`;

/** The screen the address bar's #/name points at. Works the same in a browser and in the phone app. */
export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => routeFromHash(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(routeFromHash(window.location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
