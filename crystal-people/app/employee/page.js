import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/session';
import EmployeeView from './view';

export default async function Page() {
  const user = await currentUser();
  if (user?.role !== 'employee') redirect('/');
  return <EmployeeView name={user.name} />;
}
