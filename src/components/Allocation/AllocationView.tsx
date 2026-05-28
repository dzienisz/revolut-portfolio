import type { AllocationItem } from '../../types/portfolio';
import { AllocationPieChart } from './AllocationPieChart';
import { TopPositions } from './TopPositions';

interface AllocationViewProps {
  allocation: AllocationItem[];
}

export function AllocationView({ allocation }: AllocationViewProps) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Alokacja</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AllocationPieChart allocation={allocation} />
        <TopPositions allocation={allocation} />
      </div>
    </div>
  );
}
