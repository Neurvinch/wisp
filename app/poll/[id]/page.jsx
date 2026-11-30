import {notFound} from 'next/navigation';
import Planner from '../../planner';

export default async function PollPage({params}) {
  const {id} = await params;
  if (!/^[a-f0-9-]{36}$/.test(id)) notFound();
  return <Planner />;
}
