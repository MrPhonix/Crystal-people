import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/session';
import { currentMonth, recentMonths } from '@/lib/months';
import ManagerView from './view';

export default async function Page() {
  const user = await currentUser();
  if (user?.role !== 'manager') redirect('/');
  return <ManagerView name={user.name} thisMonth={currentMonth()} months={recentMonths()} />;
}
